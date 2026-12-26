const express = require('express');
const {
  getCourses,
  getCourseById,
  enrollCourse,
  getMyEnrollments,
  completeLesson,
} = require('../controllers/courseController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', protect, getCourses);
router.get('/my-enrollments', protect, getMyEnrollments);
router.get('/:id', protect, getCourseById);
router.post('/:id/enroll', protect, enrollCourse);
router.post('/:courseId/lessons/:lessonId/complete', protect, completeLesson);

module.exports = router;
