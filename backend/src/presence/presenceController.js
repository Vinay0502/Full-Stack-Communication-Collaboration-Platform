const User = require('../models/User');
const { getIO } = require('../websocket/socketManager');

// POST /api/presence/online
const setOnline = async (req, res, next) => {
  try {
    await User.findByIdAndUpdate(req.userId, { status: 'online', lastSeen: new Date() });
    const io = getIO();
    io.emit('presence:online', { userId: req.userId });
    res.json({ success: true });
  } catch (error) { next(error); }
};

// POST /api/presence/offline
const setOffline = async (req, res, next) => {
  try {
    await User.findByIdAndUpdate(req.userId, { status: 'offline', lastSeen: new Date() });
    const io = getIO();
    io.emit('presence:offline', { userId: req.userId, lastSeen: new Date() });
    res.json({ success: true });
  } catch (error) { next(error); }
};

// POST /api/presence/typing
const setTyping = async (req, res, next) => {
  try {
    const { conversationId, isTyping } = req.body;
    const io = getIO();
    io.to(`conversation:${conversationId}`).emit(
      isTyping ? 'typing:start' : 'typing:stop',
      { userId: req.userId, conversationId }
    );
    res.json({ success: true });
  } catch (error) { next(error); }
};

// GET /api/presence/last-seen/:userId
const getLastSeen = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.userId).select('status lastSeen');
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    res.json({ success: true, data: { status: user.status, lastSeen: user.lastSeen } });
  } catch (error) { next(error); }
};

module.exports = { setOnline, setOffline, setTyping, getLastSeen };
