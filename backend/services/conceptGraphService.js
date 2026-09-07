const Document = require("../models/Document");
const ConceptCard = require("../models/ConceptCard");
const Flashcard = require("../models/Flashcard");

const STOP_WORDS = new Set([
  "the","a","an","of","to","in","and","for","on","is","are","was","were",
  "that","this","with","as","it","its","by","from","at","be","or","can",
  "may","will","not","but","their","they","them","we","you","your","our",
  "such","which","these","those","into","has","have","had","do","does","done",
  "what","when","where","how","than","then","there","here","over","under",
]);

// Build an undirected graph from concept cards + flashcards for a document.
exports.buildConceptGraph = async (documentId) => {
  const document = await Document.findById(documentId);
  if (!document) {
    const err = new Error("Document not found");
    err.statusCode = 404;
    throw err;
  }

  const [conceptCards, flashcards] = await Promise.all([
    ConceptCard.find({ document: documentId }).lean(),
    Flashcard.find({ document: documentId }).lean(),
  ]);

  // Seed nodes from concept cards
  const nodes = new Map();
  conceptCards.forEach((c) => {
    nodes.set(c._id.toString(), {
      id: c._id.toString(),
      label: c.concept,
      definition: c.definition,
      tags: c.tags || [],
      type: "concept",
      size: 3,
    });
  });

  // Add flashcards as leaf nodes
  flashcards.forEach((f) => {
    nodes.set(f._id.toString(), {
      id: f._id.toString(),
      label: f.front.slice(0, 60),
      definition: f.back,
      tags: [f.concept].filter(Boolean),
      type: "flashcard",
      size: 2,
    });
  });

  const nodeList = Array.from(nodes.values());
  const edges = [];
  const seenEdges = new Set();

  const addEdge = (a, b, weight = 1) => {
    const key = a < b ? `${a}|${b}` : `${b}|${a}`;
    if (seenEdges.has(key)) return;
    seenEdges.add(key);
    edges.push({ source: a, target: b, weight });
  };

  // Word-level index for content-based edges
  const index = new Map(); // word -> node id
  const tokenize = (text) =>
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length > 2 && !STOP_WORDS.has(w));

  nodeList.forEach((n) => {
    tokenize(n.label).forEach((w) => {
      if (!index.has(w)) index.set(w, new Set());
      index.get(w).add(n.id);
    });
    tokenize(n.definition).forEach((w) => {
      if (!index.has(w)) index.set(w, new Set());
      index.get(w).add(n.id);
    });
  });

  // Edges: nodes sharing significant vocabulary
  index.forEach((ids) => {
    const arr = Array.from(ids);
    for (let i = 0; i < arr.length; i++) {
      for (let j = i + 1; j < arr.length; j++) {
        addEdge(arr[i], arr[j], 1);
      }
    }
  });

  // Edges: concept-card tags shared with flashcard concepts
  conceptCards.forEach((c) => {
    c.tags.forEach((tag) => {
      flashcards.forEach((f) => {
        const fcConcept = (f.concept || "").toLowerCase();
        if (fcConcept.includes(tag.toLowerCase()) || tag.toLowerCase().includes(fcConcept)) {
          addEdge(c._id.toString(), f._id.toString(), 1);
        }
      });
    });
  });

  // Edges: flashcard "concept" text mentions another concept's label
  const labels = new Map(nodeList.map((n) => [n.label.toLowerCase(), n.id]));
  nodeList.forEach((n) => {
    tokenize(n.definition).forEach((w) => {
      if (labels.has(w) && labels.get(w) !== n.id) {
        addEdge(n.id, labels.get(w), 1);
      }
    });
  });

  // Prune isolated flashcards (no edges) unless they're the only nodes
  let connected = new Set();
  edges.forEach((e) => {
    connected.add(e.source);
    connected.add(e.target);
  });

  const finalNodes =
    nodeList.length <= 2
      ? nodeList
      : nodeList.filter((n) => connected.has(n.id));

  return {
    nodes: finalNodes,
    edges,
    stats: {
      totalConceptCards: conceptCards.length,
      totalFlashcards: flashcards.length,
      nodes: finalNodes.length,
      edges: edges.length,
    },
  };
};
