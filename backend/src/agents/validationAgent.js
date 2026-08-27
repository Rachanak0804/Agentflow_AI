class ValidationAgent {
  constructor() {
    this.name = 'validation';
  }

  validateNodeOutput(node, output) {
    if (!output) {
      return {
        valid: false,
        error: 'Node returned empty or null output payload',
        score: 0.0,
      };
    }

    const nodeData = node.data || {};
    const category = nodeData.category || node.type;

    if (category === 'action' && output.status === 'failed') {
      return {
        valid: false,
        error: output.error || 'Action execution returned failure state',
        score: 0.2,
      };
    }

    // AI nodes must have structured output
    if (category === 'ai' && !output.output && !output.analysis && !output.text && !output.summary) {
      return {
        valid: false,
        error: 'MISSING_FIELDS: AI node did not produce a valid output or summary object',
        score: 0.4,
      };
    }

    return {
      valid: true,
      score: 1.0,
      message: `Output contract validated for node "${nodeData.label || node.id}"`,
      fieldsCount: Object.keys(output).length,
    };
  }
}

module.exports = new ValidationAgent();
