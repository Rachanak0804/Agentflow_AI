const axios = require('axios');
const BaseIntegration = require('./baseIntegration');
const env = require('../config/env');

class SlackIntegration extends BaseIntegration {
  constructor() {
    super('slack');
  }

  getAuthUrl(state) {
    const clientId = env.SLACK_CLIENT_ID || 'mock_slack_client_id';
    const redirectUri = `${env.CLIENT_URL}/api/integrations/oauth/slack/callback`;
    const userScopes = encodeURIComponent('chat:write,channels:read,groups:read,incoming-webhook');

    return `https://slack.com/oauth/v2/authorize?client_id=${clientId}&scope=${userScopes}&redirect_uri=${encodeURIComponent(redirectUri)}&state=${state}`;
  }

  async handleCallback(code, redirectUri) {
    if (!env.SLACK_CLIENT_ID || !env.SLACK_CLIENT_SECRET) {
      return {
        accessToken: `mock_slack_xoxb_${Date.now()}`,
        refreshToken: null,
        expiresAt: null,
        scopes: ['chat:write', 'channels:read'],
        metadata: { teamName: 'Acme Operations Workspace', channel: '#ops-alerts' },
      };
    }

    const params = new URLSearchParams();
    params.append('client_id', env.SLACK_CLIENT_ID);
    params.append('client_secret', env.SLACK_CLIENT_SECRET);
    params.append('code', code);
    params.append('redirect_uri', redirectUri);

    const res = await axios.post('https://slack.com/api/oauth.v2.access', params);
    if (!res.data.ok) {
      throw new Error(`Slack OAuth error: ${res.data.error}`);
    }

    return {
      accessToken: res.data.access_token,
      refreshToken: res.data.refresh_token || null,
      expiresAt: res.data.expires_in ? new Date(Date.now() + res.data.expires_in * 1000) : null,
      scopes: res.data.scope ? res.data.scope.split(',') : [],
      metadata: {
        teamName: res.data.team?.name || 'Slack Team',
        teamId: res.data.team?.id,
        botUserId: res.data.bot_user_id,
        incomingWebhook: res.data.incoming_webhook?.url,
      },
    };
  }

  async testConnection(accessToken, metadata = {}) {
    if (!accessToken && !metadata.webhookUrl) {
      throw new Error('INTEGRATION_NOT_CONNECTED');
    }
    if (accessToken?.startsWith('mock_')) {
      return { success: true, message: 'Slack connection verified (Mocked Dev Mode)', team: 'Acme Operations Workspace' };
    }
    try {
      const res = await axios.post(
        'https://slack.com/api/auth.test',
        {},
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      if (!res.data.ok) {
        throw new Error(res.data.error || 'Slack auth failed');
      }
      return { success: true, message: 'Slack connection active', team: res.data.team, user: res.data.user };
    } catch (err) {
      if (err.response?.status === 401 || err.message === 'invalid_auth') {
        throw new Error('AUTH_EXPIRED');
      }
      throw new Error(`Slack error: ${err.message}`);
    }
  }

  async executeAction(actionName, params = {}, accessToken, metadata = {}) {
    if (!accessToken && !metadata.webhookUrl && !params.webhookUrl) {
      throw new Error('INTEGRATION_NOT_CONNECTED');
    }

    if (actionName === 'post_message' || actionName === 'send_alert') {
      const { channel = '#general', text, blocks } = params;
      if (!text && !blocks) {
        throw new Error('MISSING_FIELDS: "text" or "blocks" required for Slack message');
      }

      if (accessToken?.startsWith('mock_')) {
        return {
          status: 'ok',
          channel,
          ts: String(Date.now() / 1000),
          message: text || 'Rich Slack block message delivered',
          provider: 'slack (simulated)',
        };
      }

      // If webhookUrl is provided
      const webhookUrl = params.webhookUrl || metadata.webhookUrl;
      if (webhookUrl) {
        const payload = { text, ...(blocks ? { blocks } : {}) };
        const hookRes = await axios.post(webhookUrl, payload);
        return {
          status: 'ok',
          webhookDelivered: true,
          response: hookRes.data,
        };
      }

      // Web API postMessage
      const res = await axios.post(
        'https://slack.com/api/chat.postMessage',
        { channel, text, ...(blocks ? { blocks } : {}) },
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );

      if (!res.data.ok) {
        if (res.data.error === 'ratelimited') throw new Error('RATE_LIMIT: Slack rate limit reached');
        if (res.data.error === 'invalid_auth') throw new Error('AUTH_EXPIRED');
        throw new Error(`Slack API failure: ${res.data.error}`);
      }

      return {
        status: 'ok',
        channel: res.data.channel,
        ts: res.data.ts,
        messageId: res.data.message?.ts,
      };
    }

    throw new Error(`Unknown Slack action: ${actionName}`);
  }
}

module.exports = new SlackIntegration();
