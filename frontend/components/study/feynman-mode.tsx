"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  BrainCircuit,
  Loader2,
  Send,
  Target,
  Lightbulb,
  Sparkles,
  GraduationCap,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { recordAction } from "@/lib/gamification";
import { gradeExplanation, type FeynmanResult } from "@/lib/api";

interface FeynmanModeProps {
  documentId: string;
}

export function FeynmanMode({ documentId }: FeynmanModeProps) {
  const { user } = useAuth();
  const [explanation, setExplanation] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<FeynmanResult | null>(null);
  const [xpToast, setXpToast] = useState<string | null>(null);
  const [canRetry, setCanRetry] = useState(true);

  const handleSubmit = async () => {
    if (!explanation.trim() || loading || !canRetry) return;
    setLoading(true);
    try {
      const res = await gradeExplanation(documentId, explanation.trim(), user!.token);
      setResult(res);
      setCanRetry(false);
      try {
        await recordAction(user!.token, "CHAT_MESSAGE");
        setXpToast("+2 XP");
        setTimeout(() => setXpToast(null), 2500);
      } catch {
        // ignore
      }
    } catch (error) {
      console.error("Feynman error:", error);
      setResult({
        score: null,
        verdict: "Unable to grade",
        feedback: "Something went wrong while grading. Please try again.",
        gaps: [],
        accuracy: "Not analyzed",
        followUpQuestion: "Could you rephrase your explanation and try again?",
        nextConcepts: [],
      });
      setCanRetry(true);
    } finally {
      setLoading(false);
    }
  };

  const verdictColor = (v: string) => {
    if (v === "Excellent") return "text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-950/40 border-green-200 dark:border-green-800/50";
    if (v === "Good") return "text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800/50";
    if (v === "Needs Work") return "text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800/50";
    if (v === "Off Track") return "text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-800/50";
    return "text-muted-foreground bg-muted/40 border-border/40";
  };

  const scoreColor = (s: number | null) => {
    if (s === null) return "text-muted-foreground";
    if (s >= 80) return "text-green-600 dark:text-green-400";
    if (s >= 50) return "text-amber-600 dark:text-amber-400";
    return "text-red-600 dark:text-red-400";
  };

  const retry = () => {
    setResult(null);
    setExplanation("");
    setCanRetry(true);
  };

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

      <Card className="rounded-2xl border border-border bg-card border-border/30 overflow-hidden">
        <div className="h-1.5 w-full bg-gradient-to-r from-indigo-500 to-purple-500" />
        <CardContent className="p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800/40 flex items-center justify-center">
              <BrainCircuit className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
            </div>
            <div>
              <h3 className="font-bold text-foreground flex items-center gap-2">
                Feynman Mode
                <span className="text-[10px] uppercase tracking-widest px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800/40">
                  Teach to learn
                </span>
              </h3>
              <p className="text-xs text-muted-foreground">
                Explain the concept as if teaching someone — the AI will grade your mastery.
              </p>
            </div>
          </div>

          <textarea
            value={explanation}
            onChange={(e) => setExplanation(e.target.value)}
            placeholder="Explain the key ideas from this document in your own words, as if teaching a beginner..."
            rows={6}
            disabled={loading || !canRetry}
            className="w-full resize-none bg-background/60 border border-border rounded-2xl px-5 py-4 text-sm outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500/50 min-h-36"
          />

          <div className="flex items-center justify-between">
            <p className="text-xs text-muted-foreground/70 flex items-center gap-1.5">
              <Lightbulb className="h-3.5 w-3.5 text-amber-500" />
              Tip: The best explanations use simple language and a concrete example.
            </p>
            <Button
              variant="premium"
              onClick={handleSubmit}
              disabled={!explanation.trim() || loading || !canRetry}
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              {result ? "Re-Explain" : "Submit for Grading"}
            </Button>
          </div>
        </CardContent>
      </Card>

      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="space-y-4"
          >
            <Card className="rounded-2xl border border-border bg-card border-border/30 overflow-hidden">
              <div className="h-1.5 w-full bg-gradient-to-r from-green-400 to-emerald-500" />
              <CardContent className="p-6 space-y-5">
                <div className="flex flex-wrap items-center gap-4">
                  <div className="flex items-center gap-4">
                    <div
                      className={`w-16 h-16 rounded-2xl flex flex-col items-center justify-center border ${verdictColor(result.verdict)}`}
                    >
                      <span className={`text-2xl font-extrabold ${scoreColor(result.score)}`}>
                        {result.score ?? "—"}
                      </span>
                      {result.score !== null && (
                        <span className="text-[9px] uppercase tracking-widest font-bold opacity-70">/100</span>
                      )}
                    </div>
                    <div>
                      <p className={`font-bold text-lg ${scoreColor(result.score)}`}>{result.verdict}</p>
                      <p className="text-xs text-muted-foreground">Mastery score</p>
                    </div>
                  </div>
                </div>

                <div>
                  <p className="text-xs uppercase tracking-widest font-bold text-muted-foreground/60 mb-2 flex items-center gap-1.5">
                    <Target className="h-3.5 w-3.5" /> Feedback
                  </p>
                  <p className="text-sm text-foreground/80 leading-relaxed">{result.feedback}</p>
                </div>

                {result.gaps.length > 0 && (
                  <div>
                    <p className="text-xs uppercase tracking-widest font-bold text-muted-foreground/60 mb-2">
                      Areas to improve
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {result.gaps.map((gap, i) => (
                        <span
                          key={i}
                          className="px-3 py-1.5 rounded-full text-xs font-medium bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800/50"
                        >
                          {gap}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {result.nextConcepts.length > 0 && (
                  <div>
                    <p className="text-xs uppercase tracking-widest font-bold text-muted-foreground/60 mb-2">
                      Study next
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {result.nextConcepts.map((c, i) => (
                        <span
                          key={i}
                          className="px-3 py-1.5 rounded-full text-xs font-medium bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800/50"
                        >
                          {c}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {result.followUpQuestion && (
                  <div className="rounded-xl border border-indigo-200 dark:border-indigo-800/50 bg-indigo-50 dark:bg-indigo-950/40 p-4">
                    <p className="text-xs uppercase tracking-widest font-bold text-indigo-600 dark:text-indigo-400 mb-1.5 flex items-center gap-1.5">
                      <GraduationCap className="h-3.5 w-3.5" /> Your next challenge
                    </p>
                    <p className="text-sm font-medium text-foreground/90">{result.followUpQuestion}</p>
                  </div>
                )}

                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={retry}
                    className="text-indigo-600 dark:text-indigo-400"
                  >
                    <Sparkles className="h-4 w-4" /> Explain Again
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
