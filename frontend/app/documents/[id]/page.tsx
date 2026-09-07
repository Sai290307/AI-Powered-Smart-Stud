/* Hallmark · pre-emit critique: P5 H5 E5 S5 R5 V5
 * Genre: modern-minimal · Document workspace: flat light canvas console
 * Theme: StudyAI tokens locked · accent reserved for active state
 */
"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/useAuth";
import { recordAction } from "@/lib/gamification";
import { apiFetch, API_BASE, getDocumentDueFlashcards, type SRSFlashcard } from "@/lib/api";
import { ReviewSession } from "@/components/study/review-session";
import { FeynmanMode } from "@/components/study/feynman-mode";
import { AdaptiveQuiz } from "@/components/study/adaptive-quiz";
import { SummaryReader } from "@/components/study/summary-reader";
import { DocumentViewer } from "@/components/study/document-viewer";
import {
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  FileText,
  Loader2,
  Sparkles,
  XCircle,
  Zap,
  BrainCircuit,
  CalendarClock,
  MessageSquareText,
  FileStack,
  ExternalLink,
  Download,
  ChevronRight,
  ChevronLeft,
  Eye,
  EyeOff,
  Clock3,
  Target,
  Layers,
  X,
  PanelRightOpen,
  PanelRightClose,
  GraduationCap,
  Box,
  FolderOpen,
} from "lucide-react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { cn } from "@/lib/utils";
import dynamic from "next/dynamic";
import { getModelForDocument } from "@/lib/3d/modelMetadata";

/* Lazy-load the 3D viewer only when the tab is opened (keeps the initial
   bundle small and avoids SSR issues with WebGL). */
const ThreeDExplorer = dynamic(
  () => import("@/components/three/ModelViewer").then((m) => m.ModelViewer),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[360px] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    ),
  },
);

interface Doc {
  _id: string;
  filename: string;
  createdAt: string;
  fileMimeType?: string;
  summary?: string;
  flashcards: Array<{ front: string; back: string }>;
  quizzes: Array<{ _id: string; question: string; options: string[]; correctAnswer: number }>;
  quizAttempt?: { _id: string; score: number; totalQuestions: number; answers: Array<{ selected: number; correct: boolean }>; completedAt: string };
}
interface QuizAttempt {
  _id: string;
  score: number;
  totalQuestions: number;
  answers: Array<{ quiz: string; selected: number; correct: boolean }>;
  completedAt: string;
}
type Mode = "summary" | "flashcards" | "quiz" | "review" | "teach" | "adaptive" | "3d";

