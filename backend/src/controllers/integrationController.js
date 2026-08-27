const integrationService = require('../services/integrationService');
const env = require('../config/env');

class IntegrationController {
  async list(req, res, next) {
    try {
      const integrations = await integrationService.listIntegrations(req.userId);
      res.status(200).json({
        success: true,
        data: { integrations },
      });
    } catch (error) {
      next(error);
    }
  }

  async getStatus(req, res, next) {
    try {
      const summary = await integrationService.getStatus(req.userId);
      res.status(200).json({
        success: true,
        data: { status: summary },
      });
    } catch (error) {
      next(error);
    }
  }

  async startOAuth(req, res, next) {
    try {
      const { provider } = req.params;
      const { authUrl, state } = await integrationService.startOAuth(provider, req.userId);
      res.status(200).json({
        success: true,
        data: { authUrl, state },
      });
    } catch (error) {
      next(error);
    }
  }

  async handleOAuthCallback(req, res, next) {
    try {
      const { provider } = req.params;
      const { code, state, error } = req.query;

      if (error) {
        return res.redirect(`${env.CLIENT_URL}/integrations?error=${encodeURIComponent(error)}`);
      }

      const redirectUri = `${env.CLIENT_URL}/api/integrations/oauth/${provider}/callback`;
      await integrationService.handleOAuthCallback(provider, code, state, redirectUri);

      // Redirect user back to frontend integrations page with success
      res.redirect(`${env.CLIENT_URL}/integrations?connected=${provider}`);
    } catch (error) {
      res.redirect(`${env.CLIENT_URL}/integrations?error=${encodeURIComponent(error.message)}`);
    }
  }

  async oauthError(req, res, next) {
    res.status(400).json({
      success: false,
      error: req.query.message || 'OAuth authorization failed or was cancelled.',
    });
  }

  async update(req, res, next) {
    try {
      const { provider, status, token, refreshToken, metadata } = req.body;
      const result = await integrationService.updateIntegration(req.userId, {
        provider,
        status,
        token,
        refreshToken,
        metadata,
      });
      res.status(200).json({
        success: true,
        message: 'Integration configuration updated successfully',
        data: { integration: result },
      });
    } catch (error) {
      next(error);
    }
  }

  async testConnection(req, res, next) {
    try {
      const { provider } = req.params;
      const result = await integrationService.testIntegration(req.userId, provider);
      res.status(200).json({
        success: true,
        message: `${provider} connection verified successfully`,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new IntegrationController();
