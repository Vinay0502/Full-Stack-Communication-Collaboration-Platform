const Conversation = require('../models/Conversation');
const User = require('../models/User');
const { createError } = require('../utils/errorHandler');
const { getIO } = require('../websocket/socketManager');

// POST /api/conversations/create
const createConversation = async (req, res, next) => {
  try {
    const { type = 'direct', participantIds, name, description, isPrivate } = req.body;

    if (type === 'direct') {
      if (!participantIds || participantIds.length !== 1) {
        return next(createError(400, 'Direct conversation requires exactly 1 participant.'));
      }

      // Check if already exists
      const existing = await Conversation.findOne({
        type: 'direct',
        'participants.user': { $all: [req.userId, participantIds[0]] },
      });
      if (existing) {
        await existing.populate('participants.user', 'username displayName avatar status');
        return res.json({ success: true, data: { conversation: existing }, existed: true });
      }
    }

    const participants = [
      { user: req.userId, role: 'admin' },
      ...participantIds.map(id => ({ user: id, role: 'member' })),
    ];

    const conversation = await Conversation.create({
      type, participants, name, description, isPrivate,
    });

    await conversation.populate('participants.user', 'username displayName avatar status');

    // Notify all participants
    const io = getIO();
    participants.forEach(p => {
      io.to(`user:${p.user}`).emit('conversation:new', { conversation });
    });

    res.status(201).json({ success: true, data: { conversation } });
  } catch (error) {
    next(error);
  }
};

// GET /api/conversations
const getConversations = async (req, res, next) => {
  try {
    const { page = 1, limit = 30 } = req.query;

    const conversations = await Conversation.find({
      'participants.user': req.userId,
      isActive: true,
    })
      .sort({ lastActivity: -1 })
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit))
      .populate('participants.user', 'username displayName avatar status lastSeen')
      .populate({
        path: 'lastMessage',
        populate: { path: 'sender', select: 'username displayName' },
      })
      .lean();

    // Add unread count for each conversation
    const Message = require('../models/Message');
    const conversationsWithUnread = await Promise.all(
      conversations.map(async (conv) => {
        const participant = conv.participants.find(p => p.user._id.toString() === req.userId);
        const unreadCount = await Message.countDocuments({
          conversationId: conv._id,
          createdAt: { $gt: participant?.lastRead || new Date(0) },
          sender: { $ne: req.userId },
          isDeleted: false,
        });
        return { ...conv, unreadCount };
      })
    );

    res.json({ success: true, data: { conversations: conversationsWithUnread } });
  } catch (error) {
    next(error);
  }
};

// GET /api/conversations/:conversationId
const getConversation = async (req, res, next) => {
  try {
    const { conversationId } = req.params;
    const conversation = await Conversation.findOne({
      _id: conversationId,
      'participants.user': req.userId,
    }).populate('participants.user', 'username displayName avatar status lastSeen');

    if (!conversation) return next(createError(404, 'Conversation not found.'));

    res.json({ success: true, data: { conversation } });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/conversations/:conversationId
const deleteConversation = async (req, res, next) => {
  try {
    const { conversationId } = req.params;
    const conversation = await Conversation.findOne({ _id: conversationId });
    if (!conversation) return next(createError(404, 'Conversation not found.'));

    const participant = conversation.participants.find(p => p.user.toString() === req.userId);
    if (!participant || participant.role !== 'admin') {
      return next(createError(403, 'Only admins can delete conversations.'));
    }

    conversation.isActive = false;
    await conversation.save();

    res.json({ success: true, message: 'Conversation deleted.' });
  } catch (error) {
    next(error);
  }
};

module.exports = { createConversation, getConversations, getConversation, deleteConversation };
