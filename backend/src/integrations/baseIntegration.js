class BaseIntegration {
  constructor(name) {
    this.name = name;
  }

  getAuthUrl(state) {
    throw new Error(`getAuthUrl() not implemented for ${this.name}`);
  }

  async handleCallback(code, redirectUri) {
    throw new Error(`handleCallback() not implemented for ${this.name}`);
  }

  async testConnection(credentials, metadata) {
    throw new Error(`testConnection() not implemented for ${this.name}`);
  }

  async executeAction(actionName, params, credentials, metadata) {
    throw new Error(`executeAction() not implemented for ${this.name}`);
  }

  async refreshToken(refreshToken) {
    throw new Error(`refreshToken() not implemented for ${this.name}`);
  }
}

module.exports = BaseIntegration;
