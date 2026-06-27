const Message = require('../models/Message');
const Conversation = require('../models/Conversation');
const User = require('../models/User');
const Reminder = require('../models/Reminder');
const { createError } = require('../utils/errorHandler');
const { getIO, emitToUser } = require('../websocket/socketManager');

// GET /api/messages/:conversationId
const getMessages = async (req, res, next) => {
  try {
    const { conversationId } = req.params;
    const { page = 1, limit = 50, before, search } = req.query;

    // Verify membership
    const conversation = await Conversation.findOne({
      _id: conversationId,
      'participants.user': req.userId,
    });
    if (!conversation) return next(createError(403, 'Access denied.'));

    const query = {
      conversationId,
      isDeleted: false,
      'deletedFor': { $ne: req.userId },
    };
    if (before) query.createdAt = { $lt: new Date(before) };
    if (search) {
      query.$or = [
        { content: { $regex: search, $options: 'i' } },
      ];
    }

    const messages = await Message.find(query)
      .sort({ createdAt: -1 })
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit))
      .populate('sender', 'username displayName avatar')
      .populate('replyTo', 'content sender type')
      .lean();

    res.json({
      success: true,
      data: {
        messages: messages.reverse(),
        hasMore: messages.length === Number(limit),
        page: Number(page),
      },
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/messages/send
const sendMessage = async (req, res, next) => {
  try {
    const { conversationId, content, type = 'text', replyTo, media } = req.body;

    const conversation = await Conversation.findOne({
      _id: conversationId,
      'participants.user': req.userId,
      isActive: true,
    });
    if (!conversation) return next(createError(403, 'Access denied or conversation not found.'));

    // Check if only admins can send
    if (conversation.settings.onlyAdminsCanMessage) {
      const participant = conversation.participants.find(p => p.user.toString() === req.userId);
      if (participant?.role === 'member') {
        return next(createError(403, 'Only admins can send messages in this conversation.'));
      }
    }

    const message = await Message.create({
      conversationId,
      sender: req.userId,
      content,
      type,
      replyTo: replyTo || null,
      media: media || undefined,
    });

    await message.populate('sender', 'username displayName avatar');
    if (replyTo) await message.populate('replyTo', 'content sender type');

    // Update conversation last message
    await Conversation.findByIdAndUpdate(conversationId, {
      lastMessage: message._id,
      lastActivity: new Date(),
    });

    // Emit to all conversation participants via socket
    const io = getIO();
    io.to(`conversation:${conversationId}`).emit('message:new', {
      message,
      conversationId,
    });

    // Cancel any pending reminders for the sender in this conversation.
    await Reminder.updateMany(
      { conversationId, recipient: req.userId, status: 'pending' },
      { status: 'cancelled' }
    );

    // Schedule a smart reply reminder for the other member in direct conversations.
    if (conversation.type === 'direct' && type === 'text' && content?.trim()) {
      const otherParticipant = conversation.participants.find(p => p.user.toString() !== req.userId);
      if (otherParticipant) {
        const recipient = await User.findById(otherParticipant.user).select('preferences');
        if (recipient?.preferences?.reminders?.enabled) {
          const delayMinutes = recipient.preferences.reminders.delayMinutes || 120;
          const reminderAt = new Date(Date.now() + delayMinutes * 60 * 1000);

          await Reminder.create({
            recipient: recipient._id,
            sender: req.userId,
            conversationId,
            messageId: message._id,
            reminderAt,
            delayMinutes,
          });
        }
      }
    }

    // Emit typing:stop for sender
    io.to(`conversation:${conversationId}`).emit('typing:stop', {
      userId: req.userId,
      conversationId,
    });

    res.status(201).json({ success: true, data: { message } });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/messages/edit/:messageId
const editMessage = async (req, res, next) => {
  try {
    const { messageId } = req.params;
    const { content } = req.body;

    const message = await Message.findOne({ _id: messageId, sender: req.userId, isDeleted: false });
    if (!message) return next(createError(404, 'Message not found.'));

    message.content = content;
    message.isEdited = true;
    message.editedAt = new Date();
    await message.save();

    const io = getIO();
    io.to(`conversation:${message.conversationId}`).emit('message:edited', {
      conversationId: message.conversationId,
      messageId,
      content,
      editedAt: message.editedAt,
    });

    res.json({ success: true, data: { message } });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/messages/delete/:messageId
const deleteMessage = async (req, res, next) => {
  try {
    const { messageId } = req.params;
    const { forEveryone = false } = req.query;

    const message = await Message.findOne({ _id: messageId });
    if (!message) return next(createError(404, 'Message not found.'));

    const isOwner = message.sender.toString() === req.userId;

    if (forEveryone === 'true' && isOwner) {
      message.isDeleted = true;
      message.deletedAt = new Date();
      message.content = '';
      await message.save();

      const io = getIO();
      io.to(`conversation:${message.conversationId}`).emit('message:deleted', {
        conversationId: message.conversationId,
        messageId,
        forEveryone: true,
      });
    } else {
      // Delete only for this user
      message.deletedFor.addToSet(req.userId);
      await message.save();
    }

    res.json({ success: true, message: 'Message deleted.' });
  } catch (error) {
    next(error);
  }
};

// POST /api/messages/reply/:messageId
const replyMessage = async (req, res, next) => {
  try {
    const { messageId } = req.params;
    const { conversationId, content, type = 'text' } = req.body;

    const originalMessage = await Message.findById(messageId);
    if (!originalMessage) return next(createError(404, 'Message not found.'));

    req.body.replyTo = messageId;
    return sendMessage(req, res, next);
  } catch (error) {
    next(error);
  }
};

// POST /api/messages/react
const reactToMessage = async (req, res, next) => {
  try {
    const { messageId, emoji } = req.body;
    if (!messageId || !emoji) return next(createError(400, 'messageId and emoji are required.'));

    const message = await Message.findById(messageId);
    if (!message) return next(createError(404, 'Message not found.'));

    const existing = message.reactions.find(r => r.emoji === emoji);
    let action = 'added';

    if (existing) {
      const userIndex = existing.users.findIndex(u => u.toString() === req.userId);
      if (userIndex >= 0) {
        existing.users.splice(userIndex, 1);
        action = 'removed';
        if (existing.users.length === 0) {
          message.reactions = message.reactions.filter(r => r.emoji !== emoji);
        }
      } else {
        existing.users.push(req.userId);
      }
    } else {
      message.reactions.push({ emoji, users: [req.userId] });
    }

    await message.save();
    await message.populate('sender', 'username displayName avatar');

    const io = getIO();
    io.to(`conversation:${message.conversationId}`).emit('message:reaction', {
      conversationId: message.conversationId,
      messageId: message._id,
      emoji,
      userId: req.userId,
      reactions: message.reactions.map(r => ({ emoji: r.emoji, users: r.users })),
      action,
    });

    res.json({ success: true, data: { message } });
  } catch (error) {
    next(error);
  }
};

// POST /api/messages/forward/:messageId
const forwardMessage = async (req, res, next) => {
  try {
    const { messageId } = req.params;
    const { targetConversationIds } = req.body;

    const originalMessage = await Message.findById(messageId);
    if (!originalMessage) return next(createError(404, 'Message not found.'));

    const forwardedMessages = await Promise.all(
      targetConversationIds.map(async (convId) => {
        const msg = await Message.create({
          conversationId: convId,
          sender: req.userId,
          content: originalMessage.content,
          type: originalMessage.type,
          media: originalMessage.media,
          forwardedFrom: messageId,
        });
        await msg.populate('sender', 'username displayName avatar');

        const io = getIO();
        io.to(`conversation:${convId}`).emit('message:new', { message: msg, conversationId: convId });

        return msg;
      })
    );

    res.json({ success: true, data: { messages: forwardedMessages } });
  } catch (error) {
    next(error);
  }
};

// POST /api/messages/mark-seen
const markSeen = async (req, res, next) => {
  try {
    const { conversationId, messageIds } = req.body;

    await Message.updateMany(
      {
        _id: { $in: messageIds },
        conversationId,
        'seenBy.user': { $ne: req.userId },
      },
      {
        $push: { seenBy: { user: req.userId, seenAt: new Date() } },
      }
    );

    // Update participant lastRead
    await Conversation.findOneAndUpdate(
      { _id: conversationId, 'participants.user': req.userId },
      { $set: { 'participants.$.lastRead': new Date() } }
    );

    const io = getIO();
    io.to(`conversation:${conversationId}`).emit('message:seen', {
      userId: req.userId,
      conversationId,
      messageIds,
    });

    res.json({ success: true, message: 'Messages marked as seen.' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getMessages, sendMessage, editMessage, deleteMessage, replyMessage, forwardMessage, markSeen, reactToMessage };
