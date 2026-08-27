const mongoose = require('mongoose');
const { createModel } = require('./modelAdapter');

const agentMemorySchema = {
  workflowId: { type: String, required: true, index: true },
  executionId: { type: String, required: true, index: true },
  agent: { type: String, required: true },
  memoryKey: { type: String, required: true },
  memoryValue: { type: Object, required: true },
  confidence: { type: Number, default: 1.0 },
};

const AgentMemory = createModel('AgentMemory', agentMemorySchema, 'agentMemories');

module.exports = AgentMemory;
