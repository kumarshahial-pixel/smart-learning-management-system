const Quiz = require('../models/Quiz');
const QuizAttempt = require('../models/QuizAttempt');
const PDFDocument = require('../models/PDFDocument');
const aiServiceClient = require('../services/aiServiceClient');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const generateQuiz = asyncHandler(async (req, res) => {
  const { pdfId, topic, difficulty = 'medium', numQuestions = 5, questionTypes = ['mcq', 'true_false', 'short_answer'], title } = req.body;

  let sourceText = '';
  let resolvedTopic = topic || 'General Study';
  let pdfDoc = null;

  if (pdfId) {
    pdfDoc = await PDFDocument.findOne({ _id: pdfId, uploadedBy: req.user._id });
    if (!pdfDoc) {
      throw new ApiError(404, 'Selected PDF document not found.');
    }
    sourceText = pdfDoc.extractedText;
    if (!topic) {
      resolvedTopic = pdfDoc.title;
    }
  }

  if (!sourceText && !topic) {
    throw new ApiError(400, 'Please select an uploaded PDF or enter a study topic.');
  }

  const aiResponse = await aiServiceClient.generateQuiz({
    text: sourceText,
    topic: resolvedTopic,
    difficulty,
    numQuestions: Number(numQuestions),
    questionTypes,
  });

  const quiz = await Quiz.create({
    title: title || `${resolvedTopic} (${difficulty.toUpperCase()} Quiz)`,
    createdBy: req.user._id,
    pdfDocument: pdfDoc ? pdfDoc._id : null,
    topic: resolvedTopic,
    difficulty,
    questionTypes,
    timeLimitMinutes: Math.max(3, Number(numQuestions) * 2),
    questions: aiResponse.questions,
    aiMode: aiResponse.mode || 'demo_fallback',
  });

  res.status(201).json({
    success: true,
    message: 'Quiz generated successfully',
    quiz,
    aiMode: quiz.aiMode,
  });
});

const getQuizzes = asyncHandler(async (req, res) => {
  const quizzes = await Quiz.find({ createdBy: req.user._id })
    .populate('pdfDocument', 'title originalName')
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    quizzes,
  });
});

const getQuizById = asyncHandler(async (req, res) => {
  const quiz = await Quiz.findById(req.params.id).populate('pdfDocument', 'title');
  if (!quiz) {
    throw new ApiError(404, 'Quiz not found.');
  }

  // Strip correctAnswer when sending quiz for attempt
  const sanitized = {
    _id: quiz._id,
    title: quiz.title,
    topic: quiz.topic,
    difficulty: quiz.difficulty,
    timeLimitMinutes: quiz.timeLimitMinutes,
    aiMode: quiz.aiMode,
    pdfDocument: quiz.pdfDocument,
    questions: quiz.questions.map((q) => ({
      _id: q._id,
      questionText: q.questionText,
      type: q.type,
      options: q.options,
      topic: q.topic,
    })),
  };

  res.status(200).json({
    success: true,
    quiz: sanitized,
  });
});

const submitQuizAttempt = asyncHandler(async (req, res) => {
  const { answers = [], timeTakenSeconds = 0 } = req.body;
  const quiz = await Quiz.findById(req.params.id);

  if (!quiz) {
    throw new ApiError(404, 'Quiz not found.');
  }

  let correctCount = 0;
  const weakTopicMap = {};
  const strongTopicMap = {};

  const evaluatedAnswers = quiz.questions.map((q) => {
    const submitted = answers.find((a) => String(a.questionId) === String(q._id));
    const userAns = (submitted?.userAnswer || '').trim();
    const correctAns = (q.correctAnswer || '').trim();

    let isCorrect = false;
    if (q.type === 'short_answer') {
      // Flexible keyword matching for short answer
      const normalizedUser = userAns.toLowerCase();
      const keywords = correctAns
        .toLowerCase()
        .split(/\s+/)
        .filter((w) => w.length > 3);
      if (normalizedUser.length > 0 && keywords.length > 0) {
        const matched = keywords.filter((kw) => normalizedUser.includes(kw));
        isCorrect = matched.length >= Math.max(1, Math.ceil(keywords.length * 0.4));
      } else {
        isCorrect = normalizedUser === correctAns.toLowerCase() && normalizedUser.length > 0;
      }
    } else {
      isCorrect = userAns.toLowerCase() === correctAns.toLowerCase();
    }

    const topicName = q.topic || quiz.topic || 'General';
    if (isCorrect) {
      correctCount += 1;
      strongTopicMap[topicName] = (strongTopicMap[topicName] || 0) + 1;
    } else {
      weakTopicMap[topicName] = (weakTopicMap[topicName] || 0) + 1;
    }

    return {
      questionId: q._id,
      questionText: q.questionText,
      type: q.type,
      userAnswer: userAns || 'Not answered',
      correctAnswer: q.correctAnswer,
      isCorrect,
      explanation: q.explanation,
      topic: topicName,
    };
  });

  const totalQuestions = quiz.questions.length;
  const percentage = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

  const attempt = await QuizAttempt.create({
    student: req.user._id,
    quiz: quiz._id,
    quizTitle: quiz.title,
    difficulty: quiz.difficulty,
    answers: evaluatedAnswers,
    score: correctCount,
    totalQuestions,
    percentage,
    timeTakenSeconds,
    weakTopics: Object.keys(weakTopicMap),
    strongTopics: Object.keys(strongTopicMap).filter((t) => !weakTopicMap[t]),
  });

  res.status(201).json({
    success: true,
    message: 'Quiz submitted and evaluated',
    attempt,
  });
});

const getQuizResults = asyncHandler(async (req, res) => {
  const attempts = await QuizAttempt.find({ student: req.user._id })
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    attempts,
  });
});

const getAttemptById = asyncHandler(async (req, res) => {
  const attempt = await QuizAttempt.findOne({
    _id: req.params.attemptId,
    student: req.user._id,
  });

  if (!attempt) {
    throw new ApiError(404, 'Quiz attempt not found.');
  }

  res.status(200).json({
    success: true,
    attempt,
  });
});

module.exports = {
  generateQuiz,
  getQuizzes,
  getQuizById,
  submitQuizAttempt,
  getQuizResults,
  getAttemptById,
};
