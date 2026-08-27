const ExecutionLog = require('../models/ExecutionLog');
const { emitToExecution, broadcast } = require('../config/socket');

class MonitoringAgent {
  constructor() {
    this.name = 'monitoring';
  }

  async emitEvent({ executionId, workflowId, nodeId = null, agent, level = 'info', eventType, message, metadata = {} }) {
    const logEntry = await ExecutionLog.create({
      executionId,
      workflowId,
      nodeId,
      agent,
      level,
      eventType,
      message,
      metadata,
      timestamp: new Date(),
    });

    // Stream real-time telemetry to the specific execution room
    emitToExecution(executionId, 'execution:log', logEntry);
    
    // Broadcast high-level activity for dashboard feed
    if (level === 'success' || level === 'error' || eventType.includes('ORCHESTRATION')) {
      broadcast('activity:log', logEntry);
    }

    return logEntry;
  }
}

module.exports = new MonitoringAgent();
