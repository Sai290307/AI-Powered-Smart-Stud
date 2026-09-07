const Document = require("../models/Document");
const QuizAttempt = require("../models/QuizAttempt");
const { buildConceptGraph } = require("../services/conceptGraphService");

exports.getDocumentById = async (req, res) => {
  try {
    const document = await Document.findById(req.params.id)
      .populate("flashcards")
      .populate("quizzes");

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found",
      });
    }

    // Fetch user's latest quiz attempt separately if user is authenticated
    let quizAttempt = null;
    if (req.user && req.user._id) {
      quizAttempt = await QuizAttempt.findOne({
        document: req.params.id,
        user: req.user._id,
      })
        .sort({ completedAt: -1 })
        .populate([
          { path: "answers.quiz", select: "question options correctAnswer" },
        ]);
    }

    const docWithAttempt = {
      ...document.toObject(),
      quizAttempt: quizAttempt || null,
    };

    res.status(200).json({
      success: true,
      data: docWithAttempt,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

exports.getDocumentFile = async (req, res) => {
  try {
    const document = await Document.findById(req.params.id).select("+fileData");

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found",
      });
    }

    if (!document.fileData) {
      return res.status(404).json({
        success: false,
        message: "File data not available for this document",
      });
    }

    const mimeType = document.fileMimeType || "application/octet-stream";
    const filename = document.filename || "document.pdf";

    res.setHeader("Content-Type", mimeType);
    res.setHeader("Content-Disposition", `inline; filename="${filename}"`);
    res.send(document.fileData);
  } catch (error) {
    console.error("Error serving document file:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

exports.getUserDocuments = async (req, res) => {
  try {
    const documents = await Document.find({ user: req.user._id })
      .populate("quizzes", "title")
      .populate("flashcards", "question")
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      data: documents,
    });
  } catch (error) {
    console.error("Error fetching user documents:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

exports.getConceptGraph = async (req, res, next) => {
  try {
    const document = await Document.findById(req.params.id);
    if (!document) {
      return res.status(404).json({ success: false, message: "Document not found" });
    }
    if (String(document.user) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: "Not authorized" });
    }

    const graph = await buildConceptGraph(req.params.id);
    res.json({ success: true, data: graph });
  } catch (error) {
    next(error);
  }
};
