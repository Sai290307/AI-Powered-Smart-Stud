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

module.exports = { triggerAI };

