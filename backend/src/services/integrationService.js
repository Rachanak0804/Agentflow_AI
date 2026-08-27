const Integration = require('../models/Integration');
const cryptoUtils = require('../integrations/cryptoUtils');
const gmailIntegration = require('../integrations/gmailIntegration');
const slackIntegration = require('../integrations/slackIntegration');
const discordIntegration = require('../integrations/discordIntegration');
const googleSheetsIntegration = require('../integrations/googleSheetsIntegration');

class IntegrationService {
  constructor() {
    this.providers = {
      gmail: gmailIntegration,
      slack: slackIntegration,
      discord: discordIntegration,
      'google-sheets': googleSheetsIntegration,
    };
  }

  getProvider(name) {
    const provider = this.providers[name];
    if (!provider) throw new Error(`Unsupported provider: ${name}`);
    return provider;
  }

  async listIntegrations(userId) {
    const allProviders = ['gmail', 'slack', 'discord', 'google-sheets'];
    const userIntegrations = await Integration.find({ owner: userId });
    
    // Map each provider with its configuration or default disconnected state
    return allProviders.map((providerName) => {
      const existing = userIntegrations.find((i) => i.provider === providerName);
      if (existing) {
        return {
          id: existing._id || existing.id,
          provider: existing.provider,
          status: existing.status,
          scopes: existing.scopes,
          metadata: existing.metadata || {},
          hasToken: Boolean(existing.encryptedAccessToken),
          hasRefreshToken: Boolean(existing.encryptedRefreshToken),
          expiresAt: existing.expiresAt,
          lastConnectedAt: existing.lastConnectedAt,
          error: existing.error,
        };
      }
      return {
        id: null,
        provider: providerName,
        status: 'disconnected',
        scopes: [],
        metadata: {},
        hasToken: false,
        hasRefreshToken: false,
        expiresAt: null,
        lastConnectedAt: null,
        error: null,
      };
    });
  }

  async getStatus(userId) {
    const integrations = await this.listIntegrations(userId);
    const summary = {};
    for (const item of integrations) {
      summary[item.provider] = {
        status: item.status,
        healthy: item.status === 'connected',
        lastConnectedAt: item.lastConnectedAt,
        details: item.metadata,
      };
    }
    return summary;
  }

  async startOAuth(providerName, userId) {
    const provider = this.getProvider(providerName);
    const state = Buffer.from(JSON.stringify({ userId, provider: providerName, ts: Date.now() })).toString('base64');
    const authUrl = provider.getAuthUrl(state);
    return { authUrl, state };
  }

  async handleOAuthCallback(providerName, code, state, redirectUri) {
    const provider = this.getProvider(providerName);
    let userId = null;
    try {
      const decoded = JSON.parse(Buffer.from(state, 'base64').toString());
      userId = decoded.userId;
    } catch (e) {
      // If state decode fails, use mock/fallback owner
    }

    if (!userId) {
      throw new Error('Invalid OAuth state parameter');
    }

    const tokenData = await provider.handleCallback(code, redirectUri);
    const encryptedAccessToken = cryptoUtils.encrypt(tokenData.accessToken);
    const encryptedRefreshToken = tokenData.refreshToken ? cryptoUtils.encrypt(tokenData.refreshToken) : null;

    const existing = await Integration.findOne({ owner: userId, provider: providerName });
    let updated;

    if (existing) {
      updated = await Integration.findByIdAndUpdate(
        existing._id || existing.id,
        {
          status: 'connected',
          scopes: tokenData.scopes || [],
          encryptedAccessToken,
          encryptedRefreshToken,
          expiresAt: tokenData.expiresAt,
          metadata: { ...(existing.metadata || {}), ...(tokenData.metadata || {}) },
          error: null,
          lastConnectedAt: new Date(),
        },
        { new: true }
      );
    } else {
      updated = await Integration.create({
        owner: userId,
        provider: providerName,
        status: 'connected',
        scopes: tokenData.scopes || [],
        encryptedAccessToken,
        encryptedRefreshToken,
        expiresAt: tokenData.expiresAt,
        metadata: tokenData.metadata || {},
        error: null,
        lastConnectedAt: new Date(),
      });
    }

    return {
      success: true,
      provider: providerName,
      status: 'connected',
      metadata: updated.metadata,
    };
  }

  async updateIntegration(userId, { provider, status, token, refreshToken, metadata = {} }) {
    const existing = await Integration.findOne({ owner: userId, provider });
    
    const updatePayload = {
      status: status || 'connected',
      metadata,
      lastConnectedAt: new Date(),
      error: null,
    };

    if (token) {
      updatePayload.encryptedAccessToken = cryptoUtils.encrypt(token);
    }
    if (refreshToken) {
      updatePayload.encryptedRefreshToken = cryptoUtils.encrypt(refreshToken);
    }

    if (existing) {
      return Integration.findByIdAndUpdate(existing._id || existing.id, updatePayload, { new: true });
    }

    return Integration.create({
      owner: userId,
      provider,
      ...updatePayload,
      scopes: [],
    });
  }

  async testIntegration(userId, providerName) {
    const integration = await Integration.findOne({ owner: userId, provider: providerName });
    if (!integration || integration.status !== 'connected') {
      throw new Error('INTEGRATION_NOT_CONNECTED');
    }

    const provider = this.getProvider(providerName);
    const accessToken = integration.encryptedAccessToken ? cryptoUtils.decrypt(integration.encryptedAccessToken) : null;
    
    try {
      const result = await provider.testConnection(accessToken, integration.metadata);
      await Integration.findByIdAndUpdate(integration._id || integration.id, { error: null });
      return result;
    } catch (err) {
      await Integration.findByIdAndUpdate(integration._id || integration.id, {
        error: err.message,
        status: err.message === 'AUTH_EXPIRED' ? 'disconnected' : integration.status,
      });
      throw err;
    }
  }

  async executeAction(userId, providerName, actionName, params = {}) {
    const integration = await Integration.findOne({ owner: userId, provider: providerName });
    if (!integration || integration.status !== 'connected') {
      throw new Error(`INTEGRATION_NOT_CONNECTED: ${providerName} is not connected for this user`);
    }

    const provider = this.getProvider(providerName);
    const accessToken = integration.encryptedAccessToken ? cryptoUtils.decrypt(integration.encryptedAccessToken) : null;

    try {
      return await provider.executeAction(actionName, params, accessToken, integration.metadata);
    } catch (err) {
      if (err.message.includes('AUTH_EXPIRED')) {
        await Integration.findByIdAndUpdate(integration._id || integration.id, {
          status: 'disconnected',
          error: 'AUTH_EXPIRED: Access token expired',
        });
      }
      throw err;
    }
  }
}

module.exports = new IntegrationService();
