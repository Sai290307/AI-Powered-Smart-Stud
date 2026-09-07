export const API_BASE: string =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export const API_ORIGIN: string = API_BASE.replace(/\/api\/?$/, "");

interface ApiOptions extends RequestInit {
  token?: string | null;
}

export async function apiFetch<T = unknown>(
  path: string,
  { token, headers, ...rest }: ApiOptions = {},
): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...rest,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.message || data.error || `Request failed (${res.status})`);
  }

  return data;
}

export function documentFileUrl(documentId: string, token?: string | null) {
  const base = `${API_BASE}/content/documents/${documentId}/file`;
  return token ? `${base}?token=${encodeURIComponent(token)}#toolbar=0` : base;
}

// ---------- Spaced Repetition (SRS) types & helpers ----------
export interface SRSFlashcard {
  _id: string;
  front: string;
  back: string;
  concept?: string;
  explanation?: string;
  repetitions?: number;
  intervalDays?: number;
  easeFactor?: number;
  dueDate?: string;
  lapses?: number;
  reviewCount?: number;
  document?: { _id: string; filename: string };
}

export type SRSTodayResponse = {
  totalDue: number;
  newCount: number;
  reviewCount: number;
  flashcards: SRSFlashcard[];
};

export interface SRSStats {
  total: number;
  due: number;
  newCards: number;
  inProgress: number;
}

export async function getReviewToday(token: string): Promise<SRSTodayResponse> {
  return apiFetch<{ success: boolean; data: SRSTodayResponse }>(
    "/content/review/today",
    { token },
  ).then((r) => r.data);
}

export async function getDocumentDueFlashcards(
  documentId: string,
  token: string,
): Promise<{ totalDue: number; flashcards: SRSFlashcard[] }> {
  return apiFetch<{ success: boolean; data: { totalDue: number; flashcards: SRSFlashcard[] } }>(
    `/content/documents/${documentId}/review`,
    { token },
  ).then((r) => r.data);
}

export async function getDocumentSRSStats(
  documentId: string,
  token: string,
): Promise<SRSStats> {
  return apiFetch<{ success: boolean; data: SRSStats }>(
    `/content/documents/${documentId}/srs-stats`,
    { token },
  ).then((r) => r.data);
}

export async function submitFlashcardReview(
  flashcardId: string,
  rating: 0 | 1 | 2 | 3,
  token: string,
): Promise<SRSFlashcard> {
  return apiFetch<{ success: boolean; data: SRSFlashcard }>(
    `/content/review/${flashcardId}`,
    { method: "POST", token, body: JSON.stringify({ rating }) },
  ).then((r) => r.data);
}

export async function getConceptGraph(
  documentId: string,
  token: string,
): Promise<ConceptGraph> {
  return apiFetch<{ success: boolean; data: ConceptGraph }>(
    `/content/documents/${documentId}/concept-graph`,
    { token },
  ).then((r) => r.data);
}

export interface ConceptGraphNode {
  id: string;
  label: string;
  definition: string;
  tags: string[];
  type: "concept" | "flashcard";
  size: number;
}

export interface ConceptGraphEdge {
  source: string;
  target: string;
  weight: number;
}

export interface ConceptGraph {
  nodes: ConceptGraphNode[];
  edges: ConceptGraphEdge[];
  stats: {
    totalConceptCards: number;
    totalFlashcards: number;
    nodes: number;
    edges: number;
  };
}

// ---------- Feynman teaching types & helpers ----------
export interface FeynmanResult {
  score: number | null;
  verdict: string;
  feedback: string;
  gaps: string[];
  accuracy: string;
  followUpQuestion: string;
  nextConcepts: string[];
}

export async function gradeExplanation(
  documentId: string,
  explanation: string,
  token: string,
): Promise<FeynmanResult> {
  return apiFetch<{ success: boolean; data: FeynmanResult }>(
    "/ai/feynman",
    { method: "POST", token, body: JSON.stringify({ documentId, explanation }) },
  ).then((r) => r.data);
}

// ---------- Adaptive quiz types & helpers ----------
export interface AdaptiveQuestion {
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  difficulty: "easy" | "medium" | "hard";
}

export interface AdaptiveHistoryEntry {
  question: string;
  userAnswer: string;
  correct: boolean;
  difficulty: string;
}

export async function getAdaptiveQuestion(
  documentId: string,
  history: AdaptiveHistoryEntry[],
  difficulty: string,
  token: string,
): Promise<AdaptiveQuestion> {
  return apiFetch<{ success: boolean; data: AdaptiveQuestion }>(
    "/ai/adaptive-quiz",
    {
      method: "POST",
      token,
      body: JSON.stringify({ documentId, history, difficulty }),
    },
  ).then((r) => r.data);
}
