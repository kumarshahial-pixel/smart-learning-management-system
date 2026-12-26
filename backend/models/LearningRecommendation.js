const mongoose = require('mongoose');

const learningRecommendationSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    weakTopics: [
      {
        topic: String,
        averageScore: Number,
        attempts: Number,
      },
    ],
    recommendedCourses: [
      {
        course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' },
        reason: String,
        priority: { type: String, enum: ['high', 'medium', 'low'], default: 'medium' },
      },
    ],
    studySuggestions: [
      {
        title: String,
        description: String,
        actionType: String,
      },
    ],
    improvementSummary: {
      type: String,
      default: '',
    },
    aiMode: {
      type: String,
      default: 'rule_based',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('LearningRecommendation', learningRecommendationSchema);
