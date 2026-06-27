require('dotenv').config();
const http = require('http');
const app = require('./app');
const { initSocket } = require('./websocket/socketManager');
const connectDB = require('./config/database');
const logger = require('./utils/logger');
const { startReminderScheduler } = require('./utils/reminderScheduler');

const PORT = process.env.PORT || 5000;

// Connect Database
connectDB();

// Create HTTP server
const server = http.createServer(app);

// Initialize WebSocket
initSocket(server);

// Start reminder scheduler
startReminderScheduler();

server.listen(PORT, () => {
  logger.info(`🚀 ChatFlow server running on port ${PORT}`);
  logger.info(`🌍 Environment: ${process.env.NODE_ENV}`);
});

// Handle unhandled rejections
process.on('unhandledRejection', (err) => {
  logger.error('Unhandled Rejection:', err);
  server.close(() => process.exit(1));
});

process.on('uncaughtException', (err) => {
  logger.error('Uncaught Exception:', err);
  process.exit(1);
});

module.exports = server;
