const Notification = require('../models/Notification');
const { getIO } = require('../websocket/socketManager');
const { createError } = require('../utils/errorHandler');

// GET /api/notifications
const getNotifications = async (req, res, next) => {
  try {
    const { page = 1, limit = 30 } = req.query;
    const notifications = await Notification.find({ recipient: req.userId })
      .sort({ createdAt: -1 })
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit))
      .populate('sender', 'username displayName avatar');

    const unreadCount = await Notification.countDocuments({ recipient: req.userId, isRead: false });

    res.json({ success: true, data: { notifications, unreadCount } });
  } catch (error) { next(error); }
};

// PATCH /api/notifications/read/:notificationId
const markRead = async (req, res, next) => {
  try {
    const { notificationId } = req.params;
    await Notification.findOneAndUpdate(
      { _id: notificationId, recipient: req.userId },
      { isRead: true, readAt: new Date() }
    );
    res.json({ success: true, message: 'Notification marked as read.' });
  } catch (error) { next(error); }
};

// PATCH /api/notifications/read-all
const markAllRead = async (req, res, next) => {
  try {
    await Notification.updateMany(
      { recipient: req.userId, isRead: false },
      { isRead: true, readAt: new Date() }
    );
    res.json({ success: true, message: 'All notifications marked as read.' });
  } catch (error) { next(error); }
};

// Helper: create and emit notification
const createNotification = async (data) => {
  try {
    const notification = await Notification.create(data);
    await notification.populate('sender', 'username displayName avatar');

    const io = getIO();
    io.to(`user:${data.recipient}`).emit('notification:new', { notification });

    return notification;
  } catch (error) {
    console.error('Notification creation failed:', error);
  }
};

module.exports = { getNotifications, markRead, markAllRead, createNotification };
