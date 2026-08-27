const Workflow = require('../models/Workflow');
const Execution = require('../models/Execution');
const ExecutionLog = require('../models/ExecutionLog');

class WorkflowService {
  async listWorkflows(userId, { search, status, tag, page = 1, limit = 20 } = {}) {
    const query = { owner: userId };
    
    if (status && status !== 'all') {
      query.status = status;
    }
    if (tag && tag !== 'all') {
      query.tags = tag;
    }
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (Math.max(1, parseInt(page, 10)) - 1) * parseInt(limit, 10);
    const workflows = await Workflow.find(
      query,
      null,
      { sort: { updatedAt: -1 }, skip, limit: parseInt(limit, 10) }
    );
    const total = await Workflow.countDocuments(query);

    return {
      workflows,
      pagination: {
        total,
        page: parseInt(page, 10),
        limit: parseInt(limit, 10),
        pages: Math.ceil(total / limit),
      },
    };
  }

  async getWorkflow(id, userId) {
    const workflow = await Workflow.findById(id);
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
    return workflow;
  }

  async createWorkflow(userId, data) {
    const workflow = await Workflow.create({
      name: data.name || 'Untitled Automation',
      description: data.description || '',
      owner: userId,
      status: data.status || 'draft',
      trigger: data.trigger || { type: 'manual', config: {} },
      nodes: data.nodes || [],
      edges: data.edges || [],
      version: 1,
      tags: data.tags || ['Automated'],
      executionCount: 0,
    });
    return workflow;
  }

  async updateWorkflow(id, userId, data) {
    const workflow = await this.getWorkflow(id, userId);

    const isGraphChanged =
      JSON.stringify(workflow.nodes) !== JSON.stringify(data.nodes) ||
      JSON.stringify(workflow.edges) !== JSON.stringify(data.edges);

    const updatePayload = {
      ...(data.name ? { name: data.name } : {}),
      ...(data.description !== undefined ? { description: data.description } : {}),
      ...(data.status ? { status: data.status } : {}),
      ...(data.trigger ? { trigger: data.trigger } : {}),
      ...(data.nodes ? { nodes: data.nodes } : {}),
      ...(data.edges ? { edges: data.edges } : {}),
      ...(data.tags ? { tags: data.tags } : {}),
      version: isGraphChanged ? (workflow.version || 1) + 1 : (workflow.version || 1),
    };

    const updated = await Workflow.findByIdAndUpdate(
      workflow._id || workflow.id,
      updatePayload,
      { new: true }
    );
    return updated;
  }

  async duplicateWorkflow(id, userId) {
    const original = await this.getWorkflow(id, userId);
    
    const clone = await Workflow.create({
      name: `${original.name} (Copy)`,
      description: original.description,
      owner: userId,
      status: 'draft',
      trigger: original.trigger,
      nodes: JSON.parse(JSON.stringify(original.nodes || [])),
      edges: JSON.parse(JSON.stringify(original.edges || [])),
      version: 1,
      tags: [...(original.tags || []), 'Clone'],
      executionCount: 0,
    });

    return clone;
  }

  async deleteWorkflow(id, userId) {
    await this.getWorkflow(id, userId);
    await Workflow.findByIdAndDelete(id);
    return { success: true, message: 'Workflow deleted successfully' };
  }

  async getDashboardMetrics(userId) {
    const workflows = await Workflow.find({ owner: userId });
    const executions = await Execution.find({ owner: userId }, null, { sort: { createdAt: -1 }, limit: 50 });

    const totalWorkflows = workflows.length;
    const activeWorkflows = workflows.filter((w) => w.status === 'active').length;
    const totalExecutions = executions.length;
    
    const completedExecutions = executions.filter((e) => e.status === 'COMPLETED').length;
    const failedExecutions = executions.filter((e) => e.status === 'FAILED').length;
    const successRate = totalExecutions > 0 ? Math.round((completedExecutions / totalExecutions) * 100) : 100;

    // Calculate average duration
    const totalDuration = executions.reduce((acc, curr) => acc + (curr.duration || 0), 0);
    const avgDurationMs = totalExecutions > 0 ? Math.round(totalDuration / totalExecutions) : 0;

    // Recent agent logs for reasoning activity panel
    const recentLogs = await ExecutionLog.find(
      {},
      null,
      { sort: { timestamp: -1 }, limit: 15 }
    );

    return {
      totalWorkflows,
      activeWorkflows,
      totalExecutions,
      completedExecutions,
      failedExecutions,
      successRate,
      avgDurationMs,
      recentWorkflows: workflows.slice(0, 5),
      recentExecutions: executions.slice(0, 6),
      recentLogs: recentLogs || [],
    };
  }
}

module.exports = new WorkflowService();
