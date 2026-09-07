const { ChatGroq } = require("@langchain/groq");
const { PromptTemplate } = require("@langchain/core/prompts");
const { StringOutputParser } = require("@langchain/core/output_parsers");

const Document = require("../models/Document");
const Quiz = require("../models/Quiz");
const Flashcard = require("../models/Flashcard");

const {
  SUMMARY_PROMPT,
  QUIZ_PROMPT,
  FLASHCARD_PROMPT,
} = require("../utils/prompts");
const { GROQ_MODEL } = require("../config/ai");

let llm;

/* ---------------- LLM ---------------- */
const initLLM = () => {
  if (!llm) {
    llm = new ChatGroq({
      apiKey: process.env.GROQ_API_KEY,
      model: GROQ_MODEL,
      temperature: 0.1,
    });
  }
  return llm;
};

/* ---------------- CHAINS ---------------- */
const createSummaryChain = () =>
  PromptTemplate.fromTemplate(SUMMARY_PROMPT)
    .pipe(initLLM())
    .pipe(new StringOutputParser());

const createQuizChain = () =>
  PromptTemplate.fromTemplate(QUIZ_PROMPT)
    .pipe(initLLM())
    .pipe(new StringOutputParser());

const createFlashcardChain = () =>
  PromptTemplate.fromTemplate(FLASHCARD_PROMPT)
    .pipe(initLLM())
    .pipe(new StringOutputParser());

/* ---------------- HELPERS ---------------- */
const convertAnswerToIndex = (answer) => {
  if (!answer) return 0;
const map = { A: 0, B: 1, C: 2, D: 3 };
  const key = answer.toString().trim().toUpperCase();
  return Number(map[key] ?? 0);
};

const parseJSONResponse = (response) => {
  try {
    if (!response) return [];
    let cleaned = response.trim();
    cleaned = cleaned.replace(/```json|```/g, "");
    const match = cleaned.match(/\[[\s\S]*\]/);
    if (!match) return [];
    return JSON.parse(match[0]);
  } catch (error) {
    console.warn("JSON parse warning:", error.message);
    console.log("Raw response:", response);
    return [];
  }
};

/* ---------------- MAIN PROCESS ---------------- */
const processDocument = async (userId, filename, text) => {
  if (!userId || !filename || !text) {
    throw new Error("Missing parameters");
  }

  const document = new Document({
    user: userId,
    filename,
    originalText: text.substring(0, 10000),
    status: "processing",
  });

  await document.save();

  try {
    /* -------- SUMMARY -------- */
    try {
      console.log("Generating summary...");
      const summaryChain = createSummaryChain();
      const summary = await summaryChain.invoke({
        text: text.substring(0, 5000),
      });
      document.summary = summary || "Summary generation failed";
      console.log("Summary generated");
    } catch (error) {
      console.error("Summary error:", error);
      document.summary = "Summary generation failed";
    }

    /* -------- QUIZZES -------- */
    try {
      const quizChain = createQuizChain();
      const quizResponse = await quizChain.invoke({
        text: text.substring(0, 3000),
      });
      const quizzesData = parseJSONResponse(quizResponse);

      const quizzes = [];

      for (const q of quizzesData.slice(0, 5)) {
        try {
          const options =
            Array.isArray(q.options) && q.options.length === 4
              ? q.options
              : ["Option A", "Option B", "Option C", "Option D"];

const correctIndex = Number(convertAnswerToIndex(
            q.correctAnswer || q.answer || "A"
          ) || 0);

          const quiz = new Quiz({
            document: document._id,
            question: q.question || "Question missing",
            options,
            correctAnswer: correctIndex,
          });

          await quiz.save();
          quizzes.push(quiz._id);
        } catch (err) {
          console.error("Quiz save error:", err);
        }
      }

      document.quizzes = quizzes;
      console.log("Quizzes saved:", quizzes.length);
    } catch (error) {
      console.error("Quiz generation error:", error);
      document.quizzes = [];
    }

    /* -------- FLASHCARDS -------- */
    try {
      console.log("Generating flashcards...");
      const flashcardChain = createFlashcardChain();
      const flashcardResponse = await flashcardChain.invoke({
        text: text.substring(0, 3000),
      });
      const flashcardsData = parseJSONResponse(flashcardResponse);

      const flashcards = [];

      for (const f of flashcardsData.slice(0, 10)) {
        try {
          const flashcard = new Flashcard({
            document: document._id,
            front: f.front || "Front",
            back: f.back || "Back",
            concept: f.concept || f.front || "Concept",
            explanation: f.explanation || f.back || "Explanation",
          });

          await flashcard.save();
          flashcards.push(flashcard._id);
        } catch (err) {
          console.error("Flashcard save error:", err);
        }
      }

      document.flashcards = flashcards;
      console.log("Flashcards saved:", flashcards.length);
    } catch (error) {
      console.error("Flashcard generation error:", error);
      document.flashcards = [];
    }

    /* -------- FINALIZE -------- */
    document.status = "completed";
    await document.save();
    console.log("Document processing completed");

    return document._id;
  } catch (error) {
    console.error("Processing error:", error);
    document.status = "error";
    document.errorMessage = error.message;
    await document.save();
    throw error;
  }
};

module.exports = {
  processDocument,
  initLLM,
};