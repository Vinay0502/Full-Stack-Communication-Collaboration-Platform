const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const logger = require('../utils/logger');
const { updateCall } = require('../calls/callStore');

let io;
// Map userId -> Set of socketIds
const userSockets = new Map();

const initSocket = (server) => {
  const allowedOrigins = [
    process.env.CLIENT_URL,
    'http://localhost:3000',
    'http://localhost:3001',
    'http://localhost:5173',
    'http://127.0.0.1:5173',
  ].filter(Boolean);

  io = new Server(server, {
    cors: {
      origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(new Error('Socket CORS policy does not allow access from the specified Origin.'));
      },
      methods: ['GET', 'POST'],
      credentials: true,
    },
    pingTimeout: 60000,
    pingInterval: 25000,
  });

  // Authentication middleware
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token ||
        socket.handshake.headers?.authorization?.split(' ')[1];

      if (!token) return next(new Error('Authentication required'));

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.userId).select('username displayName avatar status');
      if (!user) return next(new Error('User not found'));

      socket.userId = decoded.userId;
      socket.user = user;
      next();
    } catch (err) {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    const userId = socket.userId;
    logger.info(`Socket connected: ${socket.id} (user: ${userId})`);

    // Track user sockets
    if (!userSockets.has(userId)) userSockets.set(userId, new Set());
    userSockets.get(userId).add(socket.id);

    // Join personal room
    socket.join(`user:${userId}`);

    // Update user status to online
    User.findByIdAndUpdate(userId, { status: 'online', lastSeen: new Date() }).exec();
    socket.broadcast.emit('presence:online', { userId });

    // ─── Message Events ───────────────────────────────────────────

    socket.on('message:send', async (data) => {
      const { conversationId, content, type, replyTo, media } = data;
      io.to(`conversation:${conversationId}`).emit('message:new', {
        message: { ...data, sender: socket.user, createdAt: new Date() },
        conversationId,
      });
    });

    socket.on('message:reaction', (data) => {
      const { conversationId, messageId, emoji } = data;
      io.to(`conversation:${conversationId}`).emit('message:reaction', {
        messageId, emoji, userId,
      });
    });

    // ─── Typing Events ────────────────────────────────────────────

    socket.on('typing:start', (data) => {
      socket.to(`conversation:${data.conversationId}`).emit('typing:start', {
        userId,
        user: socket.user,
        conversationId: data.conversationId,
      });
    });

    socket.on('typing:stop', (data) => {
      socket.to(`conversation:${data.conversationId}`).emit('typing:stop', {
        userId,
        conversationId: data.conversationId,
      });
    });

    // ─── Conversation Room Events ─────────────────────────────────

    socket.on('conversation:join', (conversationId) => {
      socket.join(`conversation:${conversationId}`);
      logger.debug(`User ${userId} joined conversation: ${conversationId}`);
    });

    socket.on('conversation:leave', (conversationId) => {
      socket.leave(`conversation:${conversationId}`);
    });

    // ─── Presence Events ──────────────────────────────────────────

    socket.on('presence:status', async (data) => {
      const { status } = data;
      await User.findByIdAndUpdate(userId, { status, lastSeen: new Date() });
      socket.broadcast.emit('user:statusChanged', { userId, status });
    });

    // ─── Call Signaling Events (WebRTC) ───────────────────────────

    socket.on('call:offer', (data) => {
      io.to(`user:${data.targetUserId}`).emit('call:offer', {
        ...data,
        from: userId,
        fromUser: socket.user,
      });
    });

    socket.on('call:answer', (data) => {
      io.to(`user:${data.targetUserId}`).emit('call:answer', {
        ...data,
        from: userId,
      });
    });

    socket.on('call:ice-candidate', (data) => {
      io.to(`user:${data.targetUserId}`).emit('call:ice-candidate', {
        candidate: data.candidate,
        from: userId,
      });
    });

    socket.on('call:end', (data) => {
      const { targetUserId, callId } = data;
      if (callId) {
        updateCall(callId, { status: 'ended', endedAt: new Date() });
      }
      io.to(`user:${targetUserId}`).emit('call:ended', { from: userId, callId });
    });

    // ─── Notification Events ──────────────────────────────────────

    socket.on('notification:read', (data) => {
      // Handled via REST, socket just for real-time count
    });

    // ─── Disconnect ───────────────────────────────────────────────

    socket.on('disconnect', async () => {
      logger.info(`Socket disconnected: ${socket.id} (user: ${userId})`);

      const sockets = userSockets.get(userId);
      if (sockets) {
        sockets.delete(socket.id);
        if (sockets.size === 0) {
          userSockets.delete(userId);
          // All sessions disconnected — mark offline
          await User.findByIdAndUpdate(userId, { status: 'offline', lastSeen: new Date() });
          socket.broadcast.emit('presence:offline', { userId, lastSeen: new Date() });
        }
      }
    });

    socket.on('error', (err) => {
      logger.error(`Socket error for user ${userId}:`, err);
    });
  });

  logger.info('🔌 WebSocket server initialized');
  return io;
};

const getIO = () => {
  if (!io) throw new Error('Socket.io not initialized');
  return io;
};

const getUserSockets = (userId) => userSockets.get(userId) || new Set();

const isUserOnline = (userId) => userSockets.has(userId) && userSockets.get(userId).size > 0;

const emitToUser = (userId, event, data) => {
  if (!io) return;
  io.to(`user:${userId}`).emit(event, data);
};

module.exports = { initSocket, getIO, getUserSockets, isUserOnline, emitToUser };
