const express = require('express');
const {
  generateQuiz,
  getQuizzes,
  getQuizById,
  submitQuizAttempt,
  getQuizResults,
  getAttemptById,
} = require('../controllers/quizController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/generate', protect, generateQuiz);
router.get('/', protect, getQuizzes);
router.get('/results', protect, getQuizResults);
router.get('/attempts/:attemptId', protect, getAttemptById);
router.get('/:id', protect, getQuizById);
router.post('/:id/submit', protect, submitQuizAttempt);

module.exports = router;
