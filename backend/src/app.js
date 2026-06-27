const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const cookieParser = require('cookie-parser');
const path = require('path');

const authRoutes = require('./auth/authRoutes');
const userRoutes = require('./users/userRoutes');
const conversationRoutes = require('./conversations/conversationRoutes');
const messageRoutes = require('./messages/messageRoutes');
const groupRoutes = require('./groups/groupRoutes');
const channelRoutes = require('./channels/channelRoutes');
const uploadRoutes = require('./uploads/uploadRoutes');
const notificationRoutes = require('./notifications/notificationRoutes');
const callRoutes = require('./calls/callRoutes');
const presenceRoutes = require('./presence/presenceRoutes');
const aiRoutes = require('./ai/aiRoutes');

const { authMiddleware } = require('./middleware/auth');
const rateLimiter = require('./middleware/rateLimit');
const { requestLogger } = require('./middleware/logging');
const errorHandler = require('./utils/errorHandler');

const app = express();

// Security
app.use(helmet());

// CORS
const allowedOrigins = [
  process.env.CLIENT_URL,
  'http://localhost:3000',
  'http://localhost:3001',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error('CORS policy does not allow access from the specified Origin.'));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Compression
app.use(compression());

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// Logging
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}
app.use(requestLogger);

// Rate limiting
app.use('/api/', rateLimiter);

// Static files (uploads)
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString(), service: 'ChatFlow API' });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', authMiddleware, userRoutes);
app.use('/api/conversations', authMiddleware, conversationRoutes);
app.use('/api/messages', authMiddleware, messageRoutes);
app.use('/api/groups', authMiddleware, groupRoutes);
app.use('/api/channels', authMiddleware, channelRoutes);
app.use('/api/uploads', authMiddleware, uploadRoutes);
app.use('/api/notifications', authMiddleware, notificationRoutes);
app.use('/api/calls', authMiddleware, callRoutes);
app.use('/api/presence', authMiddleware, presenceRoutes);
app.use('/api/ai', authMiddleware, aiRoutes);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// Global error handler
app.use(errorHandler);

module.exports = app;
