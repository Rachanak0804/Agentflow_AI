const axios = require('axios');
const BaseIntegration = require('./baseIntegration');
const env = require('../config/env');

class DiscordIntegration extends BaseIntegration {
  constructor() {
    super('discord');
  }

  getAuthUrl(state) {
    const clientId = env.DISCORD_CLIENT_ID || 'mock_discord_client_id';
    const redirectUri = `${env.CLIENT_URL}/api/integrations/oauth/discord/callback`;
    const permissions = '2048'; // Send messages

    return `https://discord.com/api/oauth2/authorize?client_id=${clientId}&permissions=${permissions}&scope=bot%20identify&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&state=${state}`;
  }

  async handleCallback(code, redirectUri) {
    if (!env.DISCORD_CLIENT_ID || !env.DISCORD_CLIENT_SECRET) {
      return {
        accessToken: `mock_discord_bot_${Date.now()}`,
        refreshToken: null,
        expiresAt: null,
        scopes: ['bot', 'identify'],
        metadata: { guildName: 'DevOps & Incident Alerts Server', channelId: '123456789' },
      };
    }

    const params = new URLSearchParams();
    params.append('client_id', env.DISCORD_CLIENT_ID);
    params.append('client_secret', env.DISCORD_CLIENT_SECRET);
    params.append('grant_type', 'authorization_code');
    params.append('code', code);
    params.append('redirect_uri', redirectUri);

    const res = await axios.post('https://discord.com/api/v10/oauth2/token', params, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    });

    return {
      accessToken: res.data.access_token,
      refreshToken: res.data.refresh_token || null,
      expiresAt: res.data.expires_in ? new Date(Date.now() + res.data.expires_in * 1000) : null,
      scopes: res.data.scope ? res.data.scope.split(' ') : ['bot'],
      metadata: { guild: res.data.guild },
    };
  }

  async testConnection(token, metadata = {}) {
    if (!token && !metadata.webhookUrl) {
      throw new Error('INTEGRATION_NOT_CONNECTED');
    }
    if (token?.startsWith('mock_')) {
      return { success: true, message: 'Discord connection verified (Mocked Dev Mode)', guild: 'DevOps & Incident Alerts Server' };
    }
    try {
      if (metadata.webhookUrl) {
        const hookRes = await axios.get(metadata.webhookUrl);
        return { success: true, message: 'Discord Webhook active', name: hookRes.data.name };
      }
      const res = await axios.get('https://discord.com/api/v10/users/@me', {
        headers: { Authorization: `Bot ${token}` },
      });
      return { success: true, message: 'Discord Bot active', username: res.data.username };
    } catch (err) {
      if (err.response?.status === 401) throw new Error('AUTH_EXPIRED');
      throw new Error(`Discord error: ${err.message}`);
    }
  }

  async executeAction(actionName, params = {}, token, metadata = {}) {
    if (!token && !metadata.webhookUrl && !params.webhookUrl) {
      throw new Error('INTEGRATION_NOT_CONNECTED');
    }

    if (actionName === 'send_message' || actionName === 'send_notification') {
      const { content, embeds, channelId, username = 'Agentflow Bot' } = params;
      if (!content && !embeds) {
        throw new Error('MISSING_FIELDS: "content" or "embeds" required for Discord message');
      }

      if (token?.startsWith('mock_')) {
        return {
          status: 'sent',
          id: `discord_msg_${Date.now()}`,
          content: content || 'Rich Embed Message',
          timestamp: new Date().toISOString(),
          provider: 'discord (simulated)',
        };
      }

      const webhookUrl = params.webhookUrl || metadata.webhookUrl;
      if (webhookUrl) {
        const res = await axios.post(webhookUrl, {
          content,
          username,
          embeds: embeds || [],
        });
        return {
          status: 'sent',
          deliveredVia: 'webhook',
          response: res.data || 'ok',
        };
      }

      const targetChannel = channelId || metadata.channelId;
      if (!targetChannel) {
        throw new Error('MISSING_FIELDS: "channelId" is required when not using webhook');
      }

      const res = await axios.post(
        `https://discord.com/api/v10/channels/${targetChannel}/messages`,
        { content, embeds: embeds || [] },
        { headers: { Authorization: `Bot ${token}` } }
      );

      return {
        status: 'sent',
        id: res.data.id,
        channelId: res.data.channel_id,
        timestamp: res.data.timestamp,
      };
    }

    throw new Error(`Unknown Discord action: ${actionName}`);
  }
}

module.exports = new DiscordIntegration();
