const express = require('express');
const router = express.Router();
const { createGroup, addMember, removeMember, updateGroup, deleteGroup } = require('./groupController');

router.post('/create', createGroup);
router.post('/add-member', addMember);
router.delete('/remove-member', removeMember);
router.patch('/update', updateGroup);
router.delete('/delete/:groupId', deleteGroup);

module.exports = router;
