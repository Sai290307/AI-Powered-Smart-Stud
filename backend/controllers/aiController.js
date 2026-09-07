// Optional separate AI trigger - upload handles it
const { processDocument } = require('../services/aiService');
const Document = require('../models/Document');
const mongoose = require('mongoose');
const ErrorResponse = require('../utils/errorResponse');

const triggerAI = async (req, res, next) => {
  try {
    const { documentId, text } = req.body;
    const userId = req.user?.id || new mongoose.Types.ObjectId();

    if (!documentId || !mongoose.Types.ObjectId.isValid(documentId)) {
      return next(new ErrorResponse('Valid documentId required', 400));
    }

    const document = await Document.findById(documentId);
    if (!document || String(document.user) !== String(userId)) {
      return next(new ErrorResponse('Document not found', 404));
    }

    await processDocument(userId, document.filename, text);

    const updatedDoc = await Document.findById(documentId).populate('quizzes flashcards');
    res.json({ success: true, data: updatedDoc });
  } catch (error) {
    next(error);
  }
};

const { gradeExplanation } = require('../services/feynmanService');
const { generateNextQuestion } = require('../services/adaptiveQuizService');

// @desc    Feynman Technique teaching - grade user explanation
// @route   POST /api/ai/feynman
// @access  Private
const feynmanTeaching = async (req, res, next) => {
  try {
    const { documentId, explanation } = req.body;
    const userId = req.user?._id;

    if (!documentId || !explanation || !explanation.trim()) {
      return next(new ErrorResponse('documentId and explanation are required', 400));
    }

    const result = await gradeExplanation(userId, documentId, explanation.trim());
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

// @desc    Adaptive conversational quiz - next question
// @route   POST /api/ai/adaptive-quiz
// @access  Private
const adaptiveQuiz = async (req, res, next) => {
  try {
    const { documentId, history, difficulty } = req.body;
    const userId = req.user?._id;

    if (!documentId) {
      return next(new ErrorResponse('documentId is required', 400));
    }

    const result = await generateNextQuestion(userId, documentId, history, difficulty);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

module.exports = { triggerAI, feynmanTeaching, adaptiveQuiz };

