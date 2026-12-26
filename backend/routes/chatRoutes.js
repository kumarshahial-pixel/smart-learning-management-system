const express = require('express');
const {
  sendMessage,
  getChatSessions,
  getChatSessionById,
  deleteChatSession,
} = require('../controllers/chatController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/message', protect, sendMessage);
router.get('/sessions', protect, getChatSessions);
router.get('/sessions/:id', protect, getChatSessionById);
router.delete('/sessions/:id', protect, deleteChatSession);

module.exports = router;
