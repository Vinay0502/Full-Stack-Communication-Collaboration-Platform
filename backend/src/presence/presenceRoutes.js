const express = require('express');
const router = express.Router();
const { setOnline, setOffline, setTyping, getLastSeen } = require('./presenceController');

router.post('/online', setOnline);
router.post('/offline', setOffline);
router.post('/typing', setTyping);
router.get('/last-seen/:userId', getLastSeen);

module.exports = router;
