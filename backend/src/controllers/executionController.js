const executionService = require('../services/executionService');

class ExecutionController {
  async list(req, res, next) {
    try {
      const result = await executionService.listExecutions(req.userId, req.query);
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
      const execution = await executionService.getExecution(req.params.id, req.userId);
      res.status(200).json({
        success: true,
        data: { execution },
      });
    } catch (error) {
      next(error);
    }
  }

  async getTimeline(req, res, next) {
    try {
      const logs = await executionService.getExecutionTimeline(req.params.id, req.userId);
      res.status(200).json({
        success: true,
        data: { logs },
      });
    } catch (error) {
      next(error);
    }
  }

  async pause(req, res, next) {
    try {
      const result = await executionService.pauseExecution(req.params.id, req.userId);
      res.status(200).json({
        success: true,
        message: result.message,
      });
    } catch (error) {
      next(error);
    }
  }

  async resume(req, res, next) {
    try {
      const result = await executionService.resumeExecution(req.params.id, req.userId);
      res.status(200).json({
        success: true,
        message: result.message,
      });
    } catch (error) {
      next(error);
    }
  }

  async cancel(req, res, next) {
    try {
      const result = await executionService.cancelExecution(req.params.id, req.userId);
      res.status(200).json({
        success: true,
        message: result.message,
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new ExecutionController();
