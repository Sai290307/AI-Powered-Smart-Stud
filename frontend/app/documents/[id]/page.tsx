"use client";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/hooks/useAuth";
import { recordAction } from "@/lib/gamification";
import {
  ArrowLeft,
  Award,
  Bell,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  FileText,
  GraduationCap,
  LayoutDashboard,
  Loader2,
  LogOut,
  Settings,
  Sparkles,
  User,
  XCircle,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export default function DocumentViewPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user, isLoading: authIsLoading } = useAuth();

  interface Document {
    _id: string;
    filename: string;
    createdAt: string;
    summary?: string;
    flashcards: Array<{ front: string; back: string }>;
    quizzes: Array<{
      _id: string;
      question: string;
      options: string[];
      correctAnswer: number;
    }>;
    quizAttempt?: {
      _id: string;
      score: number;
      totalQuestions: number;
      answers: Array<{ selected: number; correct: boolean }>;
      completedAt: string;
    };
  }

  interface QuizAttempt {
    _id: string;
    score: number;
    totalQuestions: number;
    answers: Array<{ quiz: string; selected: number; correct: boolean }>;
    completedAt: string;
  }

  const [doc, setDoc] = useState<Document | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  const [flippedFlashcards, setFlippedFlashcards] = useState<Set<number>>(
    new Set(),
  );

  const [selectedQuiz, setSelectedQuiz] = useState<{
    [key: number]: { selected: number; correct: boolean };
  }>({});
  const [quizAttempt, setQuizAttempt] = useState<QuizAttempt | null>(null);
  const [savingAttempt, setSavingAttempt] = useState(false);
  const [xpToast, setXpToast] = useState<{
    message: string;
    xp: number;
  } | null>(null);
  const [flippedCount, setFlippedCount] = useState(0);

  useEffect(() => {
    if (xpToast) {
      const timer = setTimeout(() => setXpToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [xpToast]);

  useEffect(() => {
    const fetchDocumentAndAttempt = async () => {
      if (!user || authIsLoading || !id) {
        return;
      }

      try {
        setLoading(true);
        const res = await fetch(
          `http://localhost:5000/api/content/documents/${id}`,
          {
            headers: { Authorization: `Bearer ${user!.token}` },
          },
        );

        const data = await res.json();

        if (res.ok) {
          setDoc(data.data);

          if (data.data.type === "document" && data.data.quizAttempt) {
            setQuizAttempt(data.data.quizAttempt);
            const restoredQuiz: Record<
              number,
              { selected: number; correct: boolean }
            > = {};
            data.data.quizAttempt.answers.forEach(
              (ans: { selected: number; correct: boolean }, index: number) => {
                restoredQuiz[index] = {
                  selected: ans.selected,
                  correct: ans.correct,
                };
              },
            );
            setSelectedQuiz(restoredQuiz);
          }
        } else {
          setErrorMsg(data.message || "Failed to fetch document");
        }
      } catch {
        setErrorMsg("Server connection failed");
      } finally {
        setLoading(false);
      }
    };

    fetchDocumentAndAttempt();
  }, [id, user, authIsLoading]);

  const handleFlashcardFlip = async (index: number) => {
    setFlippedFlashcards((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(index)) {
        newSet.delete(index);
      } else {
        newSet.add(index);
      }
      return newSet;
    });
    // Award XP for reviewing a flashcard (once per session)
    if (!flippedFlashcards.has(index)) {
      const newCount = flippedCount + 1;
      setFlippedCount(newCount);
      if (newCount % 5 === 0) {
        try {
          const xpResult = await recordAction(
            user!.token,
            "FLASHCARD_REVIEWED",
          );
          if (xpResult) {
            setXpToast({ message: "Flashcards reviewed!", xp: 5 });
          }
        } catch (xpErr) {
          console.error("Flashcard XP error:", xpErr);
        }
      }
    }
  };

  const handleQuizSelect = (quizIndex: number, optionIndex: number) => {
    if (quizAttempt) return;
    if (selectedQuiz[quizIndex]) return;

    const quiz = doc!.quizzes[quizIndex];
    const isCorrect = optionIndex === quiz.correctAnswer;

    const newSelected = {
      ...selectedQuiz,
      [quizIndex]: {
        selected: optionIndex,
        correct: isCorrect,
      },
    };

    setSelectedQuiz(newSelected);

    const answeredCount = Object.keys(newSelected).length;
    if (answeredCount === doc!.quizzes.length) {
      saveQuizAttempt(newSelected);
    }
  };

  const saveQuizAttempt = async (
    answersState: Record<number, { selected: number; correct: boolean }>,
  ) => {
    if (savingAttempt || quizAttempt) return;

    setSavingAttempt(true);
    try {
      const score = Object.values(answersState).filter((a) => a.correct).length;
      const payload = {
        score,
        totalQuestions: doc!.quizzes.length,
        answers: doc!.quizzes.map((quiz, index: number) => ({
          quiz: quiz._id,
          selected: answersState[index]?.selected || -1,
          correct: answersState[index]?.correct || false,
        })),
      };

      const res = await fetch(
        `http://localhost:5000/api/content/documents/${id}/quiz-attempt`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${user!.token}`,
          },
          body: JSON.stringify(payload),
        },
      );

      const data = await res.json();
      if (data.success) {
        setQuizAttempt(data.data);
        // Award XP for quiz completion
        try {
          const xpResult = await recordAction(user!.token, "QUIZ_COMPLETED");
          if (xpResult) {
            setXpToast({ message: "Quiz completed!", xp: 30 });
          }
        } catch (xpErr) {
          console.error("Quiz XP award error:", xpErr);
        }
      }
    } catch (error) {
      console.error("Failed to save quiz attempt:", error);
    } finally {
      setSavingAttempt(false);
    }
  };

  const calculateScore = () => {
    if (!doc?.quizzes) return 0;
    return Object.values(selectedQuiz).filter((a) => a.correct).length;
  };

  if (authIsLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-2xl gradient-brand flex items-center justify-center shadow-lg shadow-blue-500/20 animate-pulse-glow">
            <GraduationCap className="h-6 w-6 text-white" />
          </div>
          <Loader2 className="animate-spin h-6 w-6 text-primary" />
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        {/* Skeleton Header */}
        <header className="border-b border-border/30 bg-background/80 backdrop-blur-xl sticky top-0 z-20">
          <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Skeleton className="w-9 h-9 rounded-xl" />
              <Skeleton className="w-28 h-5 rounded-lg" />
            </div>
            <div className="flex items-center gap-4">
              <Skeleton className="w-9 h-9 rounded-xl" />
              <Skeleton className="w-20 h-9 rounded-xl" />
            </div>
          </div>
        </header>

        <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
          {/* Back + Title Skeletons */}
          <div className="flex items-center gap-4">
            <Skeleton className="w-10 h-10 rounded-xl" />
            <div className="space-y-2">
              <Skeleton className="w-64 h-7 rounded-lg" />
              <Skeleton className="w-32 h-4 rounded-lg" />
            </div>
          </div>

          {/* Tabs Skeleton */}
          <div className="flex gap-2">
            <Skeleton className="h-10 w-24 rounded-xl" />
            <Skeleton className="h-10 w-28 rounded-xl" />
            <Skeleton className="h-10 w-20 rounded-xl" />
          </div>

          {/* Content Skeletons */}
          <div className="grid lg:grid-cols-2 gap-6">
            <Skeleton className="h-125 lg:h-187.5 rounded-2xl" />
            <Skeleton className="h-125 lg:h-187.5 rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  if (errorMsg === "Login required" || (!user && !authIsLoading)) {
    router.replace("/login");
    return null;
  }

  if (errorMsg) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-6">
        <div className="w-16 h-16 rounded-2xl bg-destructive/10 flex items-center justify-center">
          <XCircle className="h-8 w-8 text-destructive" />
        </div>
        <div className="text-center space-y-2">
          <p className="text-lg font-bold text-foreground">
            Failed to load document
          </p>
          <p className="text-sm text-muted-foreground">{errorMsg}</p>
        </div>
        <Link href="/documents">
          <Button variant="outline" className="rounded-xl gap-2">
            <ArrowLeft className="h-4 w-4" />
            Back to Documents
          </Button>
        </Link>
      </div>
    );
  }

  if (!doc) return null;

  const createdAt = doc.createdAt
    ? new Date(doc.createdAt).toLocaleDateString()
    : "";

  return (
    <div className="min-h-screen bg-background">
      {/* XP Toast Notification */}
      <AnimatePresence>
        {xpToast && (
          <motion.div
            initial={{ opacity: 0, y: -50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -50, scale: 0.95 }}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-50"
          >
            <div className="px-6 py-3 rounded-2xl bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-bold shadow-2xl flex items-center gap-3">
              <Zap className="h-5 w-5" />
              <span>{xpToast.message}</span>
              <span className="text-sm opacity-80">+{xpToast.xp} XP</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* Header */}
      <header className="border-b border-border/30 bg-background/80 backdrop-blur-xl sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl gradient-brand flex items-center justify-center shadow-lg shadow-blue-500/20">
              <GraduationCap className="h-5 w-5 text-white" />
            </div>
            <h1 className="text-xl font-extrabold gradient-text">AgentTube</h1>
          </div>

          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" className="rounded-xl">
              <Bell className="h-5 w-5 text-muted-foreground" />
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="rounded-xl flex items-center gap-2"
                >
                  <div className="w-8 h-8 rounded-lg gradient-brand flex items-center justify-center">
                    <span className="text-white font-bold text-sm">
                      {user?.name?.charAt(0) || "U"}
                    </span>
                  </div>
                  <span className="hidden md:block text-sm font-medium text-foreground">
                    {user?.name || "User"}
                  </span>
                </Button>
              </DropdownMenuTrigger>

              <DropdownMenuContent
                align="end"
                className="w-48 glass border-border/30"
              >
                <DropdownMenuItem
                  onSelect={() => router.push("/profile")}
                  className="rounded-lg"
                >
                  <User className="mr-2 h-4 w-4" />
                  Profile
                </DropdownMenuItem>
                <DropdownMenuItem
                  onSelect={() => router.push("/settings")}
                  className="rounded-lg"
                >
                  <Settings className="mr-2 h-4 w-4" />
                  Settings
                </DropdownMenuItem>
                <DropdownMenuItem className="rounded-lg text-destructive">
                  <LogOut className="mr-2 h-4 w-4" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        {/* Back + Title + Metadata */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="flex items-start gap-4"
        >
          <Link href="/documents">
            <Button variant="ghost" size="icon" className="rounded-xl shrink-0">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl font-bold text-foreground truncate">
                {doc.filename}
              </h1>
              <Badge
                variant="outline"
                className="rounded-full text-xs font-semibold px-3 py-1 border-primary/20 text-primary bg-primary/5"
              >
                <FileText className="h-3 w-3 mr-1" />
                Document
              </Badge>
            </div>
            <div className="flex items-center gap-3 mt-1.5 text-sm text-muted-foreground">
              <span>Uploaded {createdAt}</span>
              <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
              <span>{doc.flashcards?.length || 0} flashcards</span>
              <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
              <span>{doc.quizzes?.length || 0} quiz questions</span>
            </div>
          </div>
        </motion.div>

        <Tabs defaultValue="summary" className="space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
          >
            <TabsList className="bg-muted/50 border border-border/30 rounded-xl p-1 h-11">
              <TabsTrigger
                value="summary"
                className="rounded-lg gap-2 data-[state=active]:shadow-sm"
              >
                <FileText className="h-4 w-4" />
                Summary
              </TabsTrigger>
              <TabsTrigger
                value="flashcards"
                className="rounded-lg gap-2 data-[state=active]:shadow-sm"
              >
                <BookOpen className="h-4 w-4" />
                Flashcards
                {doc.flashcards?.length > 0 && (
                  <span className="ml-1 text-xs bg-muted-foreground/10 px-1.5 py-0.5 rounded-full">
                    {doc.flashcards.length}
                  </span>
                )}
              </TabsTrigger>
              <TabsTrigger
                value="quiz"
                className="rounded-lg gap-2 data-[state=active]:shadow-sm"
              >
                <LayoutDashboard className="h-4 w-4" />
                Quiz
                {doc.quizzes?.length > 0 && (
                  <span className="ml-1 text-xs bg-muted-foreground/10 px-1.5 py-0.5 rounded-full">
                    {doc.quizzes.length}
                  </span>
                )}
              </TabsTrigger>
            </TabsList>
          </motion.div>

          {/* ==================== SUMMARY TAB ==================== */}
          <TabsContent value="summary">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.15 }}
              className="grid lg:grid-cols-2 gap-6"
            >
              <Card className="glass-card rounded-2xl overflow-hidden border-border/30 group">
                <CardHeader className="border-b border-border/20 bg-gradient-to-r from-primary/[0.03] to-transparent pb-4">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <div className="w-8 h-8 rounded-lg gradient-brand flex items-center justify-center shadow-sm">
                      <FileText className="h-4 w-4 text-white" />
                    </div>
                    PDF Document
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <iframe
                    src={`http://localhost:5000/api/content/documents/${id}/file?token=${user?.token}#toolbar=0`}
                    className="w-full h-[500px] lg:h-[750px]"
                    title="PDF"
                  />
                </CardContent>
              </Card>

              <Card className="glass-card rounded-2xl border-border/30 flex flex-col overflow-hidden">
                <CardHeader className="border-b border-border/20 bg-gradient-to-r from-primary/[0.03] to-transparent pb-4">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <div className="w-8 h-8 rounded-lg gradient-brand flex items-center justify-center shadow-sm">
                      <Sparkles className="h-4 w-4 text-white" />
                    </div>
                    AI Summary
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex-1 overflow-y-auto p-6 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-muted-foreground/20 [&::-webkit-scrollbar-track]:bg-transparent">
                  {doc.summary ? (
                    <div className="prose prose-sm dark:prose-invert max-w-none prose-headings:text-foreground prose-p:text-foreground/80 prose-a:text-primary prose-strong:text-foreground">
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>
                        {doc.summary}
                      </ReactMarkdown>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full text-center py-12">
                      <div className="w-12 h-12 rounded-xl bg-muted/50 flex items-center justify-center mb-4">
                        <Sparkles className="h-6 w-6 text-muted-foreground/50" />
                      </div>
                      <p className="text-muted-foreground text-sm font-medium">
                        No summary generated yet
                      </p>
                      <p className="text-muted-foreground/60 text-xs mt-1">
                        AI summary will appear here once processed
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          </TabsContent>

          {/* ==================== FLASHCARDS TAB ==================== */}
          <TabsContent value="flashcards">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="space-y-6"
            >
              {/* Flashcard Progress Header */}
              {doc.flashcards?.length > 0 && (
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800/30 flex items-center justify-center">
                      <BookOpen className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-foreground">
                        Flashcards Review
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {flippedCount} / {doc.flashcards.length} reviewed this
                        session
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-28 rounded-full bg-muted/60 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{
                          width: `${(flippedCount / doc.flashcards.length) * 100}%`,
                        }}
                        transition={{ duration: 0.5, ease: "easeOut" }}
                        className="h-full rounded-full bg-gradient-to-r from-purple-500 to-pink-400"
                      />
                    </div>
                    <span className="text-xs font-bold text-muted-foreground min-w-[3rem] text-right">
                      {Math.round((flippedCount / doc.flashcards.length) * 100)}
                      %
                    </span>
                  </div>
                </div>
              )}

              {/* Flashcard Grid */}
              {doc.flashcards?.length > 0 ? (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {doc.flashcards.map((card, i) => {
                    const flipped = flippedFlashcards.has(i);
                    return (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3, delay: i * 0.05 }}
                      >
                        <Card
                          onClick={() => handleFlashcardFlip(i)}
                          className={`glass-card rounded-2xl cursor-pointer transition-all duration-300 overflow-hidden group border-border/30 ${
                            flipped
                              ? "shadow-xl shadow-primary/5 ring-1 ring-primary/20"
                              : "hover:shadow-lg hover:-translate-y-1"
                          }`}
                        >
                          {/* Accent bar */}
                          <div
                            className={`h-1.5 w-full bg-gradient-to-r ${
                              flipped
                                ? "from-purple-500 to-pink-400"
                                : "from-blue-500 to-cyan-400"
                            }`}
                          />

                          <CardContent className="p-5 space-y-4">
                            {/* Tag */}
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] uppercase tracking-widest font-bold text-muted-foreground/60">
                                {flipped ? "Definition" : "Concept"}
                              </span>
                              <div
                                className={`w-6 h-6 rounded-md flex items-center justify-center transition-colors ${
                                  flipped
                                    ? "bg-purple-100 dark:bg-purple-900/40 text-purple-600 dark:text-purple-400"
                                    : "bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400"
                                }`}
                              >
                                {flipped ? (
                                  <ChevronRight className="h-3.5 w-3.5 rotate-180" />
                                ) : (
                                  <Zap className="h-3.5 w-3.5" />
                                )}
                              </div>
                            </div>

                            {/* Front */}
                            <p className="font-semibold text-base text-foreground leading-relaxed">
                              {card.front}
                            </p>

                            {/* Back (revealed) */}
                            <AnimatePresence>
                              {flipped && (
                                <motion.div
                                  initial={{ opacity: 0, height: 0 }}
                                  animate={{ opacity: 1, height: "auto" }}
                                  exit={{ opacity: 0, height: 0 }}
                                  transition={{
                                    duration: 0.25,
                                    ease: "easeInOut",
                                  }}
                                  className="overflow-hidden"
                                >
                                  <div className="pt-3 border-t border-border/20">
                                    <p className="text-sm text-foreground/70 leading-relaxed">
                                      {card.back}
                                    </p>
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>

                            {/* Flip hint */}
                            <p className="text-[10px] text-muted-foreground/40 text-center pt-1">
                              {flipped ? "Click to hide" : "Click to reveal"}
                            </p>
                          </CardContent>
                        </Card>
                      </motion.div>
                    );
                  })}
                </div>
              ) : (
                <Card className="glass-card rounded-2xl border-border/30">
                  <CardContent className="flex flex-col items-center justify-center py-16">
                    <div className="w-14 h-14 rounded-xl bg-muted/50 flex items-center justify-center mb-4">
                      <BookOpen className="h-7 w-7 text-muted-foreground/50" />
                    </div>
                    <p className="text-muted-foreground font-medium">
                      No flashcards yet
                    </p>
                    <p className="text-muted-foreground/60 text-xs mt-1">
                      Flashcards will be generated after processing
                    </p>
                  </CardContent>
                </Card>
              )}
            </motion.div>
          </TabsContent>

          {/* ==================== QUIZ TAB ==================== */}
          <TabsContent value="quiz">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="space-y-6"
            >
              {/* Quiz Attempt Banner */}
              {quizAttempt && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="rounded-2xl bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950/30 dark:to-emerald-950/30 border border-green-200 dark:border-green-800/30 p-6"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-green-100 dark:bg-green-900/40 flex items-center justify-center">
                        <CheckCircle2 className="h-6 w-6 text-green-600 dark:text-green-400" />
                      </div>
                      <div>
                        <p className="font-bold text-foreground text-lg">
                          Quiz Completed
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Completed on{" "}
                          {new Date(quizAttempt.completedAt).toLocaleDateString(
                            "en-US",
                            {
                              weekday: "short",
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            },
                          )}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-green-100 dark:bg-green-900/40">
                      <Award className="h-5 w-5 text-green-600 dark:text-green-400" />
                      <span className="text-xl font-bold text-green-600 dark:text-green-400">
                        {quizAttempt.score}/{quizAttempt.totalQuestions}
                      </span>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Score Display */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/30 flex items-center justify-center">
                    <LayoutDashboard className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-foreground">
                      Quiz Questions
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Answer all to complete
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/5 border border-primary/20">
                  <Zap className="h-4 w-4 text-primary" />
                  <span className="text-sm font-bold text-primary">
                    {calculateScore()} / {doc.quizzes?.length || 0}
                  </span>
                  {savingAttempt && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground ml-1" />
                  )}
                </div>
              </div>

              {/* Quiz Cards */}
              {doc.quizzes?.length > 0 ? (
                <div className="space-y-5">
                  {doc.quizzes.map((quiz, i) => {
                    const answer = selectedQuiz[i];
                    const answered = !!answer;
                    const isAttempted = !!quizAttempt;

                    return (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3, delay: i * 0.05 }}
                      >
                        <Card
                          className={`glass-card rounded-2xl border-border/30 overflow-hidden transition-all duration-300 ${
                            answered
                              ? answer.correct
                                ? "ring-1 ring-green-500/30 shadow-lg shadow-green-500/5"
                                : "ring-1 ring-red-500/30 shadow-lg shadow-red-500/5"
                              : "hover:shadow-md"
                          }`}
                        >
                          {/* Accent top bar */}
                          <div
                            className={`h-1 w-full ${
                              answered
                                ? answer.correct
                                  ? "bg-gradient-to-r from-green-400 to-emerald-400"
                                  : "bg-gradient-to-r from-red-400 to-rose-400"
                                : "bg-gradient-to-r from-blue-400 to-cyan-400"
                            }`}
                          />

                          <CardContent className="p-5 space-y-4">
                            {/* Question Header */}
                            <div className="flex items-start gap-3">
                              <div
                                className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold shrink-0 ${
                                  answered
                                    ? answer.correct
                                      ? "bg-green-100 dark:bg-green-900/40 text-green-600 dark:text-green-400"
                                      : "bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400"
                                    : "bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400"
                                }`}
                              >
                                {i + 1}
                              </div>
                              <p className="font-semibold text-base text-foreground leading-relaxed pt-0.5">
                                {quiz.question}
                              </p>
                            </div>

                            {/* Options */}
                            <div className="space-y-2 pl-11">
                              {quiz.options.map((option, index) => {
                                const isSelected = answer?.selected === index;
                                const isCorrect = index === quiz.correctAnswer;
                                const disabled = answered || isAttempted;

                                let optionStyle =
                                  "border-border/30 bg-background/50 hover:bg-accent/10 hover:border-accent/30";
                                let indicator = null;

                                if (disabled) {
                                  if (isCorrect) {
                                    optionStyle =
                                      "border-green-400/60 bg-green-50/80 dark:bg-green-900/20 dark:border-green-700/50 shadow-sm";
                                    indicator = (
                                      <div className="w-5 h-5 rounded-full bg-green-500 flex items-center justify-center">
                                        <CheckCircle2 className="h-3 w-3 text-white" />
                                      </div>
                                    );
                                  } else if (isSelected && !isCorrect) {
                                    optionStyle =
                                      "border-red-400/60 bg-red-50/80 dark:bg-red-900/20 dark:border-red-700/50 shadow-sm";
                                    indicator = (
                                      <div className="w-5 h-5 rounded-full bg-red-500 flex items-center justify-center">
                                        <XCircle className="h-3 w-3 text-white" />
                                      </div>
                                    );
                                  } else {
                                    optionStyle =
                                      "border-border/20 bg-muted/20 opacity-60";
                                  }
                                }

                                return (
                                  <div
                                    key={index}
                                    onClick={() =>
                                      !disabled && handleQuizSelect(i, index)
                                    }
                                    className={`flex items-center gap-3 p-3 rounded-xl border transition-all duration-200 cursor-pointer ${optionStyle} ${!disabled ? "active:scale-[0.99]" : "cursor-not-allowed"}`}
                                  >
                                    <div
                                      className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${
                                        disabled && isCorrect
                                          ? "bg-green-200 dark:bg-green-800/60 text-green-700 dark:text-green-300"
                                          : disabled && isSelected && !isCorrect
                                            ? "bg-red-200 dark:bg-red-800/60 text-red-700 dark:text-red-300"
                                            : "bg-muted/40 text-muted-foreground"
                                      }`}
                                    >
                                      {String.fromCharCode(65 + index)}
                                    </div>
                                    <span
                                      className={`text-sm flex-1 ${
                                        disabled && isCorrect
                                          ? "text-green-700 dark:text-green-300 font-medium"
                                          : disabled && isSelected && !isCorrect
                                            ? "text-red-700 dark:text-red-300 font-medium"
                                            : "text-foreground/80"
                                      }`}
                                    >
                                      {option}
                                    </span>
                                    {indicator}
                                  </div>
                                );
                              })}
                            </div>
                          </CardContent>
                        </Card>
                      </motion.div>
                    );
                  })}
                </div>
              ) : (
                <Card className="glass-card rounded-2xl border-border/30">
                  <CardContent className="flex flex-col items-center justify-center py-16">
                    <div className="w-14 h-14 rounded-xl bg-muted/50 flex items-center justify-center mb-4">
                      <LayoutDashboard className="h-7 w-7 text-muted-foreground/50" />
                    </div>
                    <p className="text-muted-foreground font-medium">
                      No quiz questions yet
                    </p>
                    <p className="text-muted-foreground/60 text-xs mt-1">
                      Quiz will be generated after processing
                    </p>
                  </CardContent>
                </Card>
              )}
            </motion.div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
