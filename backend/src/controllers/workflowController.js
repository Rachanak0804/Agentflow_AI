const workflowService = require('../services/workflowService');
const aiService = require('../services/aiService');
const executionService = require('../services/executionService');

class WorkflowController {
  async getDashboard(req, res, next) {
    try {
      const metrics = await workflowService.getDashboardMetrics(req.userId);
      res.status(200).json({
        success: true,
        data: metrics,
      });
    } catch (error) {
      next(error);
    }
  }

  async list(req, res, next) {
    try {
      const result = await workflowService.listWorkflows(req.userId, req.query);
      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async getOne(req, res, next) {
    try {
      const workflow = await workflowService.getWorkflow(req.params.id, req.userId);
      res.status(200).json({
        success: true,
        data: { workflow },
      });
    } catch (error) {
      next(error);
    }
  }

  async create(req, res, next) {
    try {
      const workflow = await workflowService.createWorkflow(req.userId, req.body);
      res.status(201).json({
        success: true,
        message: 'Workflow created successfully',
        data: { workflow },
      });
    } catch (error) {
      next(error);
    }
  }

  async generate(req, res, next) {
    try {
      const { prompt } = req.body;
      const generated = await aiService.generateWorkflowFromPrompt(prompt);
      res.status(200).json({
        success: true,
        message: 'Workflow generated successfully by AI engine',
        data: { workflow: generated },
      });
    } catch (error) {
      next(error);
    }
  }

  async update(req, res, next) {
    try {
      const workflow = await workflowService.updateWorkflow(req.params.id, req.userId, req.body);
      res.status(200).json({
        success: true,
        message: 'Workflow updated successfully',
        data: { workflow },
      });
    } catch (error) {
      next(error);
    }
  }

  async duplicate(req, res, next) {
    try {
      const duplicated = await workflowService.duplicateWorkflow(req.params.id, req.userId);
      res.status(201).json({
        success: true,
        message: 'Workflow duplicated successfully',
        data: { workflow: duplicated },
      });
    } catch (error) {
      next(error);
    }
  }

  async delete(req, res, next) {
    try {
      const result = await workflowService.deleteWorkflow(req.params.id, req.userId);
      res.status(200).json({
        success: true,
        message: result.message,
      });
    } catch (error) {
      next(error);
    }
  }

  async execute(req, res, next) {
    try {
      const execution = await executionService.triggerExecution(req.params.id, req.userId, req.body.inputs || {});
      res.status(202).json({
        success: true,
        message: 'Workflow execution queued and orchestrated',
        data: { execution },
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new WorkflowController();
