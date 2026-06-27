const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const validate = require('../middleware/validation');
const { messageLimiter } = require('../middleware/rateLimit');
const {
  getMessages, sendMessage, editMessage,
  deleteMessage, replyMessage, forwardMessage, markSeen,
  reactToMessage,
} = require('./messageController');

router.get('/:conversationId', getMessages);

router.post('/send',
  messageLimiter,
  [body('content').optional().trim(), body('conversationId').notEmpty()],
  validate,
  sendMessage
);

router.patch('/edit/:messageId',
  [body('content').trim().notEmpty().withMessage('Content required')],
  validate,
  editMessage
);

router.post('/react',
  messageLimiter,
  [body('messageId').notEmpty(), body('emoji').notEmpty()],
  validate,
  reactToMessage
);

router.delete('/delete/:messageId', deleteMessage);
router.post('/reply/:messageId', messageLimiter, replyMessage);
router.post('/forward/:messageId', forwardMessage);
router.post('/mark-seen', markSeen);

module.exports = router;
