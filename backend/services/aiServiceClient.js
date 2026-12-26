const fs = require('fs');
const path = require('path');
const env = require('../config/env');

const postJson = async (endpoint, payload) => {
  const response = await fetch(`${env.aiServiceUrl}${endpoint}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`AI Service HTTP ${response.status}: ${errText}`);
  }
  return response.json();
};

const extractPdfText = async (filePath) => {
  const fileBuffer = fs.readFileSync(filePath);
  const form = new FormData();
  const blob = new Blob([fileBuffer], { type: 'application/pdf' });
  form.append('file', blob, path.basename(filePath));

  const response = await fetch(`${env.aiServiceUrl}/api/ai/extract-pdf`, {
    method: 'POST',
    body: form,
  });
  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`AI Service HTTP ${response.status}: ${errText}`);
  }
  return response.json();
};

const generateQuiz = async ({ text, topic, difficulty, numQuestions, questionTypes }) => {
  return postJson('/api/ai/generate-quiz', {
    text,
    topic,
    difficulty,
    num_questions: numQuestions,
    question_types: questionTypes,
  });
};

const chatWithTutor = async ({ message, history, pdfContext, studentName }) => {
  return postJson('/api/ai/chat', {
    message,
    history,
    pdf_context: pdfContext,
    student_name: studentName,
  });
};

const generateRecommendations = async ({ quizAttempts, enrollments, availableCourses }) => {
  return postJson('/api/ai/recommendations', {
    quiz_attempts: quizAttempts,
    enrollments,
    available_courses: availableCourses,
  });
};

const predictPerformance = async ({ avgQuizScore, courseCompletionRate, quizCount, recentTrend, studyHoursProxy }) => {
  return postJson('/api/ai/predict-performance', {
    avg_quiz_score: avgQuizScore,
    course_completion_rate: courseCompletionRate,
    quiz_count: quizCount,
    recent_trend: recentTrend,
    study_hours_proxy: studyHoursProxy,
  });
};

const checkAiHealth = async () => {
  try {
    const response = await fetch(`${env.aiServiceUrl}/health`);
    if (!response.ok) return { status: 'unreachable' };
    return response.json();
  } catch (err) {
    return { status: 'unreachable', error: err.message };
  }
};

module.exports = {
  extractPdfText,
  generateQuiz,
  chatWithTutor,
  generateRecommendations,
  predictPerformance,
  checkAiHealth,
};
