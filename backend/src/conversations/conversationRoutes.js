const express = require('express');
const router = express.Router();
const { createConversation, getConversations, getConversation, deleteConversation } = require('./conversationController');

router.post('/create', createConversation);
router.get('/', getConversations);
router.get('/:conversationId', getConversation);
router.delete('/:conversationId', deleteConversation);

module.exports = router;
