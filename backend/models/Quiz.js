const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  questionText: {
    type: String,
    required: true,
  },
  type: {
    type: String,
    enum: ['mcq', 'true_false', 'short_answer'],
    required: true,
  },
  options: [{ type: String }],
  correctAnswer: {
    type: String,
    required: true,
  },
  explanation: {
    type: String,
    default: '',
  },
  topic: {
    type: String,
    default: 'General',
  },
});

const quizSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    pdfDocument: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'PDFDocument',
      default: null,
    },
    topic: {
      type: String,
      default: 'General Study',
    },
    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard'],
      default: 'medium',
    },
    questionTypes: [
      {
        type: String,
        enum: ['mcq', 'true_false', 'short_answer'],
      },
    ],
    timeLimitMinutes: {
      type: Number,
      default: 10,
    },
    questions: [questionSchema],
    aiMode: {
      type: String,
      default: 'demo_fallback',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Quiz', quizSchema);
