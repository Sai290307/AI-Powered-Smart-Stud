const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/auth");
const { ChatGroq } = require("@langchain/groq");
const ErrorResponse = require("../utils/errorResponse");

// Initialize Groq LLM for chat
let llm;

const initChatLLM = () => {
  if (!llm) {
    llm = new ChatGroq({
      apiKey: process.env.GROQ_API_KEY || process.env.Groq_API_KEY,
      model: "llama-3.3-70b-versatile",
      temperature: 0.3,
    });
  }
  return llm;
};

// @desc    Generate text response via AI chat
// @route   POST /api/ai/generate-text
// @access  Private
router.post("/generate-text", protect, async (req, res, next) => {
  try {
    const { prompt } = req.body;

    if (!prompt || prompt.trim().length === 0) {
      return next(new ErrorResponse("Prompt is required", 400));
    }

    const model = initChatLLM();

    const systemMessage = {
      role: "system",
      content: `You are NexusAI, a helpful AI learning assistant. 
You help students understand concepts by providing clear explanations, examples, and analogies.
Keep responses concise, educational, and engaging. Use markdown formatting when helpful.
If asked to generate quizzes, flashcards, or summaries, provide structured content.`,
    };

    const response = await model.invoke([
      systemMessage,
      { role: "user", content: prompt },
    ]);

    const generatedText =
      response?.content || "Sorry, I could not generate a response.";

    res.status(200).json({
      success: true,
      generatedText,
    });
  } catch (error) {
    console.error("AI generate-text error:", error);

    // Fallback response when AI fails
    res.status(200).json({
      success: true,
      generatedText: `I apologize, but I'm having trouble processing your request right now. This could be due to a temporary service interruption. Please try again in a moment.\n\n**Note:** ${error.message}`,
    });
  }
});

module.exports = router;
