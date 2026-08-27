const mongoose = require('mongoose');
const { createModel } = require('./modelAdapter');

const workflowSchema = {
  name: { type: String, required: true, trim: true },
  description: { type: String, default: '', trim: true },
  owner: { type: String, required: true, index: true },
  status: { type: String, enum: ['draft', 'active', 'paused', 'archived'], default: 'draft' },
  trigger: {
    type: { type: String, default: 'manual' },
    config: { type: Object, default: {} },
  },
  nodes: { type: Array, default: [] },
  edges: { type: Array, default: [] },
  version: { type: Number, default: 1 },
  tags: { type: [String], default: [] },
  executionCount: { type: Number, default: 0 },
  lastExecutionAt: { type: Date },
};

const Workflow = createModel('Workflow', workflowSchema, 'workflows');

module.exports = Workflow;
