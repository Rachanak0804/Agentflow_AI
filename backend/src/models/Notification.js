const mongoose = require('mongoose');
const { createModel } = require('./modelAdapter');

const notificationSchema = {
  owner: { type: String, required: true, index: true },
  workflowId: { type: String, default: null },
  executionId: { type: String, default: null },
  type: {
    type: String,
    enum: ['success', 'failure', 'escalation', 'info'],
    default: 'info',
  },
  title: { type: String, required: true },
  message: { type: String, required: true },
  read: { type: Boolean, default: false },
};

const Notification = createModel('Notification', notificationSchema, 'notifications');

module.exports = Notification;
