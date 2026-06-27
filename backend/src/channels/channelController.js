const Conversation = require('../models/Conversation');
const { createError } = require('../utils/errorHandler');
const { getIO } = require('../websocket/socketManager');
const { v4: uuidv4 } = require('uuid');

const createChannel = async (req, res, next) => {
  try {
    const { name, description, isPrivate } = req.body;
    const channel = await Conversation.create({
      type: 'channel', name, description, isPrivate,
      inviteCode: uuidv4().slice(0, 8).toUpperCase(),
      participants: [{ user: req.userId, role: 'admin' }],
    });
    await channel.populate('participants.user', 'username displayName avatar');
    res.status(201).json({ success: true, data: { channel } });
  } catch (error) { next(error); }
};

const updateChannel = async (req, res, next) => {
  try {
    const { channelId, name, description } = req.body;
    const channel = await Conversation.findOneAndUpdate(
      { _id: channelId, type: 'channel', 'participants': { $elemMatch: { user: req.userId, role: 'admin' } } },
      { name, description },
      { new: true }
    );
    if (!channel) return next(createError(403, 'Unauthorized or channel not found.'));
    res.json({ success: true, data: { channel } });
  } catch (error) { next(error); }
};

const joinChannel = async (req, res, next) => {
  try {
    const { channelId, inviteCode } = req.body;
    const channel = await Conversation.findOne({ _id: channelId, type: 'channel' });
    if (!channel) return next(createError(404, 'Channel not found.'));
    if (channel.isPrivate && channel.inviteCode !== inviteCode) {
      return next(createError(403, 'Invalid invite code.'));
    }
    const already = channel.participants.find(p => p.user.toString() === req.userId);
    if (!already) {
      channel.participants.push({ user: req.userId, role: 'member' });
      await channel.save();
    }
    res.json({ success: true, data: { channel } });
  } catch (error) { next(error); }
};

const leaveChannel = async (req, res, next) => {
  try {
    const { channelId } = req.body;
    await Conversation.findByIdAndUpdate(channelId, {
      $pull: { participants: { user: req.userId } },
    });
    res.json({ success: true, message: 'Left channel.' });
  } catch (error) { next(error); }
};

module.exports = { createChannel, updateChannel, joinChannel, leaveChannel };
