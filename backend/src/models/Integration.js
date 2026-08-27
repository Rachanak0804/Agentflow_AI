const mongoose = require('mongoose');
const { createModel } = require('./modelAdapter');

const integrationSchema = {
  owner: { type: String, required: true, index: true },
  provider: {
    type: String,
    enum: ['gmail', 'slack', 'discord', 'google-sheets', 'openrouter', 'gemini'],
    required: true,
  },
  status: {
    type: String,
    enum: ['connected', 'disconnected', 'error'],
    default: 'disconnected',
  },
  scopes: { type: [String], default: [] },
  encryptedAccessToken: { type: String, default: null },
  encryptedRefreshToken: { type: String, default: null },
  expiresAt: { type: Date, default: null },
  metadata: { type: Object, default: {} },
  error: { type: String, default: null },
  lastConnectedAt: { type: Date, default: null },
};

const Integration = createModel('Integration', integrationSchema, 'integrations');

module.exports = Integration;
