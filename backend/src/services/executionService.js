const Execution = require('../models/Execution');
const ExecutionLog = require('../models/ExecutionLog');
const Workflow = require('../models/Workflow');
const { addExecutionJob } = require('../queues/workflowQueue');
const orchestrator = require('../agents/orchestrator');

class ExecutionService {
  async listExecutions(userId, { workflowId, status, page = 1, limit = 20 } = {}) {
    const query = { owner: userId };
    if (workflowId && workflowId !== 'all') query.workflowId = workflowId;
    if (status && status !== 'all') query.status = status;

    const skip = (Math.max(1, parseInt(page, 10)) - 1) * parseInt(limit, 10);
    const executions = await Execution.find(
      query,
      null,
      { sort: { createdAt: -1 }, skip, limit: parseInt(limit, 10) }
    );
    const total = await Execution.countDocuments(query);

    return {
      executions,
      pagination: {
        total,
        page: parseInt(page, 10),
        limit: parseInt(limit, 10),
        pages: Math.ceil(total / limit),
      },
    };
  }

  async getExecution(id, userId) {
    const execution = await Execution.findById(id);
    if (!execution) {
      const err = new Error('Execution not found');
      err.statusCode = 404;
      throw err;
    }
    if (execution.owner !== userId) {
      const err = new Error('Access denied to this execution');
      err.statusCode = 403;
      throw err;
    }
    return execution;
  }

  async getExecutionTimeline(id, userId) {
    await this.getExecution(id, userId);
    const logs = await ExecutionLog.find(
      { executionId: id },
      null,
      { sort: { timestamp: 1 } }
    );
    return logs;
  }

  async triggerExecution(workflowId, userId, inputs = {}) {
    const workflow = await Workflow.findById(workflowId);
    if (!workflow) {
      const err = new Error('Workflow not found');
      err.statusCode = 404;
      throw err;
    }
    if (workflow.owner !== userId) {
      const err = new Error('Access denied to this workflow');
      err.statusCode = 403;
      throw err;
    }

    // Create execution session snapshot
    const execution = await Execution.create({
      workflowId,
      owner: userId,
      workflowSnapshot: JSON.parse(JSON.stringify(workflow)),
      status: 'PENDING',
      currentNode: null,
      inputs,
      outputs: {},
      error: null,
      duration: 0,
      retryCount: 0,
      startedAt: null,
    });

    // Enqueue background execution job
    await addExecutionJob(execution._id || execution.id);

    return execution;
  }

  async pauseExecution(id, userId) {
    const execution = await this.getExecution(id, userId);
    if (execution.status !== 'RUNNING') {
      const err = new Error(`Cannot pause execution in ${execution.status} status`);
      err.statusCode = 400;
      throw err;
    }

    orchestrator.setExecutionControl(id, 'PAUSED');
    return { success: true, message: 'Execution pause signal dispatched' };
  }

  async resumeExecution(id, userId) {
    const execution = await this.getExecution(id, userId);
    if (execution.status !== 'PAUSED') {
      const err = new Error(`Cannot resume execution in ${execution.status} status`);
      err.statusCode = 400;
      throw err;
    }

    orchestrator.setExecutionControl(id, 'RUNNING');
    await addExecutionJob(id);
    return { success: true, message: 'Execution resumed' };
  }

  async cancelExecution(id, userId) {
    const execution = await this.getExecution(id, userId);
    if (execution.status === 'COMPLETED' || execution.status === 'FAILED' || execution.status === 'CANCELLED') {
      const err = new Error(`Cannot cancel execution that is already ${execution.status}`);
      err.statusCode = 400;
      throw err;
    }

    orchestrator.setExecutionControl(id, 'CANCELLED');
    return { success: true, message: 'Execution cancellation signal dispatched' };
  }
}

module.exports = new ExecutionService();
