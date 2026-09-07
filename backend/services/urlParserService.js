/**
 * Fetch and extract readable text from a pasted link (article, webpage, or
 * video page). Uses Node's global fetch (Node >= 18).
 */

/** Turn an HTML string into roughly-readable text. */
function htmlToText(html, baseUrl) {
  // Drop script/style/noscript/svg blocks first.
  let s = html.replace(
    /<(script|style|noscript|svg|template|iframe|head)[\s\S]*?<\/\1>/gi,
    " ",
  );
  // Replace tags with spaces so words don't concatenate across elements.
  s = s.replace(/<[^>]+>/g, " ");
  // Restore line breaks for common block tags (minimal, keeps it readable).
  s = s.replace(/<\/(p|h[1-6]|li|div|br)>/gi, "\n");
  // Decode common entities.
  s = s.replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&#x27;/g, "'");
  // Trim whitespace / collapse long blanks into paragraphs.
  s = s.replace(/[ \t]+/g, " ");
  s = s.replace(/\n[ \t]+/g, "\n");
  s = s.replace(/\n{3,}/g, "\n\n");

  // Resolve relative links to the page's origin (best-effort, not used in AI text).
  if (baseUrl) {
    try {
      const u = new URL(baseUrl);
      s = s.replace(/href="\/(?!\/)/g, `href="${u.origin}/`);
    } catch (e) {
      /* ignore */
    }
  }
  return s.trim();
}

/** Extract an <title> or og:title from HTML. */
function extractTitle(html) {
  const og = html.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i);
  if (og) return og[1].trim();
  const title = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  if (title) return title[1].replace(/<[^>]+>/g, "").trim();
  return "";
}

/**
 * Fetch a URL and return { title, text } of readable content.
 * Throws an ErrorResponse-compatible message on failure.
 * @param {string} url
 * @returns {Promise<{ title: string, text: string, isFile?: boolean, fileBuffer?: Buffer, fileMimeType?: string }>}
 */
async function fetchUrlContent(url) {
  let parsed;
  try {
    parsed = new URL(url);
  } catch (e) {
    throw new Error("That link doesn't look valid. Please paste a full http(s) URL.");
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error("Only http(s) links are supported.");
  }

  let res;
  try {
    res = await fetch(parsed.toString(), {
      redirect: "follow",
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) StudyAI/1.0 (+learning tool)",
        Accept: "text/html,application/xhtml+xml,application/pdf;q=0.9,*/*;q=0.8",
      },
    });
  } catch (e) {
    throw new Error("Could not reach that link. Check it and try again.");
  }

  if (!res.ok) {
    throw new Error(`The link responded with status ${res.status}.`);
  }

  const contentType = (res.headers.get("content-type") || "").toLowerCase();
  const isPdf = contentType.includes("application/pdf") || parsed.pathname.toLowerCase().endsWith(".pdf");

  // ── PDF links (books, papers, fact sheets) ──
  if (isPdf) {
    const buffer = Buffer.from(await res.arrayBuffer());
    let text;
    try {
      const pdfParse = require("pdf-parse");
      const data = await pdfParse(buffer);
      text = data.text;
    } catch (e) {
      throw new Error("Could not read that PDF. It may be scanned or corrupted.");
    }
    if (!text || !text.trim()) {
      throw new Error("Could not extract any text from that PDF.");
    }
    const title =
      (parsed.pathname.split("/").pop() || parsed.hostname).replace(/_+/g, " ").replace(/\.pdf$/i, "").trim() ||
      parsed.hostname;

    try {
      const { cleanDocumentText } = require("./textCleanerService");
      const cleaned = await cleanDocumentText(text);
      text = cleaned.text;
    } catch (cleanErr) {
      text = text.replace(/\s+/g, " ").trim();
    }
    if (text.length > 120000) {
      text = text.slice(0, 120000) + "\n…(truncated)";
    }
    return { title, text, isFile: true, fileBuffer: buffer, fileMimeType: contentType };
  }

  // ── HTML / text links ──
  const html = await res.text();

  let title = extractTitle(html);
  let text = htmlToText(html, parsed.toString());

  // Skip obvious page chrome that precedes real content.
  const lines = text
    .split("\n")
    .filter((l) => l.trim().length > 1)
    .map((l) => l.trim());

  // Heuristic cut for video pages: keep title + around start of the visible text.
  if (/youtube|youtu\.be|tiktok|vimeo|instagram|twitter|x\.com/i.test(parsed.hostname)) {
    title = title || parsed.hostname;
    text = `${title}\n\n${lines.slice(0, 60).join("\n")}`;
  }

  text = text.trim();
  if (!text) {
    throw new Error("Could not extract any readable content from that link.");
  }
  if (!title) title = parsed.hostname;

  // Cap to a reasonable size for AI processing.
  if (text.length > 120000) {
    text = text.slice(0, 120000) + "\n…(truncated)";
  }

  return { title, text };
}

module.exports = { fetchUrlContent, htmlToText };