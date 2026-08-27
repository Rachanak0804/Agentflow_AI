const axios = require('axios');
const BaseIntegration = require('./baseIntegration');
const env = require('../config/env');

class GoogleSheetsIntegration extends BaseIntegration {
  constructor() {
    super('google-sheets');
  }

  getAuthUrl(state) {
    const clientId = env.GOOGLE_SHEETS_CLIENT_ID || env.GMAIL_CLIENT_ID || 'mock_sheets_client_id';
    const redirectUri = `${env.CLIENT_URL}/api/integrations/oauth/google-sheets/callback`;
    const scopes = encodeURIComponent([
      'https://www.googleapis.com/auth/spreadsheets',
      'https://www.googleapis.com/auth/drive.readonly',
    ].join(' '));

    return `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=${scopes}&access_type=offline&prompt=consent&state=${state}`;
  }

  async handleCallback(code, redirectUri) {
    const clientId = env.GOOGLE_SHEETS_CLIENT_ID || env.GMAIL_CLIENT_ID;
    const clientSecret = env.GOOGLE_SHEETS_CLIENT_SECRET || env.GMAIL_CLIENT_SECRET;

    if (!clientId || !clientSecret) {
      return {
        accessToken: `mock_sheets_access_${Date.now()}`,
        refreshToken: `mock_sheets_refresh_${Date.now()}`,
        expiresAt: new Date(Date.now() + 3600 * 1000),
        scopes: ['spreadsheets', 'drive.readonly'],
        metadata: { defaultSheetName: 'Operations Audit Log' },
      };
    }

    const res = await axios.post('https://oauth2.googleapis.com/token', {
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      grant_type: 'authorization_code',
    });

    return {
      accessToken: res.data.access_token,
      refreshToken: res.data.refresh_token,
      expiresAt: new Date(Date.now() + (res.data.expires_in || 3600) * 1000),
      scopes: res.data.scope ? res.data.scope.split(' ') : ['spreadsheets'],
      metadata: {},
    };
  }

  async testConnection(accessToken) {
    if (!accessToken) throw new Error('INTEGRATION_NOT_CONNECTED');
    if (accessToken.startsWith('mock_')) {
      return { success: true, message: 'Google Sheets connection verified (Mocked Dev Mode)', sheet: 'Operations Audit Log' };
    }
    try {
      const res = await axios.get('https://www.googleapis.com/drive/v3/files?pageSize=1', {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      return { success: true, message: 'Google Sheets & Drive active', filesCount: res.data.files?.length || 0 };
    } catch (err) {
      if (err.response?.status === 401) throw new Error('AUTH_EXPIRED');
      throw new Error(`Google Sheets error: ${err.message}`);
    }
  }

  async executeAction(actionName, params = {}, accessToken) {
    if (!accessToken) throw new Error('INTEGRATION_NOT_CONNECTED');

    if (actionName === 'append_row') {
      const { spreadsheetId, range = 'Sheet1!A:Z', values } = params;
      if (!values) {
        throw new Error('MISSING_FIELDS: "values" array is required for append_row');
      }

      if (accessToken.startsWith('mock_')) {
        return {
          status: 'appended',
          spreadsheetId: spreadsheetId || 'mock_spreadsheet_id_101',
          updatedRange: `${range.split('!')[0] || 'Sheet1'}!A42:E42`,
          updatedRows: 1,
          valuesAppended: values,
          provider: 'google-sheets (simulated)',
        };
      }

      if (!spreadsheetId) {
        throw new Error('MISSING_FIELDS: "spreadsheetId" is required');
      }

      const rowValues = Array.isArray(values[0]) ? values : [values];
      const res = await axios.post(
        `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${encodeURIComponent(range)}:append?valueInputOption=USER_ENTERED`,
        { values: rowValues },
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );

      return {
        status: 'appended',
        spreadsheetId,
        updatedRange: res.data.updates?.updatedRange,
        updatedRows: res.data.updates?.updatedRows || 1,
      };
    }

    if (actionName === 'read_range') {
      const { spreadsheetId, range = 'Sheet1!A1:Z100' } = params;
      if (accessToken.startsWith('mock_')) {
        return {
          range,
          values: [
            ['Timestamp', 'Event', 'Status', 'User', 'Details'],
            [new Date().toISOString(), 'Workflow Executed', 'SUCCESS', 'operator@agentflow.io', 'Pipeline processed successfully'],
          ],
        };
      }

      if (!spreadsheetId) {
        throw new Error('MISSING_FIELDS: "spreadsheetId" is required');
      }

      const res = await axios.get(
        `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${encodeURIComponent(range)}`,
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );

      return {
        range: res.data.range,
        values: res.data.values || [],
      };
    }

    throw new Error(`Unknown Google Sheets action: ${actionName}`);
  }
}

module.exports = new GoogleSheetsIntegration();
