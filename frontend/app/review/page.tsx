"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/useAuth";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { ReviewSession } from "@/components/study/review-session";
import { getReviewToday, type SRSTodayResponse, type SRSFlashcard } from "@/lib/api";
import {
  CalendarClock,
  BookOpen,
  Sparkles,
  FileText,
  ArrowLeft,
} from "lucide-react";
import Link from "next/link";

export default function ReviewTodayPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [data, setData] = useState<SRSTodayResponse | null>(null);
  const [cards, setCards] = useState<SRSFlashcard[]>([]);
  const [loading, setLoading] = useState(true);
  const [started, setStarted] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (!user || authLoading) return;
    (async () => {
      try {
        const res = await getReviewToday(user.token);
        setData(res);
        setCards(res.flashcards);
      } catch {
        setErrorMsg("Failed to load your review queue");
      } finally {
        setLoading(false);
      }
    })();
  }, [user, authLoading]);

  if (authLoading || loading) {
    return (
      <DashboardShell>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
          <Skeleton className="h-8 w-56 rounded-lg" />
          <div className="grid sm:grid-cols-3 gap-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-24 rounded-2xl" />
            ))}
          </div>
          <Skeleton className="h-80 rounded-2xl" />
        </div>
      </DashboardShell>
    );
  }

  if (errorMsg || !data) {
    return (
      <DashboardShell>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 flex flex-col items-center justify-center gap-4 min-h-[60vh]">
          <p className="text-lg font-bold text-foreground">{errorMsg || "Something went wrong"}</p>
          <Link href="/dashboard">
            <Button variant="outline">
              <ArrowLeft className="h-4 w-4" /> Back to Dashboard
            </Button>
          </Link>
        </div>
      </DashboardShell>
    );
  }

  const hasCards = cards.length > 0;

  return (
    <DashboardShell>
      <main className="min-h-full bg-background">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
          <div className="flex items-center gap-4">
            <Link href="/dashboard">
              <Button variant="ghost" size="icon" className="rounded-xl shrink-0">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-extrabold text-foreground tracking-tight">
                Review Today
              </h1>
              <p className="text-sm text-muted-foreground mt-0.5">
                Spaced repetition keeps knowledge fresh — review what&apos;s due.
              </p>
            </div>
          </div>

          {/* Stats */}
          <div className="grid sm:grid-cols-3 gap-4">
            {[
              { label: "Total due", value: data.totalDue, icon: CalendarClock },
              { label: "New cards", value: data.newCount, icon: Sparkles },
              { label: "Reviews", value: data.reviewCount, icon: BookOpen },
            ].map((s) => (
              <Card key={s.label} className="rounded-2xl border border-border bg-card shadow-none transition-shadow hover:shadow-md">
                <CardContent className="p-4 flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/8 text-primary">
                    <s.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">{s.label}</p>
                    <p className="text-xl font-bold text-foreground">{s.value}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {!started ? (
            <Card className="rounded-2xl border border-border bg-card overflow-hidden">
              <div className="h-1.5 w-full bg-primary" />
              <CardContent className="p-8 sm:p-12 flex flex-col items-center text-center gap-6">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 260, damping: 18 }}
                  className="w-20 h-20 rounded-2xl gradient-brand flex items-center justify-center shadow-[0_16px_40px_-20px_oklch(0.59_0.18_270/0.4)]"
                >
                  {hasCards ? (
                    <BookOpen className="h-10 w-10 text-white" />
                  ) : (
                    <CalendarClock className="h-10 w-10 text-white" />
                  )}
                </motion.div>
                <div>
                  <h2 className="text-xl font-bold text-foreground">
                    {hasCards
                      ? `${cards.length} ${cards.length === 1 ? "card" : "cards"} ready for review`
                      : "Nothing due right now"}
                  </h2>
                  <p className="text-sm text-muted-foreground mt-2 max-w-md">
                    {hasCards
                      ? "Rate each card by how well you remembered it. The algorithm schedules the next review automatically."
                      : "You're all caught up! New flashcards become due after you review them once."}
                  </p>
                </div>
                {hasCards && (
                  <div className="flex gap-3">
                    <Button variant="premium" size="lg" onClick={() => setStarted(true)}>
                      Start Review
                    </Button>
                    <Button variant="outline" size="lg" onClick={() => router.push("/documents")}>
                      <FileText className="h-4 w-4" /> Browse Documents
                    </Button>
                  </div>
                )}
                {!hasCards && (
                  <Button variant="outline" onClick={() => router.push("/dashboard")}>
                    Go to Dashboard
                  </Button>
                )}
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              <ReviewSession
                cards={cards}
                onComplete={() => {
                  setStarted(false);
                  getReviewToday(user!.token)
                    .then((res) => {
                      setData(res);
                      setCards(res.flashcards);
                    })
                    .catch(() => {});
                }}
              />
            </div>
          )}
        </div>
      </main>
    </DashboardShell>
  );
}
