const fs = require('fs');
const User = require('../models/User');
const Course = require('../models/Course');
const Lesson = require('../models/Lesson');
const Enrollment = require('../models/Enrollment');
const QuizAttempt = require('../models/QuizAttempt');
const PDFDocument = require('../models/PDFDocument');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const getAdminStats = asyncHandler(async (req, res) => {
  const [totalStudents, totalCourses, totalEnrollments, totalAttempts, totalPdfs, recentAttempts] = await Promise.all([
    User.countDocuments({ role: 'student' }),
    Course.countDocuments(),
    Enrollment.countDocuments(),
    QuizAttempt.countDocuments(),
    PDFDocument.countDocuments(),
    QuizAttempt.find().populate('student', 'name email').sort({ createdAt: -1 }).limit(8),
  ]);

  const allAttempts = await QuizAttempt.find().select('percentage');
  const platformAvgScore = allAttempts.length > 0
    ? Math.round(allAttempts.reduce((s, a) => s + a.percentage, 0) / allAttempts.length)
    : 0;

  const courses = await Course.find().select('title category enrolledCount');

  res.status(200).json({
    success: true,
    stats: {
      totalStudents,
      totalCourses,
      totalEnrollments,
      totalAttempts,
      totalPdfs,
      platformAvgScore,
    },
    courseDistribution: courses.map((c) => ({
      name: c.title.slice(0, 20),
      enrolled: c.enrolledCount || 0,
    })),
    recentAttempts,
  });
});

const getAllStudents = asyncHandler(async (req, res) => {
  const students = await User.find({ role: 'student' }).sort({ createdAt: -1 });

  const enriched = await Promise.all(
    students.map(async (s) => {
      const [enrollments, attempts] = await Promise.all([
        Enrollment.countDocuments({ student: s._id }),
        QuizAttempt.find({ student: s._id }).select('percentage'),
      ]);
      const avgScore = attempts.length > 0
        ? Math.round(attempts.reduce((sum, a) => sum + a.percentage, 0) / attempts.length)
        : 0;

      return {
        _id: s._id,
        name: s.name,
        email: s.email,
        isActive: s.isActive,
        createdAt: s.createdAt,
        lastActiveAt: s.lastActiveAt,
        enrollmentsCount: enrollments,
        quizzesTaken: attempts.length,
        avgScore,
      };
    })
  );

  res.status(200).json({
    success: true,
    students: enriched,
  });
});

const toggleStudentStatus = asyncHandler(async (req, res) => {
  const student = await User.findById(req.params.id);
  if (!student) {
    throw new ApiError(404, 'Student not found.');
  }
  student.isActive = !student.isActive;
  await student.save({ validateBeforeSave: false });

  res.status(200).json({
    success: true,
    message: `Student ${student.isActive ? 'activated' : 'deactivated'} successfully.`,
    student,
  });
});

const createCourse = asyncHandler(async (req, res) => {
  const { title, description, category, level, instructor, durationHours, tags } = req.body;
  const course = await Course.create({
    title,
    description,
    category,
    level: level || 'Beginner',
    instructor: instructor || req.user.name,
    durationHours: Number(durationHours) || 6,
    tags: Array.isArray(tags) ? tags : (tags ? tags.split(',').map((t) => t.trim()) : []),
    createdBy: req.user._id,
  });

  res.status(201).json({
    success: true,
    message: 'Course created successfully',
    course,
  });
});

const updateCourse = asyncHandler(async (req, res) => {
  const course = await Course.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!course) {
    throw new ApiError(404, 'Course not found.');
  }

  res.status(200).json({
    success: true,
    message: 'Course updated successfully',
    course,
  });
});

const deleteCourse = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) {
    throw new ApiError(404, 'Course not found.');
  }
  await Lesson.deleteMany({ course: course._id });
  await Enrollment.deleteMany({ course: course._id });
  await course.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Course and associated lessons deleted.',
  });
});

const addLesson = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.courseId);
  if (!course) {
    throw new ApiError(404, 'Course not found.');
  }

  const count = await Lesson.countDocuments({ course: course._id });
  const lesson = await Lesson.create({
    ...req.body,
    course: course._id,
    order: count + 1,
  });

  course.totalLessons = count + 1;
  await course.save();

  res.status(201).json({
    success: true,
    message: 'Lesson added to course',
    lesson,
  });
});

const getAllPdfs = asyncHandler(async (req, res) => {
  const pdfs = await PDFDocument.find()
    .populate('uploadedBy', 'name email')
    .select('-extractedText')
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    pdfs,
  });
});

const deleteAnyPdf = asyncHandler(async (req, res) => {
  const pdf = await PDFDocument.findById(req.params.id);
  if (!pdf) {
    throw new ApiError(404, 'PDF not found.');
  }
  if (pdf.filePath && fs.existsSync(pdf.filePath)) {
    fs.unlinkSync(pdf.filePath);
  }
  await pdf.deleteOne();

  res.status(200).json({
    success: true,
    message: 'PDF resource removed.',
  });
});

module.exports = {
  getAdminStats,
  getAllStudents,
  toggleStudentStatus,
  createCourse,
  updateCourse,
  deleteCourse,
  addLesson,
  getAllPdfs,
  deleteAnyPdf,
};
