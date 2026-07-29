const fs = require('fs').promises;
const path = require('path');
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');
const { createWorker } = require('tesseract.js');
const unzipper = require('unzipper');

/**
 * Extract text from uploaded documents
 * @param {Object} file - Multer file object
 * @returns {Promise<string>} - Extracted text content
 */
const parseFile = async (file) => {
  const ext = path.extname(file.originalname).toLowerCase();
  let text = '';

  try {
    switch (ext) {
      case '.pdf': {
        try {
          const buffer = await fs.readFile(file.path);
          const data = await pdfParse(buffer);
          text = data.text;
        } catch (pdfError) {
          throw new Error(`PDF parsing failed: ${pdfError.message}`);
        }
        break;
      }
      case '.docx': {
        try {
          const result = await mammoth.extractRawText({ path: file.path });
          text = result.value;
        } catch (docxError) {
          throw new Error(`DOCX parsing failed: ${docxError.message}`);
        }
        break;
      }
      case '.pptx': {
        try {
          const unzipped = await unzipper.Open.file(file.path);
          const slidesDir = unzipped.files['ppt/slides'];
          if (!slidesDir) {
            text = 'No slides found in presentation';
          } else {
            const slideFiles = await slidesDir.files;
            const textPromises = Object.values(slideFiles)
              .filter(f => f.filename.endsWith('.xml'))
              .map(async (f) => {
                const content = await f.buffer();
                return extractSlideText(content.toString());
              });

            const slideTexts = await Promise.all(textPromises);
            text = slideTexts.join(' ');
          }
        } catch (pptxError) {
          throw new Error(`PPTX parsing failed: ${pptxError.message}`);
        }
        break;
      }
      case '.txt': {
        text = await fs.readFile(file.path, 'utf8');
        break;
      }
      case '.jpg':
      case '.jpeg':
      case '.png':
      case '.gif': {
        try {
          const worker = await createWorker({
            logger: m => console.log(m),
          });
          await worker.load();
          await worker.loadLanguage('eng');
          await worker.initialize('eng');
          const { data: { text: ocrText } } = await worker.recognize(file.path);
          await worker.terminate();
          text = ocrText;
        } catch (ocrError) {
          throw new Error(`OCR parsing failed: ${ocrError.message}`);
        }
        break;
      }
      default: {
        throw new Error(`Unsupported file type: ${ext}`);
      }
    }

    // Clean and normalize text
    text = cleanDocumentText(text);
    return text;
  } catch (error) {
    throw new Error(`Document parsing failed: ${error.message}`);
  }
};

/**
 * Clean and normalize extracted text
 * @param {string} text - Raw extracted text
 * @returns {string} - Cleaned text
 */
function cleanDocumentText(text) {
  // Remove excessive whitespace
  text = text.replace(/\s+/g, ' ').trim();

  // Remove non-printable characters
  text = text.replace(/[\x00-\x1f\x7f-\xff]/g, ' ');

  // Remove duplicate consecutive lines (preserve a single blank line)
  text = text.replace(/\n{3,}/g, '\n\n');

  // Detect and remove empty documents
  if (!text.trim()) {
    throw new Error('Empty document detected');
  }

  // Remove leading/trailing newlines
  text = text.replace(/^\n+|\n+$/g, '');

  return text;
}

/**
 * Extract text content from PowerPoint slide XML
 * @param {string} xmlContent - Slide XML content
 * @returns {string} - Extracted text from slide
 */
function extractSlideText(xmlContent) {
  // Simple extraction of text content from XML slide
  const text = xmlContent.replace(/<[^>]*>/g, ' ');
  return text.replace(/\s+/g, ' ').trim();
}

module.exports = { parseFile };