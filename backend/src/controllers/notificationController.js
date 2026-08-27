const notificationService = require('../services/notificationService');

class NotificationController {
  async list(req, res, next) {
    try {
      const result = await notificationService.listNotifications(req.userId);
      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async markRead(req, res, next) {
    try {
      const result = await notificationService.markAsRead(req.userId, req.params.id);
      res.status(200).json({
        success: true,
        message: 'Notification marked as read',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new NotificationController();
