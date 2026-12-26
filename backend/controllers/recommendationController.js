const QuizAttempt = require('../models/QuizAttempt');
const Enrollment = require('../models/Enrollment');
const Course = require('../models/Course');
const LearningRecommendation = require('../models/LearningRecommendation');
const aiServiceClient = require('../services/aiServiceClient');
const asyncHandler = require('../utils/asyncHandler');

const computeAndSaveRecommendations = async (studentId) => {
  const attempts = await QuizAttempt.find({ student: studentId }).sort({ createdAt: -1 }).limit(15);
  const enrollments = await Enrollment.find({ student: studentId }).populate('course', 'title category');
  const courses = await Course.find({ isPublished: true }).select('title category level tags description');

  const enrolledIds = new Set(enrollments.map((e) => String(e.course?._id)));

  const aiRecs = await aiServiceClient.generateRecommendations({
    quizAttempts: attempts.map((a) => ({
      quizTitle: a.quizTitle,
      percentage: a.percentage,
      weakTopics: a.weakTopics,
      strongTopics: a.strongTopics,
    })),
    enrollments: enrollments.map((e) => ({
      courseTitle: e.course?.title || 'Course',
      category: e.course?.category || 'General',
      progressPercent: e.progressPercent,
    })),
    availableCourses: courses.map((c) => ({
      id: String(c._id),
      title: c.title,
      category: c.category,
      level: c.level,
      tags: c.tags,
      isEnrolled: enrolledIds.has(String(c._id)),
    })),
  });

  const recDoc = await LearningRecommendation.create({
    student: studentId,
    weakTopics: aiRecs.weak_topics || [],
    recommendedCourses: (aiRecs.recommended_courses || []).map((rc) => ({
      course: rc.course_id,
      reason: rc.reason,
      priority: rc.priority || 'medium',
    })),
    studySuggestions: aiRecs.study_suggestions || [],
    improvementSummary: aiRecs.improvement_summary || '',
    aiMode: aiRecs.mode || 'rule_based',
  });

  return LearningRecommendation.findById(recDoc._id).populate('recommendedCourses.course');
};

const getRecommendations = asyncHandler(async (req, res) => {
  const recommendation = await computeAndSaveRecommendations(req.user._id);
  const attempts = await QuizAttempt.find({ student: req.user._id })
    .select('quizTitle percentage createdAt')
    .sort({ createdAt: 1 });

  res.status(200).json({
    success: true,
    recommendation,
    progressTimeline: attempts.map((a) => ({
      label: a.quizTitle?.slice(0, 18) || 'Quiz',
      score: a.percentage,
      date: a.createdAt,
    })),
  });
});

module.exports = {
  getRecommendations,
};
