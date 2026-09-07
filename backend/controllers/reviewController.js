const Flashcard = require("../models/Flashcard");
const Document = require("../models/Document");
const { scheduleFlashcard, isDue } = require("../services/srsService");
const ErrorResponse = require("../utils/errorResponse");

// @desc    Get all due flashcards across the user's documents ("Review Today")
// @route   GET /api/content/review/today
// @access  Private
exports.getReviewToday = async (req, res, next) => {
  try {
    const documents = await Document.find({ user: req.user._id }).select(
      "_id filename",
    );
    const docIds = documents.map((d) => d._id);
    const now = new Date();

    const dueCards = await Flashcard.find({
      document: { $in: docIds },
      dueDate: { $lte: now },
    }).populate("document", "filename");

    const newCards = dueCards.filter((c) => (c.reviewCount || 0) === 0);
    const reviewCards = dueCards.filter((c) => (c.reviewCount || 0) > 0);

    res.json({
      success: true,
      data: {
        totalDue: dueCards.length,
        newCount: newCards.length,
        reviewCount: reviewCards.length,
        flashcards: dueCards,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get due flashcards for a single document
// @route   GET /api/content/documents/:id/review
// @access  Private
exports.getDocumentDueFlashcards = async (req, res, next) => {
  try {
    const document = await Document.findById(req.params.id);
    if (!document) {
      return next(new ErrorResponse("Document not found", 404));
    }
    if (String(document.user) !== String(req.user._id)) {
      return next(new ErrorResponse("Not authorized", 403));
    }

    const dueCards = await Flashcard.find({
      document: req.params.id,
      dueDate: { $lte: new Date() },
    });

    res.json({
      success: true,
      data: {
        totalDue: dueCards.length,
        flashcards: dueCards,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Submit a review rating for a flashcard (SM-2)
// @route   POST /api/content/review/:id
// @access  Private
exports.submitFlashcardReview = async (req, res, next) => {
  try {
    const { rating } = req.body;
    const ratingNum = Number(rating);

    if (isNaN(ratingNum) || ratingNum < 0 || ratingNum > 3) {
      return next(
        new ErrorResponse("Rating must be 0 (Again), 1 (Hard), 2 (Good), or 3 (Easy)", 400),
      );
    }

    const flashcard = await Flashcard.findById(req.params.id).populate(
      "document",
      "user filename",
    );

    if (!flashcard) {
      return next(new ErrorResponse("Flashcard not found", 404));
    }

    if (String(flashcard.document.user) !== String(req.user._id)) {
      return next(new ErrorResponse("Not authorized", 403));
    }

    const updated = scheduleFlashcard(flashcard, ratingNum);
    await updated.save();

    res.json({
      success: true,
      data: {
        _id: updated._id,
        front: updated.front,
        back: updated.back,
        repetitions: updated.repetitions,
        intervalDays: updated.intervalDays,
        easeFactor: updated.easeFactor,
        dueDate: updated.dueDate,
        lapses: updated.lapses,
        reviewCount: updated.reviewCount,
        document: {
          _id: updated.document._id,
          filename: updated.document.filename,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get SRS summary for a document (due/total/new cards)
// @route   GET /api/content/documents/:id/srs-stats
// @access  Private
exports.getDocumentSRSStats = async (req, res, next) => {
  try {
    const document = await Document.findById(req.params.id);
    if (!document) {
      return next(new ErrorResponse("Document not found", 404));
    }
    if (String(document.user) !== String(req.user._id)) {
      return next(new ErrorResponse("Not authorized", 403));
    }

    const [all, due, newCards, inProgress] = await Promise.all([
      Flashcard.countDocuments({ document: req.params.id }),
      Flashcard.countDocuments({
        document: req.params.id,
        dueDate: { $lte: new Date() },
      }),
      Flashcard.countDocuments({
        document: req.params.id,
        reviewCount: 0,
      }),
      Flashcard.countDocuments({
        document: req.params.id,
        reviewCount: { $gt: 0 },
      }),
    ]);

    res.json({
      success: true,
      data: {
        total: all,
        due,
        newCards,
        inProgress,
      },
    });
  } catch (error) {
    next(error);
  }
};
