const Conversation = require('../models/Conversation');
const { createError } = require('../utils/errorHandler');
const { getIO } = require('../websocket/socketManager');

// POST /api/groups/create
const createGroup = async (req, res, next) => {
  try {
    const { name, description, memberIds, isPrivate } = req.body;
    if (!name) return next(createError(400, 'Group name is required.'));

    const participants = [
      { user: req.userId, role: 'admin' },
      ...(memberIds || []).map(id => ({ user: id, role: 'member' })),
    ];

    const group = await Conversation.create({
      type: 'group', name, description, isPrivate, participants,
    });

    await group.populate('participants.user', 'username displayName avatar status');

    const io = getIO();
    participants.forEach(p => {
      io.to(`user:${p.user}`).emit('group:joined', { group });
    });

    res.status(201).json({ success: true, data: { group } });
  } catch (error) {
    next(error);
  }
};

// POST /api/groups/add-member
const addMember = async (req, res, next) => {
  try {
    const { groupId, userId } = req.body;
    const group = await Conversation.findOne({ _id: groupId, type: 'group' });
    if (!group) return next(createError(404, 'Group not found.'));

    const requestor = group.participants.find(p => p.user.toString() === req.userId);
    if (!requestor || requestor.role !== 'admin') {
      return next(createError(403, 'Only admins can add members.'));
    }

    const alreadyMember = group.participants.find(p => p.user.toString() === userId);
    if (alreadyMember) return next(createError(409, 'User is already a member.'));

    group.participants.push({ user: userId, role: 'member' });
    await group.save();
    await group.populate('participants.user', 'username displayName avatar status');

    const io = getIO();
    io.to(`user:${userId}`).emit('group:joined', { group });
    io.to(`conversation:${groupId}`).emit('group:memberAdded', { groupId, userId });

    res.json({ success: true, data: { group } });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/groups/remove-member
const removeMember = async (req, res, next) => {
  try {
    const { groupId, userId } = req.body;
    const group = await Conversation.findOne({ _id: groupId, type: 'group' });
    if (!group) return next(createError(404, 'Group not found.'));

    const requestor = group.participants.find(p => p.user.toString() === req.userId);
    if (!requestor || (requestor.role !== 'admin' && req.userId !== userId)) {
      return next(createError(403, 'Insufficient permissions.'));
    }

    group.participants = group.participants.filter(p => p.user.toString() !== userId);
    await group.save();

    const io = getIO();
    io.to(`conversation:${groupId}`).emit('group:memberRemoved', { groupId, userId });
    io.to(`user:${userId}`).emit('group:left', { groupId });

    res.json({ success: true, message: 'Member removed.' });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/groups/update
const updateGroup = async (req, res, next) => {
  try {
    const { groupId, name, description, avatar, settings } = req.body;
    const group = await Conversation.findOne({ _id: groupId, type: 'group' });
    if (!group) return next(createError(404, 'Group not found.'));

    const requestor = group.participants.find(p => p.user.toString() === req.userId);
    if (!requestor || requestor.role !== 'admin') {
      return next(createError(403, 'Only admins can update the group.'));
    }

    if (name) group.name = name;
    if (description !== undefined) group.description = description;
    if (avatar) group.avatar = avatar;
    if (settings) group.settings = { ...group.settings, ...settings };
    await group.save();

    const io = getIO();
    io.to(`conversation:${groupId}`).emit('group:updated', { groupId, name, description });

    res.json({ success: true, data: { group } });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/groups/delete/:groupId
const deleteGroup = async (req, res, next) => {
  try {
    const { groupId } = req.params;
    const group = await Conversation.findOne({ _id: groupId, type: 'group' });
    if (!group) return next(createError(404, 'Group not found.'));

    const requestor = group.participants.find(p => p.user.toString() === req.userId);
    if (!requestor || requestor.role !== 'admin') {
      return next(createError(403, 'Only admins can delete the group.'));
    }

    group.isActive = false;
    await group.save();

    const io = getIO();
    io.to(`conversation:${groupId}`).emit('group:deleted', { groupId });

    res.json({ success: true, message: 'Group deleted.' });
  } catch (error) {
    next(error);
  }
};

module.exports = { createGroup, addMember, removeMember, updateGroup, deleteGroup };
