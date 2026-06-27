const express = require('express');
const router = express.Router();
const { createChannel, updateChannel, joinChannel, leaveChannel } = require('./channelController');

router.post('/create', createChannel);
router.patch('/update', updateChannel);
router.post('/join', joinChannel);
router.post('/leave', leaveChannel);

module.exports = router;
