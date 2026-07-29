const SUMMARY_PROMPT = `
Summarize the following text in a clear and concise manner:

{text}

Provide a comprehensive summary that captures the key points.
`;

const QUIZ_PROMPT = `
Based on the following text, create 5 multiple-choice questions with 4 options each:

{text}

Return ONLY a valid JSON array in this EXACT format without any additional text:
[
  [
    "question": "What is the main theme of the text?",
    "options": ["Theme A", "Theme B", "Theme C", "Theme D"],
    "answer": "A",
    "correctAnswer": "A"
  ]
]

Important rules:
- Include BOTH "answer" AND "correctAnswer" fields with the same value
- Use single letters A, B, C, D for answers
- No markdown formatting or extra text
- Exactly 4 options per question
- Replace [[ ]] with {{ }} in your actual response
`;

const FLASHCARD_PROMPT = `
Based on the following text, create 10 flashcards for studying:

{text}

Return ONLY a valid JSON array in this EXACT format without any additional text:
[
  [
    "front": "Key term or concept",
    "back": "Definition or explanation",
    "concept": "Main concept or topic",
    "explanation": "Brief explanation of the concept"
  ]
]

Important rules:
- Include ALL four fields: front, back, concept, explanation
- No markdown formatting or extra text
- Keep explanations concise but informative
- Replace [[ ]] with {{ }} in your actual response
`;

module.exports = {
  SUMMARY_PROMPT,
  QUIZ_PROMPT,
  FLASHCARD_PROMPT
};
