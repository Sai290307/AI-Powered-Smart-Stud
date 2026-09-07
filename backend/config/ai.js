/* Single source of truth for the AI model used across the backend.
 * Groq retired llama-3.3-70b-versatile on 2026-08-16; its Production
 * replacement is openai/gpt-oss-120b. Keep every service on one model id so a
 * future model rotation is a one-line change here. Override via env.
 */
const GROQ_MODEL =
  process.env.GROQ_MODEL || "openai/gpt-oss-120b";

module.exports = { GROQ_MODEL };