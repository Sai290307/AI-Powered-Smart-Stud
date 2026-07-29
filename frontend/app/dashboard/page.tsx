"use client";

import { useState, useEffect } from "react";
import {
  BookOpen,
  FileText,
  Clock,
  Target,
  ArrowRight,
  GraduationCap,
  Bell,
  Settings,
  LogOut,
  User,
  Sparkles,
  Flame,
  Zap,
  Award,
  Trophy,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "next/navigation";
import { UploadZone } from "@/components/study/upload-zone";
import { LevelBadge, StreakDisplay } from "@/components/ui/level-badge";
import { AchievementsPanel } from "@/components/ui/achievements-panel";
import {
  getGamificationStats,
  dailyCheckIn,
  GamificationData,
} from "@/lib/gamification";
import { motion, AnimatePresence } from "framer-motion";

interface Document {
  _id: string;
  filename: string;
  status: string;
  createdAt: string;
  quizzes: any[];
  flashcards: any[];
}

export default function Dashboard() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [documents, setDocuments] = useState<Document[]>([]);
  const [stats, setStats] = useState({
    totalDocuments: 0,
    totalQuizzes: 0,
    totalFlashcards: 0,
    studyTime: 0,
  });
  const [gamification, setGamification] = useState<GamificationData | null>(
    null,
  );
  const [isCheckingIn, setIsCheckingIn] = useState(false);
  const [showCheckInAnimation, setShowCheckInAnimation] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    (async () => {
      try {
        const [docRes, gamificationRes] = await Promise.all([
          fetch("http://localhost:5000/api/content/documents", {
            headers: { Authorization: `Bearer ${user.token}` },
          }),
          getGamificationStats(user.token).catch(() => null),
        ]);

        if (docRes.ok) {
          const data = await docRes.json();
          const docs = data.data || [];
          setDocuments(docs);
          const q = docs.reduce(
            (s: number, d: any) => s + (d.quizzes?.length || 0),
            0,
          );
          const f = docs.reduce(
            (s: number, d: any) => s + (d.flashcards?.length || 0),
            0,
          );
          setStats({
            totalDocuments: docs.length,
            totalQuizzes: q,
            totalFlashcards: f,
            studyTime: Math.round(q * 2 + f * 1.5),
          });
        }

        if (gamificationRes) {
          setGamification(gamificationRes);
        }
      } catch (error) {
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    })();
  }, [user]);

  const handleDailyCheckIn = async () => {
    if (!user || isCheckingIn) return;
    setIsCheckingIn(true);
    try {
      const result = await dailyCheckIn(user.token);
      if (!result.alreadyCheckedIn) {
        setShowCheckInAnimation(true);
        setTimeout(() => setShowCheckInAnimation(false), 3000);
      }
      // Refresh gamification data
      const fresh = await getGamificationStats(user.token);
      setGamification(fresh);
    } catch (err) {
      console.error("Check-in error:", err);
    } finally {
      setIsCheckingIn(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const recentDocs = documents.slice(0, 5);
  const achievementsWithUnlocked =
    gamification?.allAchievements?.map((a) => ({
      ...a,
      unlocked: gamification.achievements.some((ua) => ua.id === a.id),
    })) || [];

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border/30 bg-background/80 backdrop-blur-xl sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg gradient-brand flex items-center justify-center shadow-sm">
                <GraduationCap className="h-4 w-4 text-white" />
              </div>
              <span className="font-bold text-lg gradient-text">AgentTube</span>
              {gamification && (
                <div className="hidden sm:flex items-center gap-2 ml-1">
                  <LevelBadge
                    level={gamification.level}
                    xp={gamification.xp}
                    xpProgress={gamification.xpProgress}
                    compact
                  />
                  <StreakDisplay streak={gamification.streak} />
                </div>
              )}
            </div>
            <div className="flex items-center gap-2">
              {gamification && !gamification.checkedInToday && (
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-full gap-1.5 border-orange-200 dark:border-orange-800 text-orange-600 dark:text-orange-400"
                  onClick={handleDailyCheckIn}
                  disabled={isCheckingIn}
                >
                  <Flame className="h-3.5 w-3.5" />
                  {isCheckingIn ? "..." : "Check In"}
                </Button>
              )}
              <Button variant="ghost" size="icon-sm" className="rounded-full">
                <Bell className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="rounded-full gap-1.5"
                onClick={() => router.push("/chat")}
              >
                <Sparkles className="h-3.5 w-3.5" /> AI Chat
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="rounded-full h-9 w-9 p-0">
                    <div className="w-7 h-7 rounded-full gradient-brand flex items-center justify-center text-[10px] font-bold text-white">
                      {user?.name?.charAt(0)?.toUpperCase() || "U"}
                    </div>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem onClick={() => router.push("/profile")}>
                    <User className="mr-2 h-4 w-4" />
                    Profile
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => router.push("/settings")}>
                    <Settings className="mr-2 h-4 w-4" />
                    Settings
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={logout}
                    className="text-destructive"
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    Log out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </header>

      {/* Check-in animation toast */}
      <AnimatePresence>
        {showCheckInAnimation && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-50"
          >
            <div className="px-6 py-3 rounded-2xl bg-linear-to-r from-orange-500 to-amber-500 text-white font-bold shadow-2xl flex items-center gap-3">
              <Flame className="h-5 w-5" />
              <span>Daily Check-In Complete!</span>
              <Zap className="h-5 w-5" />
              <span className="text-sm opacity-80">+5 XP</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">
              Welcome back, {user?.name?.split(" ")[0] || "learner"}
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Continue your learning journey
            </p>
          </div>
          {gamification && (
            <div className="hidden sm:flex items-center gap-4">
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

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
          {(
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
            <Card key={s.label} className="rounded-xl border-0 shadow-sm">
              <CardContent className="p-4 flex items-center gap-3">
                <div
                  className={
                    "w-10 h-10 rounded-lg " +
                    s.bg +
                    " flex items-center justify-center " +
                    s.color
                  }
                >
                  <s.icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">{s.label}</p>
                  <p className="text-lg font-bold text-foreground">{s.value}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card className="rounded-xl shadow-sm">
              <CardContent className="p-5">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="font-semibold text-foreground">
                      Upload Content
                    </h3>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      PDF, DOCX, TXT supported
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-primary/10 text-primary text-[10px] font-semibold">
                    AI-Powered
                  </span>
                </div>
                <UploadZone />
              </CardContent>
            </Card>
            <Card className="rounded-xl shadow-sm">
              <CardContent className="p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-foreground">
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
                {recentDocs.length > 0 ? (
                  <div className="space-y-1">
                    {recentDocs.map((doc) => (
                      <div
                        key={doc._id}
                        className="flex items-center justify-between px-3 py-2.5 rounded-lg hover:bg-accent/10 cursor-pointer transition-colors group"
                        onClick={() => router.push("/documents/" + doc._id)}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <FileText className="h-4 w-4 text-muted-foreground shrink-0" />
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
                        <ArrowRight className="h-3.5 w-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <FileText className="mx-auto h-8 w-8 text-muted-foreground/50 mb-2" />
                    <p className="text-sm text-muted-foreground">
                      No documents yet
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="space-y-4">
            <Card className="rounded-xl shadow-sm">
              <CardContent className="p-5 space-y-2">
                <h3 className="font-semibold text-foreground text-sm">
                  Quick Links
                </h3>
                <Button
                  variant="outline"
                  className="w-full justify-between rounded-lg h-10 text-sm"
                  onClick={() => router.push("/documents")}
                >
                  My Library <FileText className="h-3.5 w-3.5" />
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-between rounded-lg h-10 text-sm"
                  onClick={() => router.push("/progress")}
                >
                  Progress <Target className="h-3.5 w-3.5" />
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-between rounded-lg h-10 text-sm"
                  onClick={() => router.push("/chat")}
                >
                  AI Chat <Sparkles className="h-3.5 w-3.5" />
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-between rounded-lg h-10 text-sm text-orange-600 dark:text-orange-400 border-orange-200 dark:border-orange-800"
                  onClick={() => router.push("/gamehub")}
                >
                  Game Hub <Trophy className="h-3.5 w-3.5" />
                </Button>
              </CardContent>
            </Card>

            {/* Gamification Panel */}
            {gamification && (
              <>
                <Card className="rounded-xl shadow-sm bg-linear-to-br from-blue-50 to-cyan-50 dark:from-blue-950/30 dark:to-cyan-950/30 border-0">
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
                        className="h-full rounded-full bg-linear-to-r from-blue-500 to-cyan-400"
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

                <Card className="rounded-xl shadow-sm">
                  <CardContent className="p-5">
                    <StreakDisplay
                      streak={gamification.streak}
                      className="mb-3"
                    />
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
                  </CardContent>
                </Card>

                {achievementsWithUnlocked.length > 0 && (
                  <Card className="rounded-xl shadow-sm">
                    <CardContent className="p-5">
                      <AchievementsPanel
                        achievements={achievementsWithUnlocked}
                        compact
                      />
                    </CardContent>
                  </Card>
                )}
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
