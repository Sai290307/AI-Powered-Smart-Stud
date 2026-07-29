const mongoose = require("mongoose");

const flashcardSchema = mongoose.Schema(
  {
    document: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Document",
      required: true,
    },

    front: {
      type: String,
      required: true,
    },

    back: {
      type: String,
      required: true,
    },

    concept: {
      type: String,
    },

    explanation: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Flashcard", flashcardSchema);