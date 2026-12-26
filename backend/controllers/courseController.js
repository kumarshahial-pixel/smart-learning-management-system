const Course = require('../models/Course');
const Lesson = require('../models/Lesson');
const Enrollment = require('../models/Enrollment');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const getCourses = asyncHandler(async (req, res) => {
  const { search, category, level } = req.query;
  const query = { isPublished: true };

  if (category && category !== 'All') {
    query.category = category;
  }
  if (level && level !== 'All') {
    query.level = level;
  }
  if (search) {
    query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
      { tags: { $in: [new RegExp(search, 'i')] } },
    ];
  }

  const courses = await Course.find(query).sort({ createdAt: -1 });

  let enrolledCourseIds = [];
  if (req.user) {
    const enrollments = await Enrollment.find({ student: req.user._id }).select('course progressPercent');
    enrolledCourseIds = enrollments.map((e) => ({
      courseId: e.course.toString(),
      progressPercent: e.progressPercent,
    }));
  }

  const enriched = courses.map((c) => {
    const match = enrolledCourseIds.find((e) => e.courseId === c._id.toString());
    return {
      ...c.toObject(),
      isEnrolled: Boolean(match),
      progressPercent: match ? match.progressPercent : 0,
    };
  });

  res.status(200).json({
    success: true,
    count: enriched.length,
    courses: enriched,
  });
});

const getCourseById = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) {
    throw new ApiError(404, 'Course not found.');
  }

  const lessons = await Lesson.find({ course: course._id }).sort({ order: 1 });
  let enrollment = null;
  if (req.user) {
    enrollment = await Enrollment.findOne({ student: req.user._id, course: course._id });
  }

  res.status(200).json({
    success: true,
    course,
    lessons,
    enrollment,
  });
});

const enrollCourse = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) {
    throw new ApiError(404, 'Course not found.');
  }

  const existing = await Enrollment.findOne({
    student: req.user._id,
    course: course._id,
  });
  if (existing) {
    return res.status(200).json({
      success: true,
      message: 'Already enrolled in this course.',
      enrollment: existing,
    });
  }

  const enrollment = await Enrollment.create({
    student: req.user._id,
    course: course._id,
    completedLessons: [],
    progressPercent: 0,
  });

  course.enrolledCount = (course.enrolledCount || 0) + 1;
  await course.save();

  res.status(201).json({
    success: true,
    message: `Enrolled in ${course.title}`,
    enrollment,
  });
});

const getMyEnrollments = asyncHandler(async (req, res) => {
  const enrollments = await Enrollment.find({ student: req.user._id })
    .populate('course')
    .sort({ lastAccessedAt: -1 });

  res.status(200).json({
    success: true,
    enrollments: enrollments.filter((e) => e.course !== null),
  });
});

const completeLesson = asyncHandler(async (req, res) => {
  const { courseId, lessonId } = req.params;

  const enrollment = await Enrollment.findOne({
    student: req.user._id,
    course: courseId,
  });
  if (!enrollment) {
    throw new ApiError(400, 'You must enroll in this course first.');
  }

  const lesson = await Lesson.findOne({ _id: lessonId, course: courseId });
  if (!lesson) {
    throw new ApiError(404, 'Lesson not found in this course.');
  }

  const alreadyDone = enrollment.completedLessons.some((id) => id.toString() === lessonId);
  if (!alreadyDone) {
    enrollment.completedLessons.push(lesson._id);
  }

  const totalLessons = await Lesson.countDocuments({ course: courseId });
  enrollment.progressPercent = totalLessons > 0
    ? Math.round((enrollment.completedLessons.length / totalLessons) * 100)
    : 100;
  enrollment.status = enrollment.progressPercent >= 100 ? 'completed' : 'active';
  enrollment.lastAccessedAt = new Date();

  await enrollment.save();

  res.status(200).json({
    success: true,
    message: 'Lesson marked as completed',
    enrollment,
  });
});

module.exports = {
  getCourses,
  getCourseById,
  enrollCourse,
  getMyEnrollments,
  completeLesson,
};
