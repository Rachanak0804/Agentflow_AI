class RecoveryAgent {
  constructor() {
    this.name = 'recovery';
  }

  classifyFailure(error) {
    const message = (error?.message || String(error)).toUpperCase();

    if (message.includes('MISSING_FIELDS') || message.includes('REQUIRED')) {
      return {
        type: 'MISSING_FIELDS',
        recoverable: false,
        action: 'escalate',
        reason: 'Configuration is missing mandatory payload fields.',
      };
    }

    if (message.includes('AUTH_EXPIRED') || message.includes('INTEGRATION_NOT_CONNECTED') || message.includes('UNAUTHORIZED') || message.includes('401')) {
      return {
        type: 'AUTH_EXPIRED',
        recoverable: false,
        action: 'escalate',
        reason: 'Integration credential has expired or provider is not connected. User reconnection required.',
      };
    }

    if (message.includes('RATE_LIMIT') || message.includes('429') || message.includes('TOO MANY REQUESTS')) {
      return {
        type: 'RATE_LIMIT',
        recoverable: true,
        action: 'retry_with_backoff',
        backoffDelayMs: 3000,
        reason: 'Upstream rate limit reached. Exponential backoff recommended.',
      };
    }

    if (message.includes('ECONNRESET') || message.includes('ETIMEDOUT') || message.includes('503') || message.includes('502')) {
      return {
        type: 'TRANSIENT',
        recoverable: true,
        action: 'retry_with_backoff',
        backoffDelayMs: 1500,
        reason: 'Temporary network or upstream gateway glitch. Retrying with backoff.',
      };
    }

    return {
      type: 'API_FAILURE',
      recoverable: true,
      action: 'retry_with_backoff',
      backoffDelayMs: 2000,
      reason: 'Standard API invocation failure. Single retry scheduled before escalation.',
    };
  }

  async handleRecovery(node, error, currentRetryCount, maxRetries = 3) {
    const classification = this.classifyFailure(error);

    if (classification.action === 'retry_with_backoff' && currentRetryCount < maxRetries) {
      const delay = classification.backoffDelayMs * Math.pow(2, currentRetryCount);
      return {
        decision: 'retry_with_backoff',
        classification: classification.type,
        delayMs: delay,
        nextRetryCount: currentRetryCount + 1,
        message: `Recovery Agent: Classified as ${classification.type}. Retrying node "${node.data?.label || node.id}" in ${delay}ms (Attempt ${currentRetryCount + 1}/${maxRetries}).`,
      };
    }

    return {
      decision: 'escalate',
      classification: classification.type,
      message: `Recovery Agent: Escalating failure (${classification.type}). ${classification.reason}`,
      escalationPayload: {
        nodeId: node.id,
        nodeLabel: node.data?.label || node.id,
        error: error.message || String(error),
        classification: classification.type,
      },
    };
  }
}

module.exports = new RecoveryAgent();
