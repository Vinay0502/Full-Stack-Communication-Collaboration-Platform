const express = require('express');
const router = express.Router();
const { getProfile, updateProfile, updateStatus, searchUsers } = require('./userController');

router.get('/search', searchUsers);
router.get('/profile/:userId', getProfile);
router.patch('/profile', updateProfile);
router.patch('/status', updateStatus);

module.exports = router;
