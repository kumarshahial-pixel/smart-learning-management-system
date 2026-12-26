const mongoose = require('mongoose');

const lessonSchema = new mongoose.Schema(
  {
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: true,
      index: true,
    },
    moduleTitle: {
      type: String,
      default: 'Module 1: Fundamentals',
    },
    title: {
      type: String,
      required: [true, 'Lesson title is required'],
      trim: true,
    },
    content: {
      type: String,
      required: [true, 'Lesson content is required'],
    },
    summary: {
      type: String,
      default: '',
    },
    durationMinutes: {
      type: Number,
      default: 15,
    },
    order: {
      type: Number,
      default: 1,
    },
    videoUrl: {
      type: String,
      default: '',
    },
    resources: [
      {
        label: String,
        url: String,
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Lesson', lessonSchema);
