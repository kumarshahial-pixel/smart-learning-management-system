const fs = require('fs');
const PDFDocument = require('../models/PDFDocument');
const aiServiceClient = require('../services/aiServiceClient');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const uploadPdf = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'Please upload a PDF file.');
  }

  const { title, subject } = req.body;
  let extraction = { text: '', page_count: 1, word_count: 0 };

  try {
    extraction = await aiServiceClient.extractPdfText(req.file.path);
  } catch (err) {
    if (fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    throw new ApiError(
      502,
      `Failed to extract text from PDF via AI Service: ${err.response?.data?.detail || err.message}`
    );
  }

  const pdfDoc = await PDFDocument.create({
    uploadedBy: req.user._id,
    title: title || req.file.originalname.replace(/\.pdf$/i, ''),
    originalName: req.file.originalname,
    fileName: req.file.filename,
    filePath: req.file.path,
    fileSize: req.file.size,
    pageCount: extraction.page_count || 1,
    extractedText: extraction.text || '',
    wordCount: extraction.word_count || 0,
    subject: subject || 'General',
    status: 'processed',
  });

  res.status(201).json({
    success: true,
    message: 'PDF uploaded and text extracted successfully',
    pdf: pdfDoc,
  });
});

const getMyPdfs = asyncHandler(async (req, res) => {
  const pdfs = await PDFDocument.find({ uploadedBy: req.user._id })
    .select('-extractedText')
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: pdfs.length,
    pdfs,
  });
});

const getPdfById = asyncHandler(async (req, res) => {
  const pdf = await PDFDocument.findOne({
    _id: req.params.id,
    uploadedBy: req.user._id,
  });

  if (!pdf) {
    throw new ApiError(404, 'PDF document not found.');
  }

  res.status(200).json({
    success: true,
    pdf,
  });
});

const deletePdf = asyncHandler(async (req, res) => {
  const pdf = await PDFDocument.findOne({
    _id: req.params.id,
    uploadedBy: req.user._id,
  });

  if (!pdf) {
    throw new ApiError(404, 'PDF document not found.');
  }

  if (pdf.filePath && fs.existsSync(pdf.filePath)) {
    fs.unlinkSync(pdf.filePath);
  }

  await pdf.deleteOne();

  res.status(200).json({
    success: true,
    message: 'PDF document deleted successfully',
  });
});

module.exports = {
  uploadPdf,
  getMyPdfs,
  getPdfById,
  deletePdf,
};
