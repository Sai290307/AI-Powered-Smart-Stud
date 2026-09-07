/**
 * Normalize whitespace in text
 * @param {string} text - Input text
 * @returns {string} - Normalized text
 */
const normalizeWhitespace = (text) => {
  // Replace tabs and special whitespace with a single space
  let normalized = text.replace(/[\t\u000B\u000C ]+/g, ' ');

  // Preserve paragraph breaks but collapse runs of blank lines
  normalized = normalized.replace(/[ \t]+$/gm, '');
  normalized = normalized.replace(/\n{3,}/g, '\n\n');

  // Normalize CRLF / CR to LF
  normalized = normalized.replace(/\r\n?/g, '\n');

  // Remove special unicode characters outside printable + latin-1 range
  normalized = normalized.replace(/[^\x09\x0A\x0D\x20-\x7E\u00A0-\u00FF]/g, '');

  return normalized.trim();
};

/**
 * Remove duplicate lines from text
 * @param {string} text - Input text
 * @returns {string} - Text without duplicates
 */
const removeDuplicateLines = (text) => {
  const lines = text.split('\n');
  const seen = new Set();
  const unique = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed && !seen.has(trimmed)) {
      seen.add(trimmed);
      unique.push(line);
    }
  }

  return unique.join('\n');
};

/**
 * Extract key phrases from text for AI context
 * @param {string} text - Input text
 * @param {number} limit - Number of phrases to extract
 * @returns {string[]} - Array of key phrases
 */
const extractKeyPhrases = (text, limit = 20) => {
  // Simple keyword extraction (could be enhanced with NLP)
  const words = text.toLowerCase()
    .replace(/[^\w\s]/g, '')
    .split(/\s+/)
    .filter(w => w.length > 4);

  // Get word frequency
  const frequency = {};
  words.forEach(word => {
    frequency[word] = (frequency[word] || 0) + 1;
  });

  // Sort by frequency and return top phrases
  let sorted = Object.keys(frequency)
    .sort((a, b) => frequency[b] - frequency[a])
    .slice(0, limit);

  return sorted;
};

/**
 * Split text into chunks for LLM processing
 * @param {string} text - Input text
 * @param {number} maxSize - Maximum chunk size (characters)
 * @returns {string[]} - Array of text chunks
 */
const chunkText = (text, maxSize = 3000) => {
  const chunks = [];
  const sentences = text.split(/[.!?]+/);
  let currentChunk = '';

  for (const sentence of sentences) {
    if ((currentChunk + sentence).length > maxSize) {
      if (currentChunk) chunks.push(currentChunk.trim());
      currentChunk = sentence;
    } else {
      currentChunk += (currentChunk ? ' ' : '') + sentence;
    }
  }

  if (currentChunk) chunks.push(currentChunk.trim());
  return chunks;
};

module.exports = {
  normalizeWhitespace,
  removeDuplicateLines,
  extractKeyPhrases,
  chunkText
};