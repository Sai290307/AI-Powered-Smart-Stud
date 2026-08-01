"use client";

import { useState, useEffect } from "react";
import {
  BookOpen,
  FileText,
  Clock,
  Target,
  ArrowRight,
  Sparkles,
  Award,
  Trophy,
  Zap,
  TrendingUp,
  FolderPlus,
  Layers,
  ChevronRight,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "next/navigation";
import { UploadZone } from "@/components/study/upload-zone";
import { LevelBadge, StreakDisplay } from "@/components/ui/level-badge";
import { AchievementsPanel } from "@/components/ui/achievements-panel";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { apiFetch } from "@/lib/api";
import { getGamificationStats, GamificationData } from "@/lib/gamification";
import { motion, AnimatePresence } from "framer-motion";

interface Document {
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
  const [documents, setDocuments] = useState<Document[]>([]);
  const [stats, setStats] = useState({
    totalDocuments: 0,
    totalQuizzes: 0,
    totalFlashcards: 0,
    studyTime: 0,
  });
  const [gamification, setGamification] = useState<GamificationData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    (async () => {
      try {
        const [docRes, gamificationRes] = await Promise.all([
          apiFetch<{ data: Document[] }>("/content/documents", {
            token: user.token,
          }).catch(() => null),
          getGamificationStats(user.token).catch(() => null),
        ]);

        if (docRes) {
          const docs = (docRes.data || []) as Document[];
          setDocuments(docs);
          const q = docs.reduce((s: number, d: Document) => s + (d.quizzes?.length || 0), 0);
          const f = docs.reduce((s: number, d: Document) => s + (d.flashcards?.length || 0), 0);
          setStats({
            totalDocuments: docs.length,
            totalQuizzes: q,
            totalFlashcards: f,
            studyTime: Math.round(q * 2 + f * 1.5),
          });
        }

        if (gamificationRes) setGamification(gamificationRes);
      } catch (error) {
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    })();
  }, [user]);

  const recentDocs = documents.slice(0, 5);
  const achievementsWithUnlocked =
    gamification?.allAchievements?.map((a) => ({
      ...a,
      unlocked: gamification.achievements.some((ua) => ua.id === a.id),
    })) || [];

  return (
    <DashboardShell>
      <main className="bg-aurora min-h-full">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
          {/* Greeting */}
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight">
                Welcome back,{" "}
                <span className="gradient-text">
                  {user?.name?.split(" ")[0] || "learner"}
                </span>
              </h1>
              <p className="text-sm text-muted-foreground mt-1">
                Continue your learning journey — you&apos;re doing great.
              </p>
            </div>
            {gamification && (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800/30">
                  <Award className="w-4 h-4 text-blue-500" />
                  <span className="text-sm font-bold text-blue-600 dark:text-blue-400">
                    Level {gamification.level}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {gamification.xp.toLocaleString()} XP
                  </span>
                </div>
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800/30">
                  <Trophy className="w-4 h-4 text-purple-500" />
                  <span className="text-sm font-bold text-purple-600 dark:text-purple-400">
                    {gamification.achievements.length} Achievements
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
            {isLoading
              ? Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-20 rounded-2xl" />
                ))
              : (
                  [
                    {
                      label: "Documents",
                      value: stats.totalDocuments,
                      icon: FileText,
                      color: "text-blue-600",
                      bg: "bg-blue-50 dark:bg-blue-950/40",
                    },
                    {
                      label: "Quizzes",
                      value: stats.totalQuizzes,
                      icon: Target,
                      color: "text-emerald-600",
                      bg: "bg-emerald-50 dark:bg-emerald-950/40",
                    },
                    {
                      label: "Flashcards",
                      value: stats.totalFlashcards,
                      icon: BookOpen,
                      color: "text-purple-600",
                      bg: "bg-purple-50 dark:bg-purple-950/40",
                    },
                    {
                      label: "Study Time",
                      value: stats.studyTime + "m",
                      icon: Clock,
                      color: "text-orange-600",
                      bg: "bg-orange-50 dark:bg-orange-950/40",
                    },
                  ] as const
                ).map((s) => (
                  <Card key={s.label} className="rounded-2xl border border-border/40 shadow-soft hover:shadow-md transition-shadow">
                    <CardContent className="p-4 flex items-center gap-3">
                      <div
                        className={`w-11 h-11 rounded-xl ${s.bg} flex items-center justify-center ${s.color}`}
                      >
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

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left column */}
            <div className="lg:col-span-2 space-y-6">
              {/* Upload */}
              <Card className="rounded-2xl border border-border/40 shadow-soft overflow-hidden">
                <div className="h-1 w-full bg-gradient-to-r from-blue-500 to-cyan-400" />
                <CardContent className="p-5">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center">
                        <FolderPlus className="h-4.5 w-4.5 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-foreground">
                          Upload Content
                        </h3>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          PDF, DOCX, TXT supported — earn 50 XP per upload
                        </p>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-primary/10 text-primary text-[10px] font-semibold">
                      AI-Powered
                    </span>
                  </div>
                  <UploadZone />
                </CardContent>
              </Card>

              {/* Recent documents */}
              <Card className="rounded-2xl border border-border/40 shadow-soft">
                <CardContent className="p-5">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-foreground flex items-center gap-2">
                      <Layers className="h-4 w-4 text-primary" />
                      Recent Documents
                    </h3>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-xs text-primary h-8"
                      onClick={() => router.push("/documents")}
                    >
                      View all <ArrowRight className="ml-1 h-3 w-3" />
                    </Button>
                  </div>

                  {isLoading ? (
                    <div className="space-y-2">
                      {Array.from({ length: 3 }).map((_, i) => (
                        <Skeleton key={i} className="h-11 rounded-lg" />
                      ))}
                    </div>
                  ) : recentDocs.length > 0 ? (
                    <div className="space-y-1">
                      {recentDocs.map((doc, i) => (
                        <motion.div
                          key={doc._id}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: i * 0.04 }}
                          className="flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-accent/10 cursor-pointer transition-colors group"
                          onClick={() => router.push("/documents/" + doc._id)}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/40 flex items-center justify-center shrink-0">
                              <FileText className="h-4 w-4 text-blue-500" />
                            </div>
                            <span className="text-sm text-foreground truncate">
                              {doc.filename}
                            </span>
                            <span
                              className={
                                "w-1.5 h-1.5 rounded-full shrink-0 " +
                                (doc.status === "completed"
                                  ? "bg-green-500"
                                  : doc.status === "processing"
                                    ? "bg-yellow-500 animate-pulse"
                                    : "bg-red-500")
                              }
                            />
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] text-muted-foreground">
                              {new Date(doc.createdAt).toLocaleDateString()}
                            </span>
                            <ChevronRight className="h-3.5 w-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-10">
                      <FileText className="mx-auto h-10 w-10 text-muted-foreground/40 mb-3" />
                      <p className="text-sm text-muted-foreground font-medium">
                        No documents yet
                      </p>
                      <p className="text-xs text-muted-foreground/60 mt-1">
                        Upload your first file above to get started
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Right column */}
            <div className="space-y-4">
              {/* Quick links */}
              <Card className="rounded-2xl border border-border/40 shadow-soft">
                <CardContent className="p-5 space-y-2">
                  <h3 className="font-semibold text-foreground text-sm mb-3">
                    Quick Links
                  </h3>
                  {[
                    { label: "My Library", href: "/documents", icon: FileText },
                    { label: "Progress", href: "/progress", icon: TrendingUp },
                    { label: "AI Chat", href: "/chat", icon: Sparkles },
                    { label: "Game Hub", href: "/gamehub", icon: Trophy },
                  ].map((item) => (
                    <Button
                      key={item.label}
                      variant="outline"
                      className="w-full justify-between rounded-xl h-10 text-sm"
                      onClick={() => router.push(item.href)}
                    >
                      {item.label} <item.icon className="h-3.5 w-3.5" />
                    </Button>
                  ))}
                </CardContent>
              </Card>

              {/* Gamification */}
              {gamification ? (
                <AnimatePresence>
                  <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-4"
                  >
                    <Card className="rounded-2xl shadow-soft bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-950/30 dark:to-cyan-950/30 border border-blue-100 dark:border-blue-900/40">
                      <CardContent className="p-5 space-y-3">
                        <div className="flex items-center justify-between">
                          <h3 className="font-semibold text-foreground text-sm">
                            Level Progress
                          </h3>
                          <LevelBadge
                            level={gamification.level}
                            xp={gamification.xp}
                            xpProgress={gamification.xpProgress}
                            compact
                          />
                        </div>
                        <div className="w-full h-2.5 rounded-full bg-muted/60 overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{
                              width: `${gamification.xpProgress.progress * 100}%`,
                            }}
                            transition={{ duration: 0.8, ease: "easeOut" }}
                            className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-400"
                          />
                        </div>
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <span>{gamification.xpProgress.currentXP} XP</span>
                          <span>
                            {gamification.xpProgress.requiredXP} XP to next level
                          </span>
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="rounded-2xl shadow-soft">
                      <CardContent className="p-5">
                        <StreakDisplay streak={gamification.streak} className="mb-3" />
                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <span>Daily check-in</span>
                          <span
                            className={
                              gamification.checkedInToday
                                ? "text-green-500 font-bold"
                                : "text-orange-500 font-bold"
                            }
                          >
                            {gamification.checkedInToday
                              ? "✓ Checked in"
                              : "Not checked in"}
                          </span>
                        </div>
                        <div className="mt-3 flex items-center gap-1.5 text-[11px] text-muted-foreground/80">
                          <Zap className="h-3 w-3 text-orange-400" />
                          <span>
                            Use the header Check In button to earn +10 XP daily
                          </span>
                        </div>
                      </CardContent>
                    </Card>

                    {achievementsWithUnlocked.length > 0 && (
                      <Card className="rounded-2xl shadow-soft">
                        <CardContent className="p-5">
                          <AchievementsPanel
                            achievements={achievementsWithUnlocked}
                            compact
                          />
                        </CardContent>
                      </Card>
                    )}
                  </motion.div>
                </AnimatePresence>
              ) : (
                <Card className="rounded-2xl shadow-soft">
                  <CardContent className="p-8 flex items-center justify-center">
                    <Loader2 className="h-6 w-6 animate-spin text-primary" />
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>
      </main>
    </DashboardShell>
  );
}
