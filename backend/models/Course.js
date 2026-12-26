const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Course title is required'],
      trim: true,
      maxlength: 140,
    },
    description: {
      type: String,
      required: [true, 'Course description is required'],
    },
    category: {
      type: String,
      required: true,
      enum: [
        'Artificial Intelligence',
        'Web Development',
        'Data Science',
        'Computer Science',
        'Mathematics',
        'Cloud & DevOps',
        'Cybersecurity',
      ],
    },
    level: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Beginner',
    },
    instructor: {
      type: String,
      default: 'Shahil Kumar',
    },
    thumbnail: {
      type: String,
      default: '',
    },
    durationHours: {
      type: Number,
      default: 6,
    },
    tags: [{ type: String, trim: true }],
    modules: [
      {
        title: { type: String, required: true },
        order: { type: Number, default: 1 },
      },
    ],
    totalLessons: {
      type: Number,
      default: 0,
    },
    enrolledCount: {
      type: Number,
      default: 0,
    },
    rating: {
      type: Number,
      default: 4.8,
      min: 0,
      max: 5,
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Course', courseSchema);
