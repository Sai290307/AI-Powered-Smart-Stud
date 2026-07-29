const { ChatGroq } = require("@langchain/groq");
const { PromptTemplate } = require("@langchain/core/prompts");
const { StringOutputParser } = require("@langchain/core/output_parsers");
const mongoose = require("mongoose");
require("dotenv").config();

// Import models
const Document = require("../models/Document");
const Flashcard = require("../models/Flashcard");
const Quiz = require("../models/Quiz");
const ConceptCard = require("../models/ConceptCard");

// Initialize LLM client
const groq = new ChatGroq({
  apiKey: process.env.GROQ_API_KEY || process.env.Groq_API_KEY,
  model: "llama-3.3-70b-versatile",
  temperature: 0.2,
});

// Prompt templates - avoid curly braces in JSON examples since LangChain treats them as template variables
const summaryPrompt = new PromptTemplate({
  template:
    "Generate a concise summary of the following text (max 500 characters): {text}",
  inputVariables: ["text"],
});

const quizPrompt = new PromptTemplate({
  template:
    "Based on the following text, create 3 multiple-choice questions with 4 options each.\n" +
    'Return ONLY a valid JSON array. Each object must have keys: "question", "options" (array of 4 strings), "correctAnswer" (number 0-3).\n' +
    "Text: {text}",
  inputVariables: ["text"],
});

const conceptPrompt = new PromptTemplate({
  template:
    "Based on the following text, extract 5 key concepts with definitions.\n" +
    'Return ONLY a valid JSON array. Each object must have keys: "concept", "definition", "tags" (array of strings).\n' +
    "Text: {text}",
  inputVariables: ["text"],
});

const flashcardPrompt = new PromptTemplate({
  template:
    "Based on the following text, generate 5 flashcards.\n" +
    'Return ONLY a valid JSON array. Each object must have keys: "front", "back".\n' +
    "Text: {text}",
  inputVariables: ["text"],
});

// Helper to parse JSON responses
const parseJSONResponse = function (response) {
  try {
    var cleaned = response.replace(/```json|```/gm, "").trim();
    var match = cleaned.match(/\[[\s\S]*\]/);
    if (match) {
      return JSON.parse(match[0]);
    }
    return JSON.parse(cleaned);
  } catch (error) {
    console.error("JSON parsing error:", error.message);
    return [];
  }
};

// Helper to clean text for AI processing
async function processTextForAI(text) {
  return text
    .replace(/\s+/g, " ")
    .replace(/[\x00-\x1f\x7f-\xff]/g, " ")
    .slice(0, 50000);
}

// Summary generation
async function generateSummary(documentId) {
  var doc = await Document.findById(documentId);
  if (!doc || !doc.originalText) return null;
  var processedText = await processTextForAI(doc.originalText);
  var chain = summaryPrompt.pipe(groq).pipe(new StringOutputParser());
  var summary = await chain.invoke({ text: processedText });
  doc.summary = summary;
  await doc.save();
  return summary;
}

// Quiz generation
async function generateQuiz(documentId, count) {
  if (!count) count = 3;
  var doc = await Document.findById(documentId);
  if (!doc || !doc.originalText) return null;
  var processedText = await processTextForAI(doc.originalText);
  var chain = quizPrompt.pipe(groq).pipe(new StringOutputParser());
  var response = await chain.invoke({ text: processedText });
  var parsed = parseJSONResponse(response);

  var savedQuizzes = [];
  for (var i = 0; i < parsed.length && i < count; i++) {
    var q = parsed[i];
    if (!q.question || !q.options || q.options.length !== 4) continue;
    try {
      var quiz = await Quiz.create({
        document: documentId,
        question: q.question,
        options: q.options,
        correctAnswer: Number(q.correctAnswer) || 0,
      });
      savedQuizzes.push(quiz._id);
    } catch (err) {
      console.error("Quiz save error:", err.message);
    }
  }

  doc.quizzes = (doc.quizzes || []).concat(savedQuizzes);
  await doc.save();
  return parsed.slice(0, count);
}

// Concept card generation
async function generateConcepts(documentId) {
  var doc = await Document.findById(documentId);
  if (!doc || !doc.originalText) return null;
  var processedText = await processTextForAI(doc.originalText);
  var chain = conceptPrompt.pipe(groq).pipe(new StringOutputParser());
  var response = await chain.invoke({ text: processedText });
  var parsed = parseJSONResponse(response);

  var savedCards = [];
  for (var i = 0; i < parsed.length; i++) {
    var c = parsed[i];
    if (!c.concept || !c.definition) continue;
    try {
      var card = await ConceptCard.create({
        document: documentId,
        concept: c.concept,
        definition: c.definition,
        tags: c.tags || [],
      });
      savedCards.push(card._id);
    } catch (err) {
      console.error("Concept card save error:", err.message);
    }
  }

  doc.conceptCards = (doc.conceptCards || []).concat(savedCards);
  await doc.save();
  return parsed.slice(0, 5);
}

// Flashcard generation
async function generateFlashcards(documentId) {
  var doc = await Document.findById(documentId);
  if (!doc || !doc.originalText) return null;
  var processedText = await processTextForAI(doc.originalText);
  var chain = flashcardPrompt.pipe(groq).pipe(new StringOutputParser());
  var response = await chain.invoke({ text: processedText });
  var parsed = parseJSONResponse(response);

  var savedCards = [];
  for (var i = 0; i < parsed.length && i < 10; i++) {
    var f = parsed[i];
    if (!f.front || !f.back) continue;
    try {
      var flashcard = await Flashcard.create({
        document: documentId,
        front: f.front,
        back: f.back,
        concept: f.front,
        explanation: f.back,
      });
      savedCards.push(flashcard._id);
    } catch (err) {
      console.error("Flashcard save error:", err.message);
    }
  }

  doc.flashcards = (doc.flashcards || []).concat(savedCards);
  await doc.save();
  return parsed.slice(0, 10);
}

// Export all functions
module.exports = {
  generateSummary: generateSummary,
  generateQuiz: generateQuiz,
  generateConcepts: generateConcepts,
  generateFlashcards: generateFlashcards,
};
