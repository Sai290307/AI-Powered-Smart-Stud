const { ChatGroq } = require("@langchain/groq");
const { PromptTemplate } = require("@langchain/core/prompts");
const { StringOutputParser } = require("@langchain/core/output_parsers");
const Document = require("../models/Document");
const { GROQ_MODEL } = require("../config/ai");

let llm;

const initLLM = () => {
  if (!llm) {
    llm = new ChatGroq({
      apiKey: process.env.GROQ_API_KEY || process.env.Groq_API_KEY,
      model: GROQ_MODEL,
      temperature: 0.3,
    });
  }
  return llm;
};

const ADAPTIVE_QUIZ_PROMPT = `
You are an adaptive quiz tutor. Generate ONE multiple-choice question based on the source material.

Source material:
{context}

Current difficulty: {difficulty} (one of: easy, medium, hard)

Question history so far (to avoid repeats and to calibrate difficulty):
{history}

Return ONLY a valid JSON object with this exact shape:
{{
  "question": "the question text",
  "options": ["A", "B", "C", "D"],
  "correctAnswer": 0-3 (index of correct option),
  "explanation": "1-2 sentences explaining the correct answer",
  "difficulty": "easy|medium|hard"
}}

Rules:
- easy: recall facts and vocabulary directly from the text.
- medium: requires applying or connecting ideas.
- hard: requires synthesis, comparison, or inference not explicitly stated.
- Exactly 4 options. Exactly one correct answer. No duplicate options.
- Do not reuse questions already in the history.
`;

const parseJSON = (response) => {
  try {
    let cleaned = response.trim().replace(/```json|```/g, "");
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (!match) return null;
    return JSON.parse(match[0]);
  } catch (error) {
    console.error("Adaptive quiz JSON parse error:", error.message);
    return null;
  }
};

// @desc    Generate the next adaptive quiz question
async function generateNextQuestion(userId, documentId, history, difficulty) {
  if (!userId || !documentId) {
    const err = new Error("Missing parameters");
    err.statusCode = 400;
    throw err;
  }

  const document = await Document.findById(documentId).select(
    "user originalText summary",
  );
  if (!document || String(document.user) !== String(userId)) {
    const err = new Error("Document not found");
    err.statusCode = 404;
    throw err;
  }

  const context = (document.originalText || document.summary || "").slice(
    0,
    6000,
  );
  if (!context) {
    const err = new Error("Document has no content for quiz generation");
    err.statusCode = 400;
    throw err;
  }

  const safeHistory = (history || [])
    .slice(-10)
    .map(
      (h, i) =>
        `${i + 1}. ${h.question || ""} | user answer: ${h.userAnswer || ""} | correct: ${h.correct ? "yes" : "no"}`,
    )
    .join("\n");

  const chain = PromptTemplate.fromTemplate(ADAPTIVE_QUIZ_PROMPT)
    .pipe(initLLM())
    .pipe(new StringOutputParser());

  const raw = await chain.invoke({
    context,
    difficulty: difficulty || "easy",
    history: safeHistory || "None yet",
  });

  const parsed = parseJSON(raw);

  if (
    !parsed ||
    !parsed.question ||
    !Array.isArray(parsed.options) ||
    parsed.options.length !== 4
  ) {
    const err = new Error("AI returned an invalid question, please try again");
    err.statusCode = 502;
    throw err;
  }

  const correctAnswer = Number(parsed.correctAnswer);
  parsed.correctAnswer = isNaN(correctAnswer) ? 0 : Math.min(Math.max(correctAnswer, 0), 3);
  parsed.difficulty = ["easy", "medium", "hard"].includes(parsed.difficulty)
    ? parsed.difficulty
    : difficulty || "easy";

  return parsed;
}

module.exports = { generateNextQuestion, initLLM };
