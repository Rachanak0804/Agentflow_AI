const axios = require('axios');
const BaseIntegration = require('./baseIntegration');
const env = require('../config/env');

class GmailIntegration extends BaseIntegration {
  constructor() {
    super('gmail');
  }

  getAuthUrl(state) {
    const clientId = env.GMAIL_CLIENT_ID || 'mock_gmail_client_id';
    const redirectUri = `${env.CLIENT_URL}/api/integrations/oauth/gmail/callback`;
    const scopes = encodeURIComponent([
      'https://www.googleapis.com/auth/gmail.send',
      'https://www.googleapis.com/auth/gmail.readonly',
      'https://www.googleapis.com/auth/userinfo.email',
    ].join(' '));

    return `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=${scopes}&access_type=offline&prompt=consent&state=${state}`;
  }

  async handleCallback(code, redirectUri) {
    if (!env.GMAIL_CLIENT_ID || !env.GMAIL_CLIENT_SECRET) {
      // Mocked local development token generator
      return {
        accessToken: `mock_gmail_access_${Date.now()}`,
        refreshToken: `mock_gmail_refresh_${Date.now()}`,
        expiresAt: new Date(Date.now() + 3600 * 1000),
        scopes: ['gmail.send', 'gmail.readonly'],
        metadata: { email: 'operator@agentflow.io', name: 'Agentflow Operator' },
      };
    }

    const res = await axios.post('https://oauth2.googleapis.com/token', {
      code,
      client_id: env.GMAIL_CLIENT_ID,
      client_secret: env.GMAIL_CLIENT_SECRET,
      redirect_uri: redirectUri,
      grant_type: 'authorization_code',
    });

    const { access_token, refresh_token, expires_in, scope } = res.data;
    
    // Fetch user profile email
    let userEmail = 'operator@agentflow.io';
    try {
      const profile = await axios.get('https://www.googleapis.com/oauth2/v2/userinfo', {
        headers: { Authorization: `Bearer ${access_token}` },
      });
      userEmail = profile.data.email;
    } catch (e) {
      // Ignore
    }

    return {
      accessToken: access_token,
      refreshToken: refresh_token,
      expiresAt: new Date(Date.now() + (expires_in || 3600) * 1000),
      scopes: scope ? scope.split(' ') : ['gmail.send', 'gmail.readonly'],
      metadata: { email: userEmail },
    };
  }

  async testConnection(accessToken) {
    if (!accessToken) throw new Error('INTEGRATION_NOT_CONNECTED');
    if (accessToken.startsWith('mock_')) {
      return { success: true, message: 'Gmail connection verified (Mocked Dev Mode)', email: 'operator@agentflow.io' };
    }
    try {
      const res = await axios.get('https://www.googleapis.com/gmail/v1/users/me/profile', {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      return { success: true, message: 'Gmail connection active', email: res.data.emailAddress };
    } catch (err) {
      if (err.response && (err.response.status === 401 || err.response.status === 403)) {
        throw new Error('AUTH_EXPIRED');
      }
      throw new Error(`Gmail API error: ${err.message}`);
    }
  }

  async executeAction(actionName, params = {}, accessToken, metadata = {}) {
    if (!accessToken) {
      throw new Error('INTEGRATION_NOT_CONNECTED');
    }

    if (actionName === 'send_email') {
      const { to, subject, body, isHtml } = params;
      if (!to || !subject) {
        throw new Error('MISSING_FIELDS: "to" and "subject" are required for send_email');
      }

      if (accessToken.startsWith('mock_')) {
        return {
          status: 'sent',
          messageId: `gmail_msg_${Date.now()}`,
          to,
          subject,
          snippet: body ? body.substring(0, 80) : '',
          timestamp: new Date().toISOString(),
          provider: 'gmail (simulated)',
        };
      }

      // Real Gmail API RFC 2822 message encoding
      const emailLines = [
        `To: ${to}`,
        `Subject: ${subject}`,
        `Content-Type: ${isHtml ? 'text/html' : 'text/plain'}; charset=utf-8`,
        '',
        body || '',
      ];
      const rawMessage = Buffer.from(emailLines.join('\r\n'))
        .toString('base64')
        .replace(/\+/g, '-')
        .replace(/\//g, '_')
        .replace(/=+$/, '');

      const res = await axios.post(
        'https://www.googleapis.com/gmail/v1/users/me/messages/send',
        { raw: rawMessage },
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );

      return {
        status: 'sent',
        messageId: res.data.id,
        threadId: res.data.threadId,
        to,
        subject,
        timestamp: new Date().toISOString(),
      };
    }

    if (actionName === 'read_emails') {
      const { query = 'is:unread', maxResults = 5 } = params;
      if (accessToken.startsWith('mock_')) {
        return {
          messages: [
            {
              id: 'mock_msg_1',
              subject: 'Customer support invoice query #4928',
              from: 'customer@example.com',
              snippet: 'Hello, could you please confirm if invoice 4928 was paid?',
              receivedAt: new Date().toISOString(),
            },
            {
              id: 'mock_msg_2',
              subject: 'Urgent system alert notification',
              from: 'alerts@monitoring.cloud',
              snippet: 'Database high CPU load detected at 92%',
              receivedAt: new Date().toISOString(),
            },
          ],
          count: 2,
        };
      }

      const listRes = await axios.get(
        `https://www.googleapis.com/gmail/v1/users/me/messages?q=${encodeURIComponent(query)}&maxResults=${maxResults}`,
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );

      const messageList = listRes.data.messages || [];
      const detailedMessages = [];

      for (const m of messageList.slice(0, 5)) {
        const msgRes = await axios.get(
          `https://www.googleapis.com/gmail/v1/users/me/messages/${m.id}`,
          { headers: { Authorization: `Bearer ${accessToken}` } }
        );
        detailedMessages.push({
          id: msgRes.data.id,
          snippet: msgRes.data.snippet,
          receivedAt: new Date(parseInt(msgRes.data.internalDate, 10)).toISOString(),
        });
      }

      return {
        messages: detailedMessages,
        count: detailedMessages.length,
      };
    }

    throw new Error(`Unknown Gmail action: ${actionName}`);
  }
}

module.exports = new GmailIntegration();
