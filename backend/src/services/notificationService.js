const Notification = require('../models/Notification');
const { emitToUser } = require('../config/socket');

class NotificationService {
  async listNotifications(userId, limit = 50) {
    const notifications = await Notification.find(
      { owner: userId },
      null,
      { sort: { createdAt: -1 }, limit }
    );
    const unreadCount = await Notification.countDocuments({ owner: userId, read: false });
    return { notifications, unreadCount };
  }

  async createNotification({ owner, workflowId = null, executionId = null, type = 'info', title, message }) {
    const notification = await Notification.create({
      owner,
      workflowId,
      executionId,
      type,
      title,
      message,
      read: false,
    });

    emitToUser(owner, 'notification:new', notification);
    return notification;
  }

  async markAsRead(userId, notificationId) {
    if (notificationId === 'all') {
      const all = await Notification.find({ owner: userId, read: false });
      for (const n of all) {
        await Notification.findByIdAndUpdate(n._id || n.id, { read: true });
      }
      return { success: true, count: all.length };
    }

    const updated = await Notification.findByIdAndUpdate(
      notificationId,
      { read: true },
      { new: true }
    );
    return updated;
  }
}

module.exports = new NotificationService();
