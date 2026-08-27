const mongoose = require('mongoose');
const { createModel } = require('./modelAdapter');

const executionLogSchema = {
  executionId: { type: String, required: true, index: true },
  workflowId: { type: String, required: true, index: true },
  nodeId: { type: String, default: null },
  agent: {
    type: String,
    enum: ['planner', 'execution', 'validation', 'recovery', 'monitoring', 'orchestrator'],
    required: true,
  },
  level: {
    type: String,
    enum: ['info', 'warning', 'error', 'success'],
    default: 'info',
  },
  eventType: { type: String, required: true },
  message: { type: String, required: true },
  metadata: { type: Object, default: {} },
  timestamp: { type: Date, default: Date.now },
};

const ExecutionLog = createModel('ExecutionLog', executionLogSchema, 'executionLogs');

module.exports = ExecutionLog;
