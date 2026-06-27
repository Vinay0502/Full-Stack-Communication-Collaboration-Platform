const express = require('express');
const router = express.Router();
const { initiateVoiceCall, initiateVideoCall, answerCall, rejectCall, getCallHistory } = require('./callController');

router.post('/voice-call', initiateVoiceCall);
router.post('/video-call', initiateVideoCall);
router.post('/answer-call', answerCall);
router.post('/reject-call', rejectCall);
router.get('/call-history', getCallHistory);

module.exports = router;
