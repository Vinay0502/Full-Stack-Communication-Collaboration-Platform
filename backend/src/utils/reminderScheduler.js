const Reminder = require('../models/Reminder');
const Message = require('../models/Message');
const Conversation = require('../models/Conversation');
const User = require('../models/User');
const { createNotification } = require('../notifications/notificationController');
const { getIO, emitToUser } = require('../websocket/socketManager');

const SUGGESTION_TEMPLATES = [
  'Yes, I can do that.',
  'Sorry, I was busy.',
  'Can we talk later?',
  'Let me check and get back to you.',
  'That sounds good to me.',
];

const shouldSendReminder = async (reminder) => {
  if (reminder.status !== 'pending') return false;
  const message = await Message.findById(reminder.messageId);
  if (!message) return false;
  if (message.isDeleted) return false;
  const conversation = await Conversation.findById(reminder.conversationId);
  if (!conversation) return false;
  const hasReply = await Message.exists({
    conversationId: reminder.conversationId,
    replyTo: reminder.messageId,
    isDeleted: false,
  });
  return !hasReply;
};

const buildSuggestions = (content) => {
  if (!content) return SUGGESTION_TEMPLATES.slice(0, 3);
  const lower = content.toLowerCase();
  if (lower.includes('free tomorrow') || lower.includes('free today')) {
    return ['Yes, I\'m free.', 'Sorry, I was busy.', 'Can we talk later?'];
  }
  if (lower.includes('meeting') || lower.includes('schedule')) {
    return ['That works for me.', 'I need to check my calendar.', 'Can we reschedule?'];
  }
  if (lower.includes('thanks') || lower.includes('thank you')) {
    return ['You\'re welcome!', 'Anytime!', 'Glad to help.'];
  }
  return [
    `Yes, I can do that.`,
    `Sorry, I was busy.`,
    `Let me check and get back to you.`,
  ];
};

const sendDueReminders = async () => {
  const now = new Date();
  const reminders = await Reminder.find({ status: 'pending', reminderAt: { $lte: now } })
    .populate('sender', 'displayName username')
    .populate('recipient', 'displayName username')
    .populate('conversationId');

  for (const reminder of reminders) {
    try {
      if (!(await shouldSendReminder(reminder))) {
        reminder.status = 'cancelled';
        await reminder.save();
        continue;
      }

      const message = await Message.findById(reminder.messageId).populate('sender', 'displayName username');
      if (!message) {
        reminder.status = 'cancelled';
        await reminder.save();
        continue;
      }

      const suggestions = buildSuggestions(message.content);
      reminder.suggestions = suggestions;
      reminder.status = 'sent';
      await reminder.save();

      const notification = await createNotification({
        recipient: reminder.recipient._id,
        sender: message.sender._id,
        type: 'reminder',
        title: 'Reply Reminder',
        body: `You haven't replied to ${message.sender.displayName || message.sender.username} yet.`,
        data: {
          conversationId: reminder.conversationId._id,
          messageId: reminder.messageId,
          suggestions,
        },
      });

      emitToUser(reminder.recipient._id.toString(), 'notification:new', { notification });
      getIO().to(`conversation:${reminder.conversationId._id}`).emit('reminder:sent', {
        reminderId: reminder._id,
        conversationId: reminder.conversationId._id,
      });
    } catch (error) {
      console.error('Failed to process reminder', reminder._id, error);
    }
  }
};

let scheduler = null;

const startReminderScheduler = () => {
  if (scheduler) return;
  scheduler = setInterval(sendDueReminders, 60 * 1000);
  scheduler.unref?.();
};

const stopReminderScheduler = () => {
  if (!scheduler) return;
  clearInterval(scheduler);
  scheduler = null;
};

module.exports = { startReminderScheduler, stopReminderScheduler, sendDueReminders, buildSuggestions };
