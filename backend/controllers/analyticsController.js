const Enrollment = require('../models/Enrollment');
const QuizAttempt = require('../models/QuizAttempt');
const PDFDocument = require('../models/PDFDocument');
const ChatHistory = require('../models/ChatHistory');
const Course = require('../models/Course');
const PerformancePrediction = require('../models/PerformancePrediction');
const aiServiceClient = require('../services/aiServiceClient');
const asyncHandler = require('../utils/asyncHandler');

const getStudentDashboard = asyncHandler(async (req, res) => {
  const studentId = req.user._id;

  const [enrollments, attempts, pdfCount, chatCount, allCourses] = await Promise.all([
    Enrollment.find({ student: studentId }).populate('course').sort({ lastAccessedAt: -1 }),
    QuizAttempt.find({ student: studentId }).sort({ createdAt: -1 }),
    PDFDocument.countDocuments({ uploadedBy: studentId }),
    ChatHistory.countDocuments({ student: studentId }),
    Course.find({ isPublished: true }).limit(6),
  ]);

  const validEnrollments = enrollments.filter((e) => e.course !== null);
  const completedLessonsCount = validEnrollments.reduce(
    (sum, e) => sum + (e.completedLessons?.length || 0),
    0
  );
  const avgProgress = validEnrollments.length > 0
    ? Math.round(validEnrollments.reduce((sum, e) => sum + e.progressPercent, 0) / validEnrollments.length)
    : 0;

  const quizAverage = attempts.length > 0
    ? Math.round(attempts.reduce((sum, a) => sum + a.percentage, 0) / attempts.length)
    : 0;

  const enrolledIds = new Set(validEnrollments.map((e) => String(e.course._id)));
  const recommendedCourses = allCourses.filter((c) => !enrolledIds.has(String(c._id))).slice(0, 3);

  const recentActivities = [
    ...attempts.slice(0, 4).map((a) => ({
      type: 'quiz',
      title: `Completed "${a.quizTitle}" (${a.percentage}%)`,
      date: a.createdAt,
    })),
    ...validEnrollments.slice(0, 3).map((e) => ({
      type: 'course',
      title: `Studied "${e.course.title}" (${e.progressPercent}% complete)`,
      date: e.lastAccessedAt,
    })),
  ]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 6);

  const scoreTrend = [...attempts]
    .reverse()
    .slice(-8)
    .map((a, idx) => ({
      name: `Quiz ${idx + 1}`,
      title: a.quizTitle,
      score: a.percentage,
    }));

  res.status(200).json({
    success: true,
    stats: {
      enrolledCourses: validEnrollments.length,
      completedLessons: completedLessonsCount,
      quizAverage,
      learningProgress: avgProgress,
      totalQuizzes: attempts.length,
      uploadedPdfs: pdfCount,
      chatSessions: chatCount,
    },
    enrollments: validEnrollments,
    recommendedCourses,
    recentActivities,
    scoreTrend,
    upcomingAssessments: [
      { title: 'AI & ML Mastery Check', due: 'Recommended this week', difficulty: 'Medium' },
      { title: 'Full-Stack Architecture Review', due: 'Self-paced', difficulty: 'Intermediate' },
    ],
  });
});

const getPerformanceAnalytics = asyncHandler(async (req, res) => {
  const studentId = req.user._id;
  const [attempts, enrollments, pdfCount] = await Promise.all([
    QuizAttempt.find({ student: studentId }).sort({ createdAt: 1 }),
    Enrollment.find({ student: studentId }).populate('course', 'title category'),
    PDFDocument.countDocuments({ uploadedBy: studentId }),
  ]);

  const quizCount = attempts.length;
  const avgQuizScore = quizCount > 0
    ? Number((attempts.reduce((s, a) => s + a.percentage, 0) / quizCount).toFixed(1))
    : 0;

  const courseCompletionRate = enrollments.length > 0
    ? Number((enrollments.reduce((s, e) => s + e.progressPercent, 0) / enrollments.length).toFixed(1))
    : 0;

  let recentTrend = 0;
  if (quizCount >= 2) {
    recentTrend = Number((attempts[quizCount - 1].percentage - attempts[0].percentage).toFixed(1));
  }

  const completedLessons = enrollments.reduce((s, e) => s + (e.completedLessons?.length || 0), 0);
  const studyHoursProxy = Number((completedLessons * 0.5 + quizCount * 0.3 + pdfCount * 0.4).toFixed(1));

  const mlPrediction = await aiServiceClient.predictPerformance({
    avgQuizScore,
    courseCompletionRate,
    quizCount,
    recentTrend,
    studyHoursProxy,
  });

  const savedPrediction = await PerformancePrediction.create({
    student: studentId,
    predictedScore: mlPrediction.predicted_score,
    confidence: mlPrediction.confidence,
    riskLevel: mlPrediction.risk_level,
    needsSupport: mlPrediction.needs_support,
    modelUsed: mlPrediction.model_used,
    dataSufficiency: {
      hasSufficientHistory: mlPrediction.has_sufficient_history,
      quizCount,
      enrollmentCount: enrollments.length,
      limitationNote: mlPrediction.limitation_note,
    },
    featuresUsed: {
      avgQuizScore,
      courseCompletionRate,
      quizCount,
      recentTrend,
    },
    recommendations: mlPrediction.recommendations,
  });

  // Topic breakdown from actual attempts
  const topicStats = {};
  for (const attempt of attempts) {
    for (const ans of attempt.answers || []) {
      const t = ans.topic || 'General';
      if (!topicStats[t]) topicStats[t] = { topic: t, correct: 0, total: 0 };
      topicStats[t].total += 1;
      if (ans.isCorrect) topicStats[t].correct += 1;
    }
  }
  const topicBreakdown = Object.values(topicStats).map((t) => ({
    topic: t.topic,
    accuracy: Math.round((t.correct / t.total) * 100),
    questions: t.total,
  }));

  res.status(200).json({
    success: true,
    metrics: {
      avgQuizScore,
      courseCompletionRate,
      quizCount,
      recentTrend,
      studyHoursProxy,
      completedLessons,
    },
    prediction: savedPrediction,
    quizHistory: attempts.map((a) => ({
      id: a._id,
      title: a.quizTitle,
      score: a.percentage,
      date: a.createdAt,
    })),
    topicBreakdown,
    courseProgress: enrollments
      .filter((e) => e.course)
      .map((e) => ({
        name: e.course.title.slice(0, 22),
        progress: e.progressPercent,
      })),
  });
});

module.exports = {
  getStudentDashboard,
  getPerformanceAnalytics,
};
