const mongoose = require("mongoose");

const documentSchema = mongoose.Schema(
  {
    filename: String,
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    status: {
      type: String,
      enum: ["uploaded", "processing", "completed", "failed"],
      default: "uploaded",
    },
    summary: String,
    originalText: String,
    extractedText: String,
    processingStatus: {
      type: String,
      enum: [
        "idle",
        "extracting",
        "cleaning",
        "generating",
        "completed",
        "failed",
      ],
      default: "idle",
    },
    errorMessage: String,
    fileData: {
      type: Buffer,
      select: false, // not returned by default for performance
    },
    fileMimeType: String,

    flashcards: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Flashcard",
      },
    ],

    quizzes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Quiz",
      },
    ],

    conceptCards: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "ConceptCard",
      },
    ],

    quizAttempts: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "QuizAttempt",
      },
    ],

    generatedSummary: String,
    generatedQuiz: [mongoose.Schema.Types.Mixed],
    generatedConceptCards: [mongoose.Schema.Types.Mixed],
    generatedFlashcards: [mongoose.Schema.Types.Mixed],
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("Document", documentSchema);
