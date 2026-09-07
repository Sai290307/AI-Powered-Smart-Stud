"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  BrainCircuit,
  Loader2,
  Zap,
  Target,
  TrendingUp,
  TrendingDown,
  CheckCircle2,
  XCircle,
  Trophy,
  RotateCcw,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { recordAction } from "@/lib/gamification";
import {
  getAdaptiveQuestion,
  type AdaptiveQuestion,
  type AdaptiveHistoryEntry,
} from "@/lib/api";

interface AdaptiveQuizProps {
  documentId: string;
}

const MAX_QUESTIONS = 5;
const DIFFICULTY_ORDER = ["easy", "medium", "hard"] as const;

export function AdaptiveQuiz({ documentId }: AdaptiveQuizProps) {
  const { user } = useAuth();
  const [question, setQuestion] = useState<AdaptiveQuestion | null>(null);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const [answered, setAnswered] = useState(false);
  const [history, setHistory] = useState<AdaptiveHistoryEntry[]>([]);
  const [questionNum, setQuestionNum] = useState(1);
  const [score, setScore] = useState(0);
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const [xpToast, setXpToast] = useState<string | null>(null);

  const difficultyIndex = (d: string) => {
    const idx = DIFFICULTY_ORDER.indexOf(d as (typeof DIFFICULTY_ORDER)[number]);
    return idx < 0 ? 0 : idx;
  };
  const currentDifficulty: (typeof DIFFICULTY_ORDER)[number] =
    DIFFICULTY_ORDER[difficultyIndex(question?.difficulty ?? "easy")];

  const loadQuestion = useCallback(
    async (hist: AdaptiveHistoryEntry[], difficulty: string) => {
      setLoading(true);
      setSelected(null);
      setAnswered(false);
      try {
        const q = await getAdaptiveQuestion(documentId, hist, difficulty, user!.token);
        setQuestion(q);
      } catch (error) {
        console.error("Adaptive quiz error:", error);
        setQuestion({
          question: "Sorry, I couldn't generate a question right now. Please try again.",
          options: [],
          correctAnswer: -1,
          explanation: "",
          difficulty: difficulty as AdaptiveQuestion["difficulty"],
        });
      } finally {
        setLoading(false);
      }
    },
    [documentId, user],
  );

  const start = () => {
    setStarted(true);
    setHistory([]);
    setScore(0);
    setQuestionNum(1);
    setFinished(false);
    loadQuestion([], "easy");
  };

  const handleSelect = async (index: number) => {
    if (answered || !question) return;
    const correct = question.correctAnswer === index;
    setSelected(index);
    setAnswered(true);
    setScore((s) => s + (correct ? 1 : 0));

    try {
      await recordAction(user!.token, "QUIZ_COMPLETED");
      setXpToast("+30 XP");
      setTimeout(() => setXpToast(null), 2500);
    } catch {
      // ignore
    }
  };

  const computeNextDifficulty = (newHistory: AdaptiveHistoryEntry[], correct: boolean) => {
    const lastTwo = newHistory.slice(-2);
    if (correct && lastTwo.length === 2 && lastTwo.every((h) => h.correct)) {
      return "hard";
    }
    if (!correct) return "easy";
    return lastTwo.length === 2 && lastTwo.some((h) => !h.correct) ? "medium" : currentDifficulty;
  };

  const nextQuestion = () => {
    if (!question) return;
    const correct = selected === question.correctAnswer;
    const newEntry: AdaptiveHistoryEntry = {
      question: question.question,
      userAnswer: question.options[selected ?? 0] ?? "—",
      correct,
      difficulty: question.difficulty,
    };
    const newHistory = [...history, newEntry];
    setHistory(newHistory);
    setQuestionNum((n) => n + 1);

    const nextDiff = computeNextDifficulty(newHistory, correct);

    if (questionNum >= MAX_QUESTIONS) {
      setFinished(true);
    } else {
      loadQuestion(newHistory, nextDiff);
    }
  };

  const difficultyBadge = (d: string) => {
    const map: Record<string, string> = {
      easy: "bg-green-50 dark:bg-green-950/40 text-green-600 dark:text-green-400 border-green-200 dark:border-green-800/50",
      medium:
        "bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-800/50",
      hard: "bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 border-red-200 dark:border-red-800/50",
    };
    return map[d] || map.medium;
  };

  if (!started) {
    return (
      <Card className="rounded-2xl border border-border bg-card border-border/30 overflow-hidden">
        <div className="h-1.5 w-full bg-gradient-to-r from-amber-500 to-orange-500" />
        <CardContent className="p-8 sm:p-12 flex flex-col items-center text-center gap-5">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 260, damping: 18 }}
            className="w-20 h-20 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-xl shadow-orange-500/30"
          >
            <BrainCircuit className="h-10 w-10 text-white" />
          </motion.div>
          <div>
            <h2 className="text-xl font-bold text-foreground">Adaptive Quiz</h2>
            <p className="text-sm text-muted-foreground mt-2 max-w-md">
              A conversational quiz that adapts to your level. Answer correctly to get harder
              questions, miss one and it pulls back to reinforce the basics. {MAX_QUESTIONS} questions per round.
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="premium" size="lg" onClick={start}>
              <Zap className="h-4 w-4" /> Start Quiz
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (finished) {
    return (
      <Card className="rounded-2xl border border-border bg-card border-border/30 overflow-hidden">
        <div className="h-1.5 w-full bg-gradient-to-r from-green-400 to-emerald-500" />
        <CardContent className="p-8 sm:p-12 flex flex-col items-center text-center gap-5">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 260, damping: 18 }}
            className="w-20 h-20 rounded-2xl bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center shadow-xl shadow-green-500/30"
          >
            <Trophy className="h-10 w-10 text-white" />
          </motion.div>
          <div>
            <h2 className="text-2xl font-extrabold text-foreground">
              {score}/{MAX_QUESTIONS}
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              {score === MAX_QUESTIONS
                ? "Perfect score! You've mastered this material."
                : score >= 3
                  ? "Great job! Keep reviewing to strengthen your understanding."
                  : "Good effort — try the easy questions again to build a stronger foundation."}
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="premium" onClick={start}>
              <RotateCcw className="h-4 w-4" /> Play Again
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-5">
      <AnimatePresence>
        {xpToast && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-gradient-to-r from-blue-500 to-cyan-500 text-white text-sm font-bold shadow-lg"
          >
            {xpToast}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/30 flex items-center justify-center">
            <BrainCircuit className="h-4 w-4 text-amber-600 dark:text-amber-400" />
          </div>
          <div>
            <p className="text-sm font-bold text-foreground">
              Question {questionNum} of {MAX_QUESTIONS}
            </p>
            <p className="text-xs text-muted-foreground">
              Score: {score} · Streak:{" "}
              {history.slice(-2).filter((h) => h.correct).length} in a row
            </p>
          </div>
        </div>
        {question && (
          <div className="flex items-center gap-2">
            {question.difficulty === "hard" ? (
              <TrendingUp className="h-4 w-4 text-red-500" />
            ) : question.difficulty === "easy" ? (
              <TrendingDown className="h-4 w-4 text-green-500" />
            ) : (
              <Target className="h-4 w-4 text-amber-500" />
            )}
            <span
              className={`px-2.5 py-1 rounded-full text-[10px] uppercase tracking-widest font-bold border ${difficultyBadge(question.difficulty)}`}
            >
              {question.difficulty}
            </span>
          </div>
        )}
      </div>

      {/* Question */}
      <Card className="rounded-2xl border border-border bg-card border-border/30 overflow-hidden">
        <div className="h-1.5 w-full bg-gradient-to-r from-amber-500 to-orange-500" />
        <CardContent className="p-6 space-y-5">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-12 gap-3">
              <Loader2 className="h-8 w-8 animate-spin text-amber-500" />
              <p className="text-sm text-muted-foreground">
                Crafting your next question...
              </p>
            </div>
          ) : question && question.options.length > 0 ? (
            <>
              <p className="text-lg font-bold text-foreground leading-snug">
                {question.question}
              </p>
              <div className="space-y-2.5">
                {question.options.map((option, i) => {
                  const isCorrect = question.correctAnswer === i;
                  const isSelected = selected === i;
                  let style =
                    "border-border/30 bg-background/50 hover:bg-accent/10 hover:border-accent/30";
                  let indicator = null;
                  if (answered) {
                    if (isCorrect) {
                      style =
                        "border-green-400/60 bg-green-50/80 dark:bg-green-900/20 dark:border-green-700/50 shadow-sm";
                      indicator = (
                        <CheckCircle2 className="h-5 w-5 text-green-500" />
                      );
                    } else if (isSelected) {
                      style =
                        "border-red-400/60 bg-red-50/80 dark:bg-red-900/20 dark:border-red-700/50 shadow-sm";
                      indicator = <XCircle className="h-5 w-5 text-red-500" />;
                    } else {
                      style = "border-border/20 bg-muted/20 opacity-60";
                    }
                  }
                  return (
                    <div
                      key={i}
                      onClick={() => !answered && handleSelect(i)}
                      className={`flex items-center gap-3 p-3.5 rounded-xl border transition-all duration-200 ${style} ${
                        !answered ? "cursor-pointer active:scale-[0.99]" : ""
                      }`}
                    >
                      <div
                        className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${
                          answered && isCorrect
                            ? "bg-green-200 dark:bg-green-800/60 text-green-700 dark:text-green-300"
                            : answered && isSelected
                              ? "bg-red-200 dark:bg-red-800/60 text-red-700 dark:text-red-300"
                              : "bg-muted/40 text-muted-foreground"
                        }`}
                      >
                        {String.fromCharCode(65 + i)}
                      </div>
                      <span
                        className={`text-sm flex-1 ${
                          answered && isCorrect
                            ? "text-green-700 dark:text-green-300 font-medium"
                            : answered && isSelected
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
            </>
          ) : (
            <div className="py-12 text-center">
              <p className="text-sm text-foreground/80">{question?.question}</p>
              <Button
                variant="outline"
                className="mt-4"
                onClick={() => loadQuestion(history, currentDifficulty)}
              >
                <RotateCcw className="h-4 w-4" /> Try Again
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Feedback + Next */}
      <AnimatePresence>
        {answered && question && question.options.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-3"
          >
            <div
              className={`rounded-2xl border p-4 ${
                selected === question.correctAnswer
                  ? "border-green-200 dark:border-green-800/50 bg-green-50 dark:bg-green-950/30"
                  : "border-red-200 dark:border-red-800/50 bg-red-50 dark:bg-red-950/30"
              }`}
            >
              <p className="text-sm font-bold flex items-center gap-2 mb-1">
                {selected === question.correctAnswer ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />
                    <span className="text-green-700 dark:text-green-300">Correct!</span>
                  </>
                ) : (
                  <>
                    <XCircle className="h-4 w-4 text-red-600 dark:text-red-400" />
                    <span className="text-red-700 dark:text-red-300">
                      Not quite — the answer is {String.fromCharCode(65 + question.correctAnswer)}
                    </span>
                  </>
                )}
              </p>
              {question.explanation && (
                <p className="text-sm text-foreground/70">{question.explanation}</p>
              )}
            </div>
            <div className="flex justify-end">
              <Button variant="premium" onClick={nextQuestion} disabled={loading}>
                {questionNum >= MAX_QUESTIONS ? "See Results" : "Next Question"}
                <Target className="h-4 w-4" />
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
