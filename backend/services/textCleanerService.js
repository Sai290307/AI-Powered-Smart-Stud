const { extractKeyPhrases, removeDuplicateLines, normalizeWhitespace } = require('./textProcessingUtils');

/**
 * Clean and prepare text for AI processing
 * @param {string} text - Raw extracted text
 * @returns {Object} - Cleaned text with metadata
 */
const cleanDocumentText = async (text) => {
  if (!text || typeof text !== 'string') {
    throw new Error('Invalid input text');
  }

  let cleaned = text;

  // Normalize whitespace
  cleaned = normalizeWhitespace(cleaned);

  // Remove duplicate lines
  cleaned = removeDuplicateLines(cleaned);

  // Remove excessive line breaks and empty lines
  cleaned = cleaned.replace(/\n{3,}/g, '\n\n').trim();

  // Detect if document is effectively empty
  if (!cleaned || cleaned.length < 10) {
    throw new Error('Document contains insufficient content');
  }

  // Limit text size for processing efficiency
  const maxLength = 50000;
  if (cleaned.length > maxLength) {
    cleaned = cleaned.substring(0, maxLength);
  }

  // Extract key phrases for better AI processing
  const keyPhrases = extractKeyPhrases(cleaned, 20);

  return {
    text: cleaned,
    metadata: {
      originalLength: text.length,
      cleanedLength: cleaned.length,
      keyPhrases,
      timestamp: new Date().toISOString()
    }
  };
};

module.exports = { cleanDocumentText };