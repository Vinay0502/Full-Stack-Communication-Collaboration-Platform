const mongoose = require('mongoose');

const conversationSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['direct', 'group', 'channel'],
    required: true,
  },
  participants: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    role: { type: String, enum: ['admin', 'moderator', 'member'], default: 'member' },
    joinedAt: { type: Date, default: Date.now },
    lastRead: { type: Date, default: Date.now },
    isMuted: { type: Boolean, default: false },
    mutedUntil: Date,
  }],
  // Group / Channel specific
  name: {
    type: String,
    trim: true,
    maxlength: [100, 'Name cannot exceed 100 characters'],
  },
  description: {
    type: String,
    maxlength: [500, 'Description cannot exceed 500 characters'],
  },
  avatar: String,
  isPrivate: { type: Boolean, default: false },
  inviteCode: String,

  // Last message preview
  lastMessage: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Message',
    default: null,
  },
  lastActivity: { type: Date, default: Date.now },

  // Settings
  settings: {
    onlyAdminsCanMessage: { type: Boolean, default: false },
    disappearingMessages: { type: Number, default: 0 }, // seconds, 0 = off
  },

  isActive: { type: Boolean, default: true },
}, { timestamps: true });

conversationSchema.index({ 'participants.user': 1, lastActivity: -1 });
conversationSchema.index({ type: 1, lastActivity: -1 });

module.exports = mongoose.model('Conversation', conversationSchema);
