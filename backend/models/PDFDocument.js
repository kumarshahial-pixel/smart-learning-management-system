const mongoose = require('mongoose');

const pdfDocumentSchema = new mongoose.Schema(
  {
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    originalName: {
      type: String,
      required: true,
    },
    fileName: {
      type: String,
      required: true,
    },
    filePath: {
      type: String,
      required: true,
    },
    fileSize: {
      type: Number,
      required: true,
    },
    pageCount: {
      type: Number,
      default: 1,
    },
    extractedText: {
      type: String,
      default: '',
    },
    subject: {
      type: String,
      default: 'General',
    },
    wordCount: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ['processed', 'failed'],
      default: 'processed',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('PDFDocument', pdfDocumentSchema);
