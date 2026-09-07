/* Hallmark · pre-emit critique: P5 H5 E5 S5 R5 V5
 * Genre: atmospheric · Dashboard: glass command-center (distinct from prior dense ledger + bento)
 * Macrostructure: Floating panels + stat orbs · glass finish, aurora background
 */
"use client";

import { useState, useEffect } from "react";
import {
  FileText,
  BookOpen,
  Target,
  ArrowRight,
  Award,
Trophy,
  Zap,
  TrendingUp,
  Layers,
  ChevronRight,
  Loader2,
  CalendarClock,
  MessageSquare,
  Upload,
  Brain,
  Clock3,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "next/navigation";
import { UploadZone } from "@/components/study/upload-zone";
import { StreakDisplay } from "@/components/ui/level-badge";
import { AchievementsPanel } from "@/components/ui/achievements-panel";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { apiFetch } from "@/lib/api";
import { getGamificationStats, GamificationData } from "@/lib/gamification";
import { motion } from "framer-motion";

interface Doc {
  _id: string;
  filename: string;
  status: string;
  createdAt: string;
  quizzes: unknown[];
  flashcards: unknown[];
}

export default function Dashboard() {
  const { user } = useAuth();
  const router = useRouter();
  const [documents, setDocuments] = useState<Doc[]>([]);
  const [stats, setStats] = useState({ totalDocuments: 0, totalQuizzes: 0, totalFlashcards: 0, studyTime: 0 });
  const [gamification, setGamification] = useState<GamificationData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    (async () => {
      try {
        const [docRes, gamificationRes] = await Promise.all([
          apiFetch<{ data: Doc[] }>("/content/documents", { token: user.token }).catch(() => null),
          getGamificationStats(user.token).catch(() => null),
        ]);
        if (docRes) {
          const docs = (docRes.data || []) as Doc[];
          setDocuments(docs);
          const q = docs.reduce((s, d) => s + (d.quizzes?.length || 0), 0);
          const f = docs.reduce((s, d) => s + (d.flashcards?.length || 0), 0);
          setStats({ totalDocuments: docs.length, totalQuizzes: q, totalFlashcards: f, studyTime: Math.round(q * 2 + f * 1.5) });
        }
        if (gamificationRes) setGamification(gamificationRes);
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    })();
  }, [user]);

  const recentDocs = documents.slice(0, 5);
  const achievementsWithUnlocked =
    gamification?.allAchievements?.map((a) => ({ ...a, unlocked: gamification.achievements.some((ua) => ua.id === a.id) })) || [];

  const statItems = [
    { label: "Documents", value: stats.totalDocuments, icon: FileText },
    { label: "Quizzes", value: stats.totalQuizzes, icon: Target },
    { label: "Flashcards", value: stats.totalFlashcards, icon: BookOpen },
    { label: "Study time", value: `${stats.studyTime}m`, icon: Clock3 },
  ];

  return (
    <DashboardShell>
      <div className="relative min-h-full">
        <div className="relative">
          {/* Hero greeting — glass banner with stat orbs */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="glass relative overflow-hidden rounded-3xl p-6 sm:p-8"
          >
            <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-primary/10 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-cyan-500/10 blur-3xl" />

            <div className="relative flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="mono flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-cyan-700 dark:text-cyan-400">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-600 opacity-75 dark:bg-cyan-400" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-cyan-600 dark:bg-cyan-400" />
                  </span>
                  AI Studio · {new Date().toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })}
                </p>
                <h1 className="display-wrap mt-2 text-2xl font-bold tracking-tight sm:text-3xl" style={{ fontFamily: "var(--font-display)" }}>
                  Good to see you,{" "}
                  <span className="text-primary">{user?.name?.split(" ")[0] || "learner"}</span>
                </h1>
                <p className="mt-2 max-w-lg text-sm text-muted-foreground">
                  Upload a file to earn <span className="font-semibold text-amber-600 dark:text-amber-300">50 XP</span>, or pick up where you left off.
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                  <Button className="h-10 rounded-full bg-primary px-5 text-primary-foreground shadow-sm" onClick={() => router.push("/documents")}>
                    <Upload className="mr-2 h-4 w-4" /> Upload document
                  </Button>
                  <Button variant="outline" className="h-10 rounded-full px-5" onClick={() => router.push("/review")}>
                    <CalendarClock className="mr-2 h-4 w-4" /> Start review
                  </Button>
                </div>
              </div>

              {gamification && (
                <div className="flex shrink-0 flex-col items-end gap-2">
                  <div className="inline-flex items-center gap-2 rounded-2xl border border-border bg-card px-4 py-2.5">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                      <Award className="h-4 w-4" />
                    </span>
                    <span>
                      <span className="block text-sm font-bold leading-none">{gamification.level}</span>
                      <span className="mono text-[10px] text-muted-foreground">LEVEL</span>
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-2xl border border-border bg-card px-4 py-2 text-xs font-semibold text-muted-foreground">
                    <Trophy className="h-3.5 w-3.5 text-primary" /> {gamification.achievements.length} badges
                  </span>
                </div>
              )}
            </div>

            {/* XP bar */}
            {gamification && (
              <div className="relative mt-6">
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="mono text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Level progress</span>
                  <span className="mono text-[11px] text-primary">{gamification.xp.toLocaleString()} XP</span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-muted">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${gamification.xpProgress.progress * 100}%` }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    className="h-full rounded-full bg-primary"
                  />
                </div>
                <div className="mt-1.5 flex justify-between mono text-[11px] text-muted-foreground">
                  <span>{gamification.xpProgress.currentXP} XP</span>
                  <span>{gamification.xpProgress.requiredXP} XP to Lv {gamification.level + 1}</span>
                </div>
              </div>
            )}
          </motion.div>

          {/* Stat orbs — floating, distinct from ledger squares */}
          <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {isLoading
              ? Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-[104px] rounded-3xl" />)
              : statItems.map((k, i) => (
                  <motion.div
                    key={k.label}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.06 }}
                  >
                    <Card className="glass group h-full rounded-3xl shadow-none transition-all hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5">
                      <CardContent className="flex items-center gap-4 p-5">
                        <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-border bg-muted text-primary">
                          <k.icon className="h-5 w-5" />
                        </span>
                        <div className="min-w-0">
                          <p className="text-xl font-bold leading-none tracking-tight" style={{ fontFamily: "var(--font-display)" }}>
                            {k.value}
                          </p>
                          <p className="mt-1 mono text-[11px] font-bold uppercase tracking-widest text-muted-foreground">{k.label}</p>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
          </div>

          {/* Two-column working area */}
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
            {/* left column */}
            <div className="min-w-0 space-y-6">
              {/* Upload — floating glass panel */}
              <Card className="glass rounded-3xl shadow-none">
                <CardContent className="p-5 sm:p-6">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
                        <Brain className="h-5 w-5" />
                      </span>
                      <div>
                        <h2 className="text-sm font-semibold" style={{ fontFamily: "var(--font-display)" }}>
                          Upload a document
                        </h2>
                        <p className="text-xs text-muted-foreground">PDF · DOCX · TXT · YouTube · 10 MB max · earn 50 XP</p>
                      </div>
                    </div>
                    <span className="hidden rounded-full border border-primary/20 bg-primary/10 px-2.5 py-1 mono text-[11px] font-bold text-primary sm:inline-flex">
                      Grounded AI
                    </span>
                  </div>
                  <div className="mt-4">
                    <UploadZone />
                  </div>
                </CardContent>
              </Card>

              {/* Recent — floating glass panel */}
              <Card className="glass rounded-3xl shadow-none">
                <CardContent className="p-5 sm:p-6">
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="inline-flex items-center gap-2 text-sm font-semibold" style={{ fontFamily: "var(--font-display)" }}>
                      <Layers className="h-4 w-4 text-primary" /> Continue studying
                    </h2>
                    <Button variant="ghost" size="sm" className="h-8 rounded-full text-xs" onClick={() => router.push("/documents")}>
                      View library <ArrowRight className="ml-1 h-3 w-3" />
                    </Button>
                  </div>

                  {isLoading ? (
                    <div className="mt-4 space-y-2">
                      {Array.from({ length: 3 }).map((_, i) => (
                        <Skeleton key={i} className="h-14 rounded-2xl" />
                      ))}
                    </div>
                  ) : recentDocs.length > 0 ? (
                    <div className="mt-4 space-y-2">
                      {recentDocs.map((doc, i) => (
                        <motion.button
                          key={doc._id}
                          initial={{ opacity: 0, x: -8 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.05 }}
                          onClick={() => router.push("/documents/" + doc._id)}
                          className="group flex w-full cursor-pointer items-center gap-3 rounded-2xl border border-black/5 bg-black/[0.03] p-3 text-left transition-all hover:border-primary/30 hover:bg-black/[0.06] dark:border-white/5 dark:bg-white/5 dark:hover:bg-white/10"
                        >
                          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-black/10 bg-black/[0.03] text-muted-foreground dark:border-white/10 dark:bg-white/5">
                            <FileText className="h-4 w-4" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-medium">{doc.filename}</span>
                            <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                              <span className={`h-1.5 w-1.5 rounded-full ${doc.status === "completed" ? "bg-emerald-400" : doc.status === "processing" ? "bg-amber-400 animate-pulse" : "bg-red-400"}`} />
                              {doc.status} · {(doc.quizzes?.length || 0) + (doc.flashcards?.length || 0)} items
                            </span>
                          </span>
                          <span className="hidden items-center gap-2 sm:flex">
                            <span className="mono text-xs text-muted-foreground whitespace-nowrap">{new Date(doc.createdAt).toLocaleDateString()}</span>
                            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-black/10 bg-black/[0.03] transition-colors group-hover:bg-primary group-hover:text-white dark:border-white/10 dark:bg-white/5">
                              <ChevronRight className="h-4 w-4" />
                            </span>
                          </span>
                        </motion.button>
                      ))}
                    </div>
                  ) : (
                    <div className="mt-6 rounded-2xl border border-dashed border-black/15 bg-black/[0.03] px-6 py-12 text-center dark:border-white/15 dark:bg-white/5">
                      <FileText className="mx-auto h-8 w-8 text-muted-foreground/40" />
                      <p className="mt-2 text-sm font-medium">No documents yet</p>
                      <p className="mx-auto mt-1 max-w-sm text-xs text-muted-foreground">Upload your first file above. We&apos;ll generate summaries, quizzes, flashcards and concept cards grounded to your material.</p>
                      <Button variant="outline" size="sm" className="mt-4 rounded-full" onClick={() => router.push("/documents")}>
                        Go to library
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* right column */}
            <div className="min-w-0 space-y-6">
              {/* Quick actions — radial glass */
              }
              <Card className="glass rounded-3xl shadow-none">
                <CardContent className="p-5">
                  <h2 className="text-sm font-semibold" style={{ fontFamily: "var(--font-display)" }}>
                    Quick actions
                  </h2>
                  <div className="mt-4 grid grid-cols-3 gap-3">
                    {[
                      { label: "Library", href: "/documents", icon: FileText },
                      { label: "Review", href: "/review", icon: CalendarClock },
                      { label: "Progress", href: "/progress", icon: TrendingUp },
                      { label: "Chat", href: "/chat", icon: MessageSquare },
                      { label: "Game", href: "/gamehub", icon: Trophy },
                      { label: "Upload", href: "/documents", icon: Upload },
                    ].map((it) => (
                      <button
                        key={it.label}
                        onClick={() => router.push(it.href)}
                        className="flex flex-col items-center gap-2 rounded-2xl border border-border bg-card p-4 text-center transition-all hover:border-primary/40 hover:-translate-y-0.5 cursor-pointer"
                      >
                        <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-muted text-primary">
                          <it.icon className="h-4 w-4" />
                        </span>
                        <span className="text-xs font-semibold leading-none">{it.label}</span>
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {gamification ? (
                <>
                  {/* Streak + check-in */}
                  <Card className="glass rounded-3xl shadow-none">
                    <CardContent className="p-5">
                      <StreakDisplay streak={gamification.streak} className="mb-3" />
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">Daily check-in</span>
                        <span className={gamification.checkedInToday ? "font-bold text-emerald-600 dark:text-emerald-400 mono" : "font-bold text-amber-600 dark:text-amber-400 mono"}>
                          {gamification.checkedInToday ? "Checked in" : "Not yet"}
                        </span>
                      </div>
                      <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Zap className="h-3 w-3 text-amber-500 dark:text-amber-400" /> Use the header to check in for +10 XP daily.
                      </p>
                    </CardContent>
                  </Card>

                  {achievementsWithUnlocked.length > 0 && (
                    <Card className="glass rounded-3xl shadow-none">
                      <CardContent className="p-5">
                        <AchievementsPanel achievements={achievementsWithUnlocked} compact />
                      </CardContent>
                    </Card>
                  )}
                </>
              ) : (
                <Card className="glass rounded-3xl">
                  <CardContent className="flex items-center justify-center p-10">
                    <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
