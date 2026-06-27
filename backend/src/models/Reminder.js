const mongoose = require('mongoose');

const reminderSchema = new mongoose.Schema({
  recipient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  conversationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Conversation',
    required: true,
    index: true,
  },
  messageId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Message',
    required: true,
  },
  reminderAt: {
    type: Date,
    required: true,
    index: true,
  },
  delayMinutes: {
    type: Number,
    default: 120,
  },
  status: {
    type: String,
    enum: ['pending', 'sent', 'cancelled'],
    default: 'pending',
  },
  suggestions: [{ type: String }],
}, { timestamps: true });

module.exports = mongoose.model('Reminder', reminderSchema);
