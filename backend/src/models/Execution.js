const mongoose = require('mongoose');
const { createModel } = require('./modelAdapter');

const executionSchema = {
  workflowId: { type: String, required: true, index: true },
  owner: { type: String, required: true, index: true },
  workflowSnapshot: { type: Object, default: {} },
  status: {
    type: String,
    enum: ['PENDING', 'RUNNING', 'COMPLETED', 'FAILED', 'RETRYING', 'PAUSED', 'CANCELLED'],
    default: 'PENDING',
    index: true,
  },
  currentNode: { type: String, default: null },
  inputs: { type: Object, default: {} },
  outputs: { type: Object, default: {} },
  error: { type: Object, default: null },
  duration: { type: Number, default: 0 },
  retryCount: { type: Number, default: 0 },
  maxRetries: { type: Number, default: 3 },
  startedAt: { type: Date, default: null },
  completedAt: { type: Date, default: null },
};

const Execution = createModel('Execution', executionSchema, 'executions');

module.exports = Execution;
