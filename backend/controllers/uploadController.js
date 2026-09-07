const mongoose = require("mongoose");
const multer = require("multer");
const path = require("path");
const fs = require("fs").promises;
const { parseFile } = require("../services/parserService");
const { fetchUrlContent } = require("../services/urlParserService");
const { processDocument } = require("../services/aiService");
const Document = require("../models/Document");
const User = require("../models/User");
const ErrorResponse = require("../utils/errorResponse");

// Multer config
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = "./uploads";
    // Ensure uploads directory exists
    const fs = require("fs");
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

const fileFilter = (req, file, cb) => {
  if (
    file.mimetype === "application/pdf" ||
    file.mimetype ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
    file.mimetype === "text/plain"
  ) {
    cb(null, true);
  } else {
    cb(new ErrorResponse("Only PDF, DOCX, TXT allowed", 400), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
});

const uploadFile = async (req, res, next) => {
  try {
    console.log("Upload request received:", req.file || req.body.videoUrl || "nothing");

    const videoUrl = (req.body && req.body.videoUrl || "").trim();

    if (!req.file && !videoUrl) {
      return next(new ErrorResponse("No file uploaded", 400));
    }

    // Validate user authentication
    if (!req.user || !req.user.id) {
      return next(new ErrorResponse("User not authenticated", 401));
    }

    const userId = req.user.id;
    console.log("Processing request for user:", userId);

    let text = "";
    let filename = "";
    let fileBuffer = null;
    let mimeType = null;

    if (req.file) {
      // ── File upload path ──
      filename = req.file.originalname;
      mimeType = req.file.mimetype || "application/octet-stream";

      // Read file buffer into memory BEFORE processing (to store in DB)
      try {
        fileBuffer = await fs.readFile(req.file.path);
        console.log("File buffer read, size:", fileBuffer.length);
      } catch (readError) {
        console.warn("Could not read file buffer:", readError.message);
      }

      // Parse the file content
      try {
        text = await parseFile(req.file);
        console.log("File parsed successfully, text length:", text.length);
      } catch (parseError) {
        console.error("File parsing error:", parseError);
        throw new ErrorResponse("Failed to parse file content", 400);
      }
    } else {
      // ── Link / video URL path ──
      try {
        const content = await fetchUrlContent(videoUrl);
        text = content.text;
        filename = content.title || videoUrl;
        // PDFs fetched from a link are stored as fileData so the Reader can render them.
        fileBuffer = content.fileBuffer || null;
        mimeType = content.fileMimeType || null;
        console.log("Link fetched successfully, text length:", text.length, "hasBuffer:", !!fileBuffer);
      } catch (urlError) {
        console.error("URL fetch error:", urlError.message);
        throw new ErrorResponse(urlError.message, 400);
      }
    }

    // Process document with AI
    console.log("Starting document processing...");
    const documentId = await processDocument(
      userId,
      filename,
      text,
    );
    console.log("Document processed successfully, ID:", documentId);

    // Store the file in the database (only for uploaded files)
    if (fileBuffer) {
      try {
        await Document.findByIdAndUpdate(documentId, {
          fileData: fileBuffer,
          fileMimeType: mimeType,
        });
        console.log("File stored in database");
      } catch (dbError) {
        console.warn("Failed to store file in DB:", dbError.message);
      }
    }

    // Clean up temp file from disk
    if (req.file && req.file.path) {
      try {
        const filePath = req.file.path;
        if (filePath) {
          await fs.unlink(filePath);
          console.log("Temp file cleaned up");
        }
      } catch (cleanupError) {
        console.warn("File cleanup warning:", cleanupError);
      }
    }

    // Fetch the completed document
    const document = await Document.findById(documentId)
      .populate("quizzes flashcards")
      .lean();

    // Award XP for document upload
    const {
      XP_VALUES,
      getLevel,
      getXPProgressInLevel,
      ACHIEVEMENTS,
    } = require("../config/gamification");
    const user = await User.findById(userId);
    let xpEarned = 0;
    let leveledUp = false;
    let newlyUnlocked = [];

    if (user) {
      user.xp += XP_VALUES.DOCUMENT_UPLOAD;
      user.stats.documentsUploaded += 1;
      xpEarned = XP_VALUES.DOCUMENT_UPLOAD;

      // Check achievements
      for (const achievement of ACHIEVEMENTS) {
        const alreadyHas = user.achievements.find(
          (a) => a.id === achievement.id,
        );
        if (
          !alreadyHas &&
          achievement.check(user.stats, user.streak, user.level)
        ) {
          user.achievements.push({
            id: achievement.id,
            unlockedAt: new Date(),
          });
          user.xp += achievement.xpReward;
          xpEarned += achievement.xpReward;
          newlyUnlocked.push(achievement);
        }
      }

      const newLevel = getLevel(user.xp);
      leveledUp = newLevel > user.level;
      user.level = newLevel;
      await user.save();
    }

    res.status(201).json({
      success: true,
      message: "File processed successfully",
      data: document,
      gamification: {
        xpEarned,
        totalXP: user?.xp || 0,
        level: user?.level || 1,
        leveledUp,
        xpProgress: user
          ? getXPProgressInLevel(user.xp)
          : { currentXP: 0, requiredXP: 100, progress: 0 },
        newlyUnlockedAchievements: newlyUnlocked,
      },
    });
  } catch (error) {
    console.error("Upload file error:", error);

    // Clean temp file on error
    if (req.file && req.file.path) {
      try {
        await fs.unlink(req.file.path);
        console.log("Temp file cleaned up after error");
      } catch (cleanupError) {
        console.warn("File cleanup error:", cleanupError);
      }
    }

    // Provide more specific error messages
    if (error instanceof ErrorResponse) {
      next(error);
    } else {
      next(new ErrorResponse("Processing failed: " + error.message, 500));
    }
  }
};

module.exports = { upload, uploadFile };