export default function DocumentViewPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user, isLoading: authIsLoading } = useAuth();
  const [doc, setDoc] = useState<Doc | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [mode, setMode] = useState<Mode>("summary");
  const [showSource, setShowSource] = useState(false);
  const [flipped, setFlipped] = useState<Set<number>>(new Set());
  const [focusedCard, setFocusedCard] = useState(0);
  const [showBack, setShowBack] = useState(false);
  const [flippedCount, setFlippedCount] = useState(0);
  const [selectedQuiz, setSelectedQuiz] = useState<Record<number, { selected: number; correct: boolean }>>({});
  const [quizAttempt, setQuizAttempt] = useState<QuizAttempt | null>(null);
  const [savingAttempt, setSavingAttempt] = useState(false);
  const [quizIndex, setQuizIndex] = useState(0);
  const [xpToast, setXpToast] = useState<{ message: string; xp: number } | null>(null);
  const [dueCards, setDueCards] = useState<SRSFlashcard[]>([]);
  const [reviewLoading, setReviewLoading] = useState(true);

  useEffect(() => {
    if (xpToast) {
      const t = setTimeout(() => setXpToast(null), 3000);
      return () => clearTimeout(t);
    }
  }, [xpToast]);
  useEffect(() => {
    if (!showSource) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowSource(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showSource]);

  useEffect(() => {
    const fetchDoc = async () => {
      if (!user || authIsLoading || !id) return;
      try {
        setLoading(true);
        const res = await fetch(`${API_BASE}/content/documents/${id}`, {
          headers: { Authorization: `Bearer ${user!.token}` },
        });
        const data = await res.json();
        if (res.ok) {
          setDoc(data.data);
          if (data.data.quizAttempt) {
            setQuizAttempt(data.data.quizAttempt);
            const restored: Record<number, { selected: number; correct: boolean }> = {};
            data.data.quizAttempt.answers.forEach((a: { selected: number; correct: boolean }, idx: number) => {
              restored[idx] = { selected: a.selected, correct: a.correct };
            });
            setSelectedQuiz(restored);
          }
        } else setErrorMsg(data.message || "Failed to fetch document");
      } catch {
        setErrorMsg("Server connection failed");
      } finally {
        setLoading(false);
      }
    };
    fetchDoc();
  }, [id, user, authIsLoading]);

  const refreshDueCards = async () => {
    if (!user || !id) return;
    try {
      setReviewLoading(true);
      const res = await getDocumentDueFlashcards(id as string, user.token);
      setDueCards(res.flashcards || []);
    } catch {
      setDueCards([]);
    } finally {
      setReviewLoading(false);
    }
  };
  useEffect(() => {
    if (doc && user && !authIsLoading) queueMicrotask(refreshDueCards);
  }, [doc, user, authIsLoading]);

  const handleFlipToggle = async (idx: number) => {
    setFlipped((p) => {
      const n = new Set(p);
      if (n.has(idx)) n.delete(idx);
      else n.add(idx);
      return n;
    });
    if (!flipped.has(idx)) {
      const c = flippedCount + 1;
      setFlippedCount(c);
      if (c % 5 === 0) {
        try {
          await recordAction(user!.token, "FLASHCARD_REVIEWED");
          setXpToast({ message: "Flashcards reviewed", xp: 5 });
        } catch {}
      }
    }
  };
  const handleQuizSelect = (quizIdx: number, optIdx: number) => {
    if (quizAttempt || selectedQuiz[quizIdx]) return;
    const q = doc!.quizzes[quizIdx];
    const correct = optIdx === q.correctAnswer;
    const next = { ...selectedQuiz, [quizIdx]: { selected: optIdx, correct } };
    setSelectedQuiz(next);
    if (Object.keys(next).length === doc!.quizzes.length) saveQuizAttempt(next);
  };
  const saveQuizAttempt = async (answersState: Record<number, { selected: number; correct: boolean }>) => {
    if (savingAttempt || quizAttempt) return;
    setSavingAttempt(true);
    try {
      const s = Object.values(answersState).filter((a) => a.correct).length;
      const payload = {
        score: s,
        totalQuestions: doc!.quizzes.length,
        answers: doc!.quizzes.map((q, idx) => ({
          quiz: q._id,
          selected: answersState[idx]?.selected ?? -1,
          correct: answersState[idx]?.correct ?? false,
        })),
      };
      const data = await apiFetch<{ success: boolean; data: QuizAttempt }>(`/content/documents/${id}/quiz-attempt`, {
        method: "POST",
        token: user!.token,
        body: JSON.stringify(payload),
      });
      if (data.success) {
        setQuizAttempt(data.data);
        try {
          await recordAction(user!.token, "QUIZ_COMPLETED");
          setXpToast({ message: "Quiz completed", xp: 30 });
        } catch {}
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSavingAttempt(false);
    }
  };
  const score = () => Object.values(selectedQuiz).filter((a) => a.correct).length;

  if (authIsLoading)
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  if (loading)
    return (
      <DashboardShell>
        <div className="mx-auto max-w-[760px] px-4 py-10 sm:px-6">
          <Skeleton className="h-14 rounded-2xl" />
          <Skeleton className="mt-6 h-[520px] rounded-3xl" />
        </div>
      </DashboardShell>
    );
  if (errorMsg === "Login required" || (!user && !authIsLoading)) {
    router.replace("/login");
    return null;
  }
  if (errorMsg)
    return (
      <DashboardShell>
        <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4 py-16">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-destructive/20 bg-destructive/10">
            <XCircle className="h-6 w-6 text-destructive" />
          </div>
          <p className="text-sm font-semibold">Failed to load document</p>
          <p className="text-sm text-muted-foreground">{errorMsg}</p>
          <Button variant="outline" className="rounded-lg" onClick={() => router.push("/documents")}>
            <ArrowLeft className="h-4 w-4" /> Back to library
          </Button>
        </div>
      </DashboardShell>
    );
  if (!doc) return null;

  const createdAt = doc.createdAt ? new Date(doc.createdAt).toLocaleDateString() : "";
  const totalCards = doc.flashcards?.length || 0;
  const totalQuiz = doc.quizzes?.length || 0;
  const fc = totalCards > 0 ? doc.flashcards[Math.min(focusedCard, totalCards - 1)] : null;

  /* Detect which 3D model (if any) matches this document's subject, so a given
     document doesn't always render the same model (e.g. the brain). */
  const modelHaystack = [
    doc.filename || "",
    doc.summary || "",
    ...(doc.flashcards || []).map((f) => `${f.front} ${f.back}`),
  ]
    .join(" ")
    .toLowerCase();
  const matchedModel = getModelForDocument(modelHaystack);

  /* Primary study tabs (brief IA). Extra modes kept functional beneath. */
  const primaryModes: Array<{ id: Mode; label: string; icon: React.ComponentType<{ className?: string }>; count?: number }> = [
    { id: "summary", label: "Summary", icon: FileStack },
    { id: "flashcards", label: "Flashcards", icon: BookOpen, count: totalCards },
    { id: "quiz", label: "Quiz", icon: Layers, count: totalQuiz },
    { id: "review", label: "Review", icon: CalendarClock, count: dueCards.length },
  ];
  const extraModes: Array<{ id: Mode; label: string; icon: React.ComponentType<{ className?: string }>; count?: number }> = [
    { id: "teach", label: "Teach", icon: BrainCircuit },
    { id: "adaptive", label: "AI Tutor", icon: MessageSquareText },
    { id: "3d", label: "3D", icon: Box },
  ];
  const allModes = [...primaryModes, ...extraModes];

  const sectionTitle = (label: string) => (
    <h2 className="mono flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
      <span className="h-1.5 w-1.5 rounded-full bg-primary" /> {label}
    </h2>
  );

  const surface = "rounded-2xl border border-border bg-card";
  const emptyCard = (Icon: React.ComponentType<{ className?: string }>, title: string, sub: string) => (
    <Card className="rounded-3xl border-border bg-card shadow-none">
      <CardContent className="py-12 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-muted">
          <Icon className="mx-auto h-6 w-6 text-muted-foreground/60" />
        </div>
        <p className="mt-3 text-sm font-medium">{title}</p>
        <p className="text-xs text-muted-foreground">{sub}</p>
      </CardContent>
    </Card>
  );

  return (
    <DashboardShell>
      <AnimatePresence>
        {xpToast && (
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            className="fixed left-1/2 top-16 z-50 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full border border-border bg-card px-4 py-2 text-sm font-semibold shadow-lg"
          >
            <Zap className="h-4 w-4 text-amber-500" /> {xpToast.message}{" "}
            <span className="mono text-xs text-primary">+{xpToast.xp} XP</span>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="min-h-full bg-background">
        <div className="relative mx-auto max-w-[1240px] px-4 sm:px-6">
          {/* ——— Document bar ——— */}
          <div className="sticky top-[64px] z-20 mt-4 flex items-center gap-3 rounded-2xl border border-border bg-card px-3 py-2.5 shadow-[0_12px_28px_-20px_rgb(0_0_0/0.18)] sm:px-4">
            <Button variant="ghost" size="icon" className="h-9 w-9 shrink-0 rounded-lg" onClick={() => router.push("/documents")} aria-label="Back to library">
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div className="min-w-0 flex-1">
              <p className="mono flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                <GraduationCap className="h-3 w-3 text-primary" /> Document workspace
              </p>
              <h1 className="display-wrap truncate text-sm font-bold leading-tight sm:text-base" style={{ fontFamily: "var(--font-display)" }}>
                {doc.filename}
              </h1>
            </div>
            <div className="hidden items-center gap-1.5 sm:flex">
              <span className="mono inline-flex items-center gap-1 rounded-full bg-muted px-2 py-1 text-[11px] font-medium text-muted-foreground">
                <FileText className="h-3 w-3 text-primary" />
                {doc.fileMimeType?.includes("pdf") ? "PDF" : doc.fileMimeType?.includes("word") ? "DOCX" : "Document"}
              </span>
              <span className="mono hidden items-center gap-1 rounded-full bg-muted px-2 py-1 text-[11px] text-muted-foreground md:inline-flex">
                <Clock3 className="h-3 w-3" /> {createdAt || "—"}
              </span>
              {quizAttempt && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-1 text-[11px] font-semibold text-emerald-700">
                  <Award className="h-3 w-3" /> {quizAttempt.score}/{quizAttempt.totalQuestions}
                </span>
              )}
            </div>
            <div className="hidden items-center gap-1.5 sm:flex">
              <Button
                variant={showSource ? "default" : "outline"}
                size="sm"
                className="h-9 gap-1.5 whitespace-nowrap rounded-lg"
                onClick={() => setShowSource((v) => !v)}
                aria-pressed={showSource}
              >
                {showSource ? <PanelRightClose className="h-3.5 w-3.5" /> : <PanelRightOpen className="h-3.5 w-3.5" />}
                {showSource ? "Hide source" : "Source"}
              </Button>
              <a
                href={`${API_BASE}/content/documents/${id}/file?token=${encodeURIComponent(user?.token || "")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg border border-border bg-background px-3 text-xs font-semibold text-foreground transition-colors hover:bg-secondary"
              >
                <ExternalLink className="h-3.5 w-3.5" /> Open
              </a>
            </div>
            <Button variant="ghost" size="icon" className="h-9 w-9 shrink-0 rounded-lg sm:hidden" onClick={() => setShowSource((v) => !v)} aria-label="Toggle source" aria-pressed={showSource}>
              {showSource ? <PanelRightClose className="h-4 w-4" /> : <PanelRightOpen className="h-4 w-4" />}
            </Button>
          </div>

          {/* ——— Tab bar ——— */}
          <div className="sticky top-[128px] z-20 mt-3">
            <div className="flex items-center gap-1 overflow-x-auto rounded-2xl border border-border bg-card p-1.5 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {allModes.map((m) => {
                const active = mode === m.id;
                return (
                  <button
                    key={m.id}
                    onClick={() => setMode(m.id)}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer",
                      active ? "bg-primary/8 text-primary" : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                    )}
                  >
                    <m.icon className="h-3.5 w-3.5" />
                    {m.label}
                    {typeof m.count === "number" && m.count > 0 && (
                      <span className={cn("mono rounded-full px-1.5 py-0.5 text-[10px]", active ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground")}>
                        {m.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* ——— Canvas + inline source ——— */}
          <div className="py-6">
            <div className={showSource ? "grid gap-6 lg:grid-cols-[minmax(0,1.05fr)_440px] lg:items-start" : "mx-auto max-w-[780px]"}>
              <div className="min-w-0">
                <AnimatePresence mode="wait">
                  <motion.section key={mode} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2 }} className="min-w-0">
                    {mode === "summary" && (
                      <div>
                        <div className={`${surface} mb-3 flex items-center justify-between px-4 py-3`}>
                          <div className="flex items-center gap-2">{sectionTitle("Reading · summary")}</div>
                          <span className="mono text-xs text-muted-foreground">
                            {doc.summary ? `${doc.summary.split(/\s+/).length.toLocaleString()} words` : "—"}
                          </span>
                        </div>
                        {doc.summary ? (
                          <div className="rounded-3xl border border-border bg-card overflow-hidden">
                            <SummaryReader summary={doc.summary} filename={doc.filename} createdAt={createdAt} flashcardCount={totalCards} quizCount={totalQuiz} />
                          </div>
                        ) : (
                          emptyCard(Sparkles, "No summary yet", "Appears after processing — usually under a minute.")
                        )}
                      </div>
                    )}

                    {mode === "flashcards" && (
                      <div>
                        <div className={`${surface} mb-3 flex items-center justify-between px-4 py-3`}>
                          <div className="flex items-center gap-2">{sectionTitle("Study · flashcards")}</div>
                          <span className="mono text-xs text-muted-foreground">
                            {totalCards ? `${focusedCard + 1} / ${totalCards}` : "0"} · {flippedCount} flipped
                          </span>
                        </div>
                        {totalCards && fc ? (
                          <div className="space-y-4">
                            <div className="flex items-center gap-2">
                              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                                <motion.div
                                  initial={{ width: 0 }}
                                  animate={{ width: `${((focusedCard + 1) / totalCards) * 100}%` }}
                                  className="h-full rounded-full bg-primary"
                                />
                              </div>
                              <span className="mono text-xs font-bold text-muted-foreground">
                                {Math.round(((focusedCard + 1) / totalCards) * 100)}%
                              </span>
                            </div>
                            <Card
                              onClick={() => {
                                setShowBack((v) => !v);
                                handleFlipToggle(focusedCard);
                              }}
                              className="cursor-pointer overflow-hidden rounded-3xl border-border bg-card shadow-none transition-all hover:border-primary/30 hover:shadow-[0_16px_40px_-24px_rgb(0_0_0/0.2)]"
                            >
                              <div className={`h-1 w-full ${showBack ? "bg-warning" : "bg-primary"}`} />
                              <CardContent className="p-6 sm:p-8">
                                <div className="flex items-center justify-between">
                                  <span className="mono inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
                                    <BookOpen className="h-3 w-3 text-primary" />
                                    {showBack ? "Definition · grounded" : "Concept · grounded"}
                                  </span>
                                  <span className={cn("inline-flex h-7 w-7 items-center justify-center rounded-full border", showBack ? "border-warning/30 bg-warning/10 text-warning" : "bg-muted text-muted-foreground")}>
                                    {showBack ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                                  </span>
                                </div>
                                <p className="mt-4 text-xl font-semibold leading-snug sm:text-2xl" style={{ fontFamily: "var(--font-display)" }}>
                                  {showBack ? fc.back : fc.front}
                                </p>
                                <p className="mt-4 text-center text-xs text-muted-foreground/70">
                                  {showBack ? "Click to hide" : "Click to reveal · Grounded to your doc"}
                                </p>
                              </CardContent>
                            </Card>
                            <div className="flex items-center justify-between gap-2">
                              <Button variant="outline" size="sm" className="whitespace-nowrap rounded-lg" disabled={focusedCard === 0} onClick={() => { setFocusedCard((n) => Math.max(0, n - 1)); setShowBack(false); }}>
                                <ChevronLeft className="h-4 w-4" /> Prev
                              </Button>
                              <div className="flex min-w-0 items-center gap-1 overflow-hidden">
                                {doc.flashcards.slice(0, 7).map((_, i) => (
                                  <span key={i} className={`h-1.5 shrink-0 rounded-full transition-all ${i === focusedCard ? "w-6 bg-primary" : i < focusedCard ? "w-3 bg-primary/40" : "w-2 bg-muted-foreground/20"}`} />
                                ))}
                                {totalCards > 7 && <span className="mono ml-1 shrink-0 text-xs text-muted-foreground">+{totalCards - 7}</span>}
                              </div>
                              <Button variant="outline" size="sm" className="whitespace-nowrap rounded-lg" disabled={focusedCard >= totalCards - 1} onClick={() => { setFocusedCard((n) => Math.min(totalCards - 1, n + 1)); setShowBack(false); }}>
                                Next <ChevronRight className="h-4 w-4" />
                              </Button>
                            </div>
                            <details className={`${surface} p-3`}>
                              <summary className="mono cursor-pointer text-xs font-semibold text-muted-foreground">All cards — quick jump</summary>
                              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                                {doc.flashcards.map((c, i) => (
                                  <button
                                    key={i}
                                    onClick={() => { setFocusedCard(i); setShowBack(false); }}
                                    className={cn("cursor-pointer rounded-xl border p-2.5 text-left transition-colors", i === focusedCard ? "border-primary bg-primary/10" : "border-border bg-background hover:bg-secondary")}
                                  >
                                    <span className="line-clamp-2 text-sm font-medium leading-snug">{c.front}</span>
                                    <span className="mono text-[11px] text-muted-foreground">{flipped.has(i) ? "revealed" : "new"}</span>
                                  </button>
                                ))}
                              </div>
                            </details>
                          </div>
                        ) : (
                          emptyCard(BookOpen, "No flashcards yet", "Grounded generation pending.")
                        )}
                      </div>
                    )}

                    {mode === "quiz" && (
                      <div>
                        <div className={`${surface} mb-3 flex flex-wrap items-center justify-between gap-2 px-4 py-3`}>
                          <div className="flex items-center gap-2">{sectionTitle("Study · quiz")}</div>
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/8 px-2.5 py-1 mono text-xs font-bold text-primary">
                            <Target className="h-3 w-3" /> {score()} / {totalQuiz}
                            {savingAttempt && <Loader2 className="ml-1 h-3 w-3 animate-spin" />}
                          </span>
                        </div>
                        {quizAttempt && (
                          <div className="mb-4 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-3">
                            <p className="flex items-center gap-1.5 text-sm font-semibold text-emerald-700">
                              <CheckCircle2 className="h-4 w-4" /> Completed · {quizAttempt.score}/{quizAttempt.totalQuestions}
                              <span className="ml-auto mono text-xs font-normal opacity-70">{new Date(quizAttempt.completedAt).toLocaleDateString()}</span>
                            </p>
                          </div>
                        )}
                        {totalQuiz ? (
                          <div className="space-y-4">
                            <div className="flex items-center justify-between">
                              <span className="mono text-xs font-bold uppercase tracking-widest text-muted-foreground">Q {quizIndex + 1} / {totalQuiz}</span>
                              <div className="flex items-center gap-1">
                                {doc.quizzes.map((_, i) => {
                                  const a = selectedQuiz[i];
                                  return <span key={i} className={`h-1.5 w-4 rounded-full ${i === quizIndex ? "bg-primary" : a ? (a.correct ? "bg-success" : "bg-destructive") : "bg-muted"}`} />;
                                })}
                              </div>
                            </div>
                            {(() => {
                              const q = doc.quizzes[quizIndex];
                              const ans = selectedQuiz[quizIndex];
                              const disabled = !!ans || !!quizAttempt;
                              return (
                                <Card key={quizIndex} className="overflow-hidden rounded-3xl border-border bg-card shadow-none">
                                  <div className={`h-1 w-full ${ans ? (ans.correct ? "bg-success" : "bg-destructive") : "bg-primary"}`} />
                                  <CardContent className="p-5">
                                    <p className="text-base font-semibold leading-snug" style={{ fontFamily: "var(--font-display)" }}>
                                      {q.question}
                                    </p>
                                    <div className="mt-4 space-y-2">
                                      {q.options.map((opt, oi) => {
                                        const isSel = ans?.selected === oi;
                                        const isCorrect = oi === q.correctAnswer;
                                        let cls = "border-border bg-background hover:bg-secondary";
                                        let badge = "bg-muted text-muted-foreground";
                                        if (disabled) {
                                          if (isCorrect) {
                                            cls = "border-success/40 bg-success/10";
                                            badge = "bg-success text-emerald-50";
                                          } else if (isSel) {
                                            cls = "border-destructive/40 bg-destructive/10";
                                            badge = "bg-destructive text-red-50";
                                          } else {
                                            cls = "border-border bg-background opacity-60";
                                          }
                                        }
                                        return (
                                          <button
                                            key={oi}
                                            disabled={disabled}
                                            onClick={() => handleQuizSelect(quizIndex, oi)}
                                            className={`flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors ${cls} ${disabled ? "cursor-not-allowed" : "cursor-pointer"}`}
                                          >
                                            <span className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg mono text-xs font-bold ${badge}`}>
                                              {String.fromCharCode(65 + oi)}
                                            </span>
                                            <span className="flex-1 text-sm leading-snug">{opt}</span>
                                            {disabled && isCorrect && <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
                                            {disabled && isSel && !isCorrect && <XCircle className="h-4 w-4 text-red-600" />}
                                          </button>
                                        );
                                      })}
                                    </div>
                                    {ans && (
                                      <p className={`mt-3 rounded-lg border px-3 py-2 text-xs font-medium ${ans.correct ? "border-success/20 bg-success/10 text-emerald-700" : "border-warning/20 bg-warning/10 text-amber-700"}`}>
                                        {ans.correct ? "Correct — grounded to your doc." : `Answer ${String.fromCharCode(65 + q.correctAnswer)} is correct.`}
                                      </p>
                                    )}
                                  </CardContent>
                                </Card>
                              );
                            })()}
                            <div className="flex items-center justify-between">
                              <Button variant="outline" size="sm" className="rounded-lg" disabled={quizIndex === 0} onClick={() => setQuizIndex((n) => Math.max(0, n - 1))}>
                                <ChevronLeft className="h-4 w-4" /> Prev
                              </Button>
                              <span className="mono text-xs text-muted-foreground">{Object.keys(selectedQuiz).length}/{totalQuiz} answered</span>
                              <Button variant="outline" size="sm" className="rounded-lg" disabled={quizIndex >= totalQuiz - 1} onClick={() => setQuizIndex((n) => Math.min(totalQuiz - 1, n + 1))}>
                                Next <ChevronRight className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        ) : (
                          emptyCard(Layers, "No quiz yet", "Grounded generation pending.")
                        )}
                      </div>
                    )}

                    {mode === "review" && (
                      <div>
                        <div className={`${surface} mb-3 px-4 py-3`}>{sectionTitle("Review · spaced")}</div>
                        {reviewLoading ? (
                          <Card className="rounded-3xl border-border bg-card shadow-none">
                            <CardContent className="flex justify-center py-10">
                              <Loader2 className="h-5 w-5 animate-spin text-primary" />
                            </CardContent>
                          </Card>
                        ) : dueCards.length ? (
                          <div className="rounded-3xl border border-border bg-card overflow-hidden">
                            <ReviewSession cards={dueCards} onComplete={refreshDueCards} />
                          </div>
                        ) : (
                          emptyCard(CalendarClock, "All caught up", "No due cards.")
                        )}
                      </div>
                    )}

                    {mode === "teach" && (
                      <div>
                        <div className={`${surface} mb-3 px-4 py-3`}>{sectionTitle("Teach · Feynman")}</div>
                        <div className="rounded-3xl border border-border bg-card overflow-hidden">
                          <FeynmanMode documentId={id as string} />
                        </div>
                      </div>
                    )}

                    {mode === "adaptive" && (
                      <div>
                        <div className={`${surface} mb-3 px-4 py-3`}>{sectionTitle("AI tutor · conversation")}</div>
                        <div className="rounded-3xl border border-border bg-card overflow-hidden">
                          <AdaptiveQuiz documentId={id as string} />
                        </div>
                      </div>
                    )}

                    {mode === "3d" && (
                      <div>
                        <div className={`${surface} mb-3 px-4 py-3`}>{sectionTitle("Explore · 3D model")}</div>
                        {matchedModel ? (
                          <ThreeDExplorer modelId={matchedModel.id} />
                        ) : (
                          emptyCard(
                            FolderOpen,
                            "No 3D model for this topic yet",
                            "We matched your document against the available 3D models. Add a matching model to modelMetadata.ts to explore this subject in 3D.",
                          )
                        )}
                      </div>
                    )}
                  </motion.section>
                </AnimatePresence>
              </div>

              {/* ——— Inline source ——— */}
              <AnimatePresence>
                {showSource && (
                  <motion.div
                    initial={{ opacity: 0, x: 12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 12 }}
                    transition={{ duration: 0.22, ease: "easeOut" }}
                    className="min-w-0 lg:sticky lg:top-[180px] lg:self-start"
                  >
                    <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-[0_20px_48px_-28px_rgb(0_0_0/0.3)]">
                      <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
                        <div className="min-w-0">
                          <p className="mono text-[11px] font-bold uppercase tracking-widest text-primary">Source · inline</p>
                          <p className="truncate text-xs font-semibold leading-tight">{doc.filename}</p>
                        </div>
                        <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0 rounded-lg" onClick={() => setShowSource(false)} aria-label="Close source">
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                      <div className="flex items-center gap-2 border-b border-border bg-muted/30 px-3 py-2.5">
                        <a
                          href={`${API_BASE}/content/documents/${id}/file?token=${encodeURIComponent(user?.token || "")}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-semibold hover:bg-secondary"
                        >
                          <ExternalLink className="h-3.5 w-3.5" /> Open
                        </a>
                        <a
                          href={`${API_BASE}/content/documents/${id}/file?token=${encodeURIComponent(user?.token || "")}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground"
                        >
                          <Download className="h-3.5 w-3.5" /> Download
                        </a>
                      </div>
                      <div>
                        <DocumentViewer documentId={id as string} filename={doc.filename} token={user?.token} fileMimeType={doc.fileMimeType} />
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </main>
    </DashboardShell>
  );
}