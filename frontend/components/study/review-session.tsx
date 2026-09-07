"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  RotateCw,
  CheckCircle2,
  XCircle,
  Loader2,
  Trophy,
  RefreshCcw,
  CalendarClock,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { recordAction } from "@/lib/gamification";
import {
  submitFlashcardReview,
  type SRSFlashcard,
} from "@/lib/api";

interface ReviewSessionProps {
  cards: SRSFlashcard[];
  onComplete?: (ratings: Record<string, number>) => void;
  compact?: boolean;
}

const RATINGS = [
  { value: 0, label: "Again", sub: "< 1 day", color: "red" },
  { value: 1, label: "Hard", sub: "1 day", color: "amber" },
  { value: 2, label: "Good", sub: "4 days", color: "green" },
  { value: 3, label: "Easy", sub: "1 week", color: "blue" },
] as const;

export function ReviewSession({ cards, onComplete, compact }: ReviewSessionProps) {
  const { user } = useAuth();
  const [queue] = useState<SRSFlashcard[]>(cards);
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [rating, setRating] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(cards.length === 0);
  const [ratings, setRatings] = useState<Record<string, number>>({});
  const [xpToast, setXpToast] = useState<string | null>(null);

  const current = queue[index];
  const total = queue.length;

  useEffect(() => {
    if (xpToast) {
      const t = setTimeout(() => setXpToast(null), 2500);
      return () => clearTimeout(t);
    }
  }, [xpToast]);

  if (done) {
    const count = Object.keys(ratings).length;
    const remembered = Object.values(ratings).filter((r) => r >= 2).length;
    return (
      <Card className="rounded-2xl border border-border bg-card border-border/30 overflow-hidden">
        <div className="h-1.5 w-full bg-gradient-to-r from-green-400 to-cyan-400" />
        <CardContent className="p-8 flex flex-col items-center justify-center text-center gap-4">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 260, damping: 18 }}
            className="w-16 h-16 rounded-2xl bg-gradient-to-br from-green-400 to-cyan-500 flex items-center justify-center shadow-lg shadow-green-500/30"
          >
            <Trophy className="h-8 w-8 text-white" />
          </motion.div>
          <div>
            <p className="text-xl font-bold text-foreground">Review complete!</p>
            <p className="text-sm text-muted-foreground mt-1">
              {total > 0
                ? `You reviewed ${total} ${total === 1 ? "card" : "cards"} — ${remembered} rated as remembered.`
                : "No cards due right now. Check back later."}
            </p>
            {count > 0 && (
              <p className="text-xs text-muted-foreground/70 mt-1">
                Your next review is scheduled based on how well you remembered each card.
              </p>
            )}
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => onComplete?.(ratings)}>
              Done
            </Button>
            {total > 0 && (
              <Button
                variant="premium"
                onClick={() => {
                  setDone(false);
                  setIndex(0);
                  setRevealed(false);
                  setRatings({});
                }}
              >
                <RefreshCcw className="h-4 w-4" /> Review Again
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    );
  }

  const handleReveal = () => setRevealed(true);

  const handleRating = async (value: number) => {
    if (!current || submitting || rating !== null) return;
    setSubmitting(true);
    setRating(value);

    try {
      await submitFlashcardReview(current._id, value as 0 | 1 | 2 | 3, user!.token);
      setRatings((prev) => ({ ...prev, [current._id]: value }));
      try {
        await recordAction(user!.token, "FLASHCARD_REVIEWED");
        setXpToast("+5 XP");
      } catch {
        // ignore XP errors
      }
    } catch (error) {
      console.error("Review submission failed:", error);
    } finally {
      setSubmitting(false);
      setTimeout(() => {
        if (index + 1 >= total) {
          setDone(true);
        } else {
          setIndex((i) => i + 1);
          setRevealed(false);
          setRating(null);
        }
      }, 400);
    }
  };

  return (
    <div className="space-y-5">
      {/* XP toast */}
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

      {/* Progress */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800/30 flex items-center justify-center">
            <CalendarClock className="h-4 w-4 text-purple-600 dark:text-purple-400" />
          </div>
          <div>
            <p className="text-sm font-bold text-foreground">Spaced Review</p>
            <p className="text-xs text-muted-foreground">
              Card {index + 1} of {total} ·{" "}
              {Object.keys(ratings).length} reviewed
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-2 w-24 sm:w-36 rounded-full bg-muted/60 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${((index + (revealed ? 0.5 : 0)) / total) * 100}%` }}
              transition={{ duration: 0.4 }}
              className="h-full rounded-full bg-gradient-to-r from-purple-500 to-pink-400"
            />
          </div>
          <span className="text-xs font-bold text-muted-foreground min-w-[3rem] text-right">
            {Math.round((index / total) * 100)}%
          </span>
        </div>
      </div>

      {/* Flashcard */}
      <AnimatePresence mode="wait">
        <motion.div
          key={current._id + (revealed ? "-r" : "")}
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -40 }}
          transition={{ duration: 0.25 }}
        >
          <Card
            onClick={handleReveal}
            className={`rounded-2xl border border-border bg-card cursor-pointer transition-all duration-300 overflow-hidden border-border/30 ${
              revealed
                ? "ring-1 ring-primary/25 shadow-xl shadow-primary/5"
                : "hover:shadow-lg hover:-translate-y-0.5"
            }`}
          >
            <div
              className={`h-1.5 w-full bg-gradient-to-r ${
                revealed ? "from-purple-500 to-pink-400" : "from-blue-500 to-cyan-400"
              }`}
            />
            <CardContent className={`p-8 ${compact ? "sm:p-10" : "sm:p-12"} text-center`}>
              <span className="text-[10px] uppercase tracking-widest font-bold text-muted-foreground/60">
                {revealed ? "Answer" : "Question"}
              </span>
              <p className="mt-3 text-xl sm:text-2xl font-bold text-foreground leading-snug">
                {revealed ? current.back : current.front}
              </p>
              {!revealed && (
                <p className="mt-6 text-xs text-muted-foreground/70 inline-flex items-center gap-1.5">
                  <RotateCw className="h-3.5 w-3.5" /> Click to reveal the answer
                </p>
              )}
              {revealed && current.reviewCount === 0 && (
                <p className="mt-6 text-xs text-muted-foreground/70">
                  First time seeing this card — how well did you remember it?
                </p>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </AnimatePresence>

      {/* Rating buttons */}
      <AnimatePresence>
        {revealed && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="grid grid-cols-2 sm:grid-cols-4 gap-3"
          >
            {RATINGS.map((r) => {
              const isSelected = rating === r.value;
              const colorMap = {
                red: "border-red-300 dark:border-red-800/60 bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-950/50",
                amber:
                  "border-amber-300 dark:border-amber-800/60 bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400 hover:bg-amber-100 dark:hover:bg-amber-950/50",
                green:
                  "border-green-300 dark:border-green-800/60 bg-green-50 dark:bg-green-950/30 text-green-600 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-950/50",
                blue: "border-blue-300 dark:border-blue-800/60 bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-950/50",
              } as const;
              return (
                <Button
                  key={r.value}
                  variant="outline"
                  disabled={submitting || rating !== null}
                  onClick={() => handleRating(r.value)}
                  className={`h-auto flex-col gap-0.5 py-3 rounded-2xl ${colorMap[r.color]} ${
                    isSelected ? "ring-2 ring-current" : ""
                  }`}
                >
                  <span className="text-sm font-bold flex items-center gap-1.5">
                    {r.value <= 1 ? (
                      <XCircle className="h-4 w-4" />
                    ) : (
                      <CheckCircle2 className="h-4 w-4" />
                    )}
                    {r.label}
                  </span>
                  <span className="text-[10px] opacity-70 font-medium">{r.sub}</span>
                </Button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>

      {submitting && (
        <div className="flex justify-center">
          <Loader2 className="h-5 w-5 animate-spin text-primary" />
        </div>
      )}
    </div>
  );
}
