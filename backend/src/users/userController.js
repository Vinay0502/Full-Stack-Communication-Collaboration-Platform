const User = require('../models/User');
const { createError } = require('../utils/errorHandler');

// GET /api/users/profile/:userId
const getProfile = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const user = await User.findById(userId).select('-refreshTokens -passwordResetToken -emailVerificationToken');
    if (!user) return next(createError(404, 'User not found.'));

    res.json({ success: true, data: { user } });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/users/profile
const updateProfile = async (req, res, next) => {
  try {
    const { displayName, bio, preferences } = req.body;
    const updates = {};

    if (displayName !== undefined) updates.displayName = displayName;
    if (bio !== undefined) updates.bio = bio;

    if (preferences) {
      const currentPrefs = req.user.preferences || {};
      const currentNotifications = typeof currentPrefs.notifications === 'object'
        ? currentPrefs.notifications
        : {
            messages: currentPrefs.notifications ?? true,
            mentions: currentPrefs.notifications ?? true,
            calls: currentPrefs.notifications ?? true,
            groupActivity: false,
            emailDigest: false,
          };
      const currentReminders = typeof currentPrefs.reminders === 'object'
        ? currentPrefs.reminders
        : { enabled: true, delayMinutes: 120 };

      updates.preferences = {
        ...currentPrefs,
        ...preferences,
      };

      if (preferences.notifications) {
        updates.preferences.notifications = {
          ...currentNotifications,
          ...preferences.notifications,
        };
      }

      if (preferences.reminders) {
        updates.preferences.reminders = {
          ...currentReminders,
          ...preferences.reminders,
        };
      }
    }

    const user = await User.findByIdAndUpdate(
      req.userId,
      { $set: updates },
      { new: true, runValidators: true }
    ).select('-refreshTokens -passwordResetToken -emailVerificationToken');

    res.json({ success: true, message: 'Profile updated.', data: { user } });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/users/status
const updateStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const validStatuses = ['online', 'offline', 'away', 'busy', 'invisible'];
    if (!validStatuses.includes(status)) {
      return next(createError(400, 'Invalid status.'));
    }

    const user = await User.findByIdAndUpdate(
      req.userId,
      { status, lastSeen: new Date() },
      { new: true }
    );

    // Emit socket event
    const { getIO } = require('../websocket/socketManager');
    const io = getIO();
    io.emit('user:statusChanged', { userId: req.userId, status });

    res.json({ success: true, data: { status: user.status } });
  } catch (error) {
    next(error);
  }
};

// GET /api/users/search?q=
const searchUsers = async (req, res, next) => {
  try {
    const { q, page = 1, limit = 20 } = req.query;
    if (!q || q.trim().length < 2) {
      return next(createError(400, 'Search query must be at least 2 characters.'));
    }

    const users = await User.find({
      $or: [
        { username: { $regex: q, $options: 'i' } },
        { displayName: { $regex: q, $options: 'i' } },
        { email: { $regex: q, $options: 'i' } },
      ],
      _id: { $ne: req.userId },
    })
      .select('username displayName avatar status lastSeen')
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit));

    res.json({ success: true, data: { users, total: users.length } });
  } catch (error) {
    next(error);
  }
};

module.exports = { getProfile, updateProfile, updateStatus, searchUsers };
