const express = require('express');
const { getStudentDashboard, getPerformanceAnalytics } = require('../controllers/analyticsController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/dashboard', protect, getStudentDashboard);
router.get('/performance', protect, getPerformanceAnalytics);

module.exports = router;
