const ChatHistory = require('../models/ChatHistory');
const PDFDocument = require('../models/PDFDocument');
const aiServiceClient = require('../services/aiServiceClient');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const sendMessage = asyncHandler(async (req, res) => {
  const { sessionId, message, pdfId } = req.body;

  if (!message || !message.trim()) {
    throw new ApiError(400, 'Message cannot be empty.');
  }

  let session = null;
  if (sessionId) {
    session = await ChatHistory.findOne({ _id: sessionId, student: req.user._id });
  }

  let pdfContext = '';
  let resolvedPdfId = pdfId || session?.pdfDocument || null;
  if (resolvedPdfId) {
    const pdfDoc = await PDFDocument.findOne({ _id: resolvedPdfId, uploadedBy: req.user._id });
    if (pdfDoc) {
      pdfContext = pdfDoc.extractedText.slice(0, 6000);
    }
  }

  if (!session) {
    session = await ChatHistory.create({
      student: req.user._id,
      title: message.trim().slice(0, 48) + (message.length > 48 ? '...' : ''),
      pdfDocument: resolvedPdfId,
      messages: [],
    });
  } else if (pdfId && String(session.pdfDocument) !== String(pdfId)) {
    session.pdfDocument = pdfId;
  }

  const recentHistory = session.messages.slice(-8).map((m) => ({
    role: m.role,
    content: m.content,
  }));

  session.messages.push({
    role: 'user',
    content: message.trim(),
  });

  const aiReply = await aiServiceClient.chatWithTutor({
    message: message.trim(),
    history: recentHistory,
    pdfContext,
    studentName: req.user.name,
  });

  session.messages.push({
    role: 'assistant',
    content: aiReply.reply,
    aiMode: aiReply.mode || 'demo_fallback',
  });

  await session.save();

  res.status(200).json({
    success: true,
    session,
    reply: aiReply.reply,
    aiMode: aiReply.mode || 'demo_fallback',
  });
});

const getChatSessions = asyncHandler(async (req, res) => {
  const sessions = await ChatHistory.find({ student: req.user._id })
    .populate('pdfDocument', 'title')
    .sort({ updatedAt: -1 });

  res.status(200).json({
    success: true,
    sessions,
  });
});

const getChatSessionById = asyncHandler(async (req, res) => {
  const session = await ChatHistory.findOne({
    _id: req.params.id,
    student: req.user._id,
  }).populate('pdfDocument', 'title');

  if (!session) {
    throw new ApiError(404, 'Chat session not found.');
  }

  res.status(200).json({
    success: true,
    session,
  });
});

const deleteChatSession = asyncHandler(async (req, res) => {
  const session = await ChatHistory.findOneAndDelete({
    _id: req.params.id,
    student: req.user._id,
  });

  if (!session) {
    throw new ApiError(404, 'Chat session not found.');
  }

  res.status(200).json({
    success: true,
    message: 'Chat session deleted.',
  });
});

module.exports = {
  sendMessage,
  getChatSessions,
  getChatSessionById,
  deleteChatSession,
};
