const mongoose = require('mongoose');

const performancePredictionSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    predictedScore: {
      type: Number,
      required: true,
    },
    confidence: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'low',
    },
    riskLevel: {
      type: String,
      enum: ['low', 'moderate', 'high'],
      default: 'low',
    },
    needsSupport: {
      type: Boolean,
      default: false,
    },
    modelUsed: {
      type: String,
      default: 'RandomForestRegressor',
    },
    dataSufficiency: {
      hasSufficientHistory: Boolean,
      quizCount: Number,
      enrollmentCount: Number,
      limitationNote: String,
    },
    featuresUsed: {
      avgQuizScore: Number,
      courseCompletionRate: Number,
      quizCount: Number,
      recentTrend: Number,
    },
    recommendations: [{ type: String }],
  },
  { timestamps: true }
);

module.exports = mongoose.model('PerformancePrediction', performancePredictionSchema);
