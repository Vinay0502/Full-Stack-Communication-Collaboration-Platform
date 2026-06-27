const { getIO } = require('../websocket/socketManager');
const { createError } = require('../utils/errorHandler');
const { createCall, updateCall, getCallHistoryForUser, getActiveCall } = require('./callStore');

// POST /api/calls/voice-call
const initiateVoiceCall = async (req, res, next) => {
  try {
    const { targetUserId, conversationId } = req.body;
    const callId = `call_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // include basic caller user info for nicer incoming UI
    const User = require('../models/User');
    const callerUser = await User.findById(req.userId).select('username displayName avatar');

    const calleeUser = await User.findById(targetUserId).select('username displayName avatar');
    createCall({
      callId,
      type: 'voice',
      caller: req.userId,
      callee: targetUserId,
      callerUser: callerUser || null,
      calleeUser: calleeUser || null,
      conversationId,
    });

    const io = getIO();
    io.to(`user:${targetUserId}`).emit('call:incoming', {
      callId,
      type: 'voice',
      caller: req.userId,
      callerUser: callerUser || null,
      calleeUser: calleeUser || null,
      conversationId,
    });

    res.json({ success: true, data: { callId } });
  } catch (error) { next(error); }
};

// POST /api/calls/video-call
const initiateVideoCall = async (req, res, next) => {
  try {
    const { targetUserId, conversationId } = req.body;
    const callId = `call_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // include basic caller user info for nicer incoming UI
    const User = require('../models/User');
    const callerUser = await User.findById(req.userId).select('username displayName avatar');

    const calleeUser = await User.findById(targetUserId).select('username displayName avatar');
    createCall({
      callId,
      type: 'video',
      caller: req.userId,
      callee: targetUserId,
      callerUser: callerUser || null,
      calleeUser: calleeUser || null,
      conversationId,
    });

    const io = getIO();
    io.to(`user:${targetUserId}`).emit('call:incoming', {
      callId,
      type: 'video',
      caller: req.userId,
      callerUser: callerUser || null,
      calleeUser: calleeUser || null,
      conversationId,
    });

    res.json({ success: true, data: { callId } });
  } catch (error) { next(error); }
};

// POST /api/calls/answer-call
const answerCall = async (req, res, next) => {
  try {
    const { callId } = req.body;
     const call = getActiveCall(callId);
     if (!call) return next(createError(404, 'Call not found.'));

     updateCall(callId, { status: 'active', answeredAt: new Date() });

    res.json({ success: true, data: { call } });
  } catch (error) { next(error); }
};

// POST /api/calls/reject-call
const rejectCall = async (req, res, next) => {
  try {
    const { callId } = req.body;
     const call = getActiveCall(callId);
     if (!call) return next(createError(404, 'Call not found.'));

     updateCall(callId, { status: 'rejected', endedAt: new Date() });

    res.json({ success: true, message: 'Call rejected.' });
  } catch (error) { next(error); }
};

// GET /api/calls/call-history
const getCallHistory = async (req, res, next) => {
  try {
     const calls = getCallHistoryForUser(req.userId);
     // ensure we handle promises correctly
     const resolved = await Promise.resolve(calls);
     res.json({ success: true, data: resolved });
  } catch (error) { next(error); }

};

module.exports = { initiateVoiceCall, initiateVideoCall, answerCall, rejectCall, getCallHistory };
