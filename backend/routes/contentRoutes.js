const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/auth");
const {
  getDocumentById,
  getDocumentFile,
  getUserDocuments,
} = require("../controllers/contentController");
const {
  saveQuizAttempt,
  getQuizAttempt,
} = require("../controllers/quizController");

// AI Content Generation Routes
const {
  generateSummary,
  generateQuiz,
  generateConcepts,
  generateFlashcards,
} = require("../services/aiGeneratorService");

router.get("/documents", protect, getUserDocuments);
router.get("/documents/:id", protect, getDocumentById);
router.get("/documents/:id/file", protect, getDocumentFile);
router.post("/documents/:docId/quiz-attempt", protect, saveQuizAttempt);
router.get("/documents/:docId/quiz-attempt", protect, getQuizAttempt);

// Generate AI content for a document
router.post(
  "/generate-content/:documentId",
  protect,
  async (req, res, next) => {
    try {
      const { contentType } = req.body;
      const { documentId } = req.params;

      if (
        !["summary", "quiz", "concepts", "flashcards"].includes(contentType)
      ) {
        return res.status(400).json({
          error: "Invalid content type",
          validTypes: ["summary", "quiz", "concepts", "flashcards"],
        });
      }

      let result;
      switch (contentType) {
        case "summary":
          result = await generateSummary(documentId);
          break;
        case "quiz":
          result = await generateQuiz(documentId, req.body.count || 3);
          break;
        case "concepts":
          result = await generateConcepts(documentId);
          break;
        case "flashcards":
          result = await generateFlashcards(documentId);
          break;
      }

      res.json({
        success: true,
        data: result,
        message: `${contentType} generated successfully`,
      });
    } catch (error) {
      next(error);
    }
  },
);

// Regenerate content for a document
router.post("/regenerate/:documentId", protect, async (req, res, next) => {
  try {
    const { contentType } = req.body;
    const { documentId } = req.params;

    if (!["summary", "quiz", "concepts", "flashcards"].includes(contentType)) {
      return res.status(400).json({
        error: "Invalid content type",
        validTypes: ["summary", "quiz", "concepts", "flashcards"],
      });
    }

    // Clear existing content
    switch (contentType) {
      case "summary":
        await require("../models/Document").findByIdAndUpdate(documentId, {
          generatedSummary: null,
          $unset: { generatedSummary: 1 },
        });
        await require("../models/Quiz").deleteMany({ document: documentId });
        break;

      case "quiz":
        await require("../models/Quiz").deleteMany({ document: documentId });
        break;

      case "concepts":
        await require("../models/ConceptCard").deleteMany({
          document: documentId,
        });
        break;

      case "flashcards":
        await require("../models/Flashcard").deleteMany({
          document: documentId,
        });
        break;
    }

    // Regenerate
    let result;
    switch (contentType) {
      case "summary":
        result = await generateSummary(documentId);
        break;
      case "quiz":
        result = await generateQuiz(documentId, req.body.count || 3);
        break;
      case "concepts":
        result = await generateConcepts(documentId);
        break;
      case "flashcards":
        result = await generateFlashcards(documentId);
        break;
    }

    res.json({
      success: true,
      data: result,
      message: `${contentType} regenerated successfully`,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
