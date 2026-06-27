const express = require('express');
const router = express.Router();
const { getNotifications, markRead, markAllRead } = require('./notificationController');

router.get('/', getNotifications);
router.patch('/read/:notificationId', markRead);
router.patch('/read-all', markAllRead);

module.exports = router;
