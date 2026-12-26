const express = require('express');
const {
  getAdminStats,
  getAllStudents,
  toggleStudentStatus,
  createCourse,
  updateCourse,
  deleteCourse,
  addLesson,
  getAllPdfs,
  deleteAnyPdf,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/stats', getAdminStats);
router.get('/students', getAllStudents);
router.patch('/students/:id/toggle-status', toggleStudentStatus);
router.post('/courses', createCourse);
router.put('/courses/:id', updateCourse);
router.delete('/courses/:id', deleteCourse);
router.post('/courses/:courseId/lessons', addLesson);
router.get('/pdfs', getAllPdfs);
router.delete('/pdfs/:id', deleteAnyPdf);

module.exports = router;
