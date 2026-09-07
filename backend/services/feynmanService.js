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

const FEYNMAN_PROMPT = `
You are a Socratic tutor using the Feynman Technique. A student is trying to "teach" you a concept to prove their understanding.

The source material (from their study document) is:

{context}

The student's explanation is:

{explanation}

Evaluate the student's explanation as if they are teaching it back to you.

Return ONLY a valid JSON object with this exact shape:
{{
  "score": 0-100,
  "verdict": "one of: Excellent, Good, Needs Work, Off Track",
  "feedback": "2-4 sentences of encouraging, constructive feedback",
  "gaps": ["list of concepts the student missed or got wrong (max 4)"],
  "accuracy": "short assessment of factual correctness",
  "followUpQuestion": "ONE probing question that would help the student go deeper (max 30 words)",
  "nextConcepts": ["2-4 related concepts to study next"]
}}

Rules:
- Be encouraging but honest. Never praise wrong information.
- Base everything strictly on the provided source material.
- The followUpQuestion should target the most important gap.
`;

const parseJSON = (response) => {
  try {
    let cleaned = response.trim().replace(/```json|```/g, "");
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (!match) return null;
    return JSON.parse(match[0]);
  } catch (error) {
    console.error("Feynman JSON parse error:", error.message);
    console.log("Raw:", response);
    return null;
  }
};

// @desc    Grade a user's explanation using the Feynman technique
async function gradeExplanation(userId, documentId, explanation) {
  if (!userId || !documentId || !explanation) {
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

  const context = (document.summary || document.originalText || "").slice(
    0,
    6000,
  );
  if (!context) {
    const err = new Error("Document has no content to evaluate against");
    err.statusCode = 400;
    throw err;
  }

  const chain = PromptTemplate.fromTemplate(FEYNMAN_PROMPT)
    .pipe(initLLM())
    .pipe(new StringOutputParser());

  const raw = await chain.invoke({
    context,
    explanation: explanation.slice(0, 4000),
  });

  const parsed = parseJSON(raw);

  if (!parsed || typeof parsed.score !== "number") {
    return {
      score: null,
      verdict: "Unable to grade",
      feedback:
        "I couldn't analyze that response right now. Please try again or rephrase your explanation.",
      gaps: [],
      accuracy: "Not analyzed",
      followUpQuestion:
        "Can you walk me through the main idea one more time, step by step?",
      nextConcepts: [],
    };
  }

  return parsed;
}

module.exports = { gradeExplanation, initLLM };
