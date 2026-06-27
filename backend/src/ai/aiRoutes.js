const express = require('express');
const router = express.Router();
const { smartReply, summarizer, translator, sentimentAnalysis, conversationInsights } = require('./aiController');

router.post('/smart-reply', smartReply);
router.post('/summarizer', summarizer);
router.post('/translator', translator);
router.post('/sentiment', sentimentAnalysis);
router.post('/insights', conversationInsights);

module.exports = router;
