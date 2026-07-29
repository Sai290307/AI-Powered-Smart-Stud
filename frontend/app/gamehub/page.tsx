"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Flame,
  Zap,
  Award,
  Trophy,
  Star,
  TrendingUp,
  Target,
  BookOpen,
  Clock,
  Crown,
  Sparkles,
  ArrowLeft,
  Gift,
  CheckCircle,
  GraduationCap,
  FileText,
  BrainCircuit,
  Loader2,
  Lock,
  Unlock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";
import {
  getGamificationStats,
  dailyCheckIn,
  GamificationData,
} from "@/lib/gamification";
import { LevelBadge, StreakDisplay } from "@/components/ui/level-badge";
import { AchievementsPanel } from "@/components/ui/achievements-panel";
import Link from "next/link";

export default function GameHubPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [gamification, setGamification] = useState<GamificationData | null>(
    null,
  );
  const [isCheckingIn, setIsCheckingIn] = useState(false);
  const [showCheckInAnimation, setShowCheckInAnimation] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
      return;
    }
    if (!user) return;

    const fetchData = async () => {
      try {
        const data = await getGamificationStats(user.token);
        setGamification(data);
      } catch (err) {
        console.error("Failed to load gamification:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [user, authLoading, router]);

  const handleCheckIn = async () => {
    if (!user || isCheckingIn) return;
    setIsCheckingIn(true);
    try {
      const result = await dailyCheckIn(user.token);
      if (!result.alreadyCheckedIn) {
        setShowCheckInAnimation(true);
        setTimeout(() => setShowCheckInAnimation(false), 3000);
      }
      const fresh = await getGamificationStats(user.token);
      setGamification(fresh);
    } catch (err) {
      console.error("Check-in error:", err);
    } finally {
      setIsCheckingIn(false);
    }
  };

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  if (!user || !gamification) return null;

  const achievementsWithUnlocked = gamification.allAchievements.map((a) => ({
    ...a,
    unlocked: gamification.achievements.some((ua) => ua.id === a.id),
  }));

  const nextMilestone =
    gamification.streak < 3
      ? 3
      : gamification.streak < 7
        ? 7
        : gamification.streak < 30
          ? 30
          : 30;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/30 bg-background/80 backdrop-blur-xl sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <Link
                href="/dashboard"
                className="p-2 rounded-xl hover:bg-accent/10"
              >
                <ArrowLeft className="h-5 w-5 text-foreground" />
              </Link>
              <div className="w-8 h-8 rounded-lg gradient-brand flex items-center justify-center shadow-sm">
                <GraduationCap className="h-4 w-4 text-white" />
              </div>
              <div>
                <span className="font-bold text-lg gradient-text">
                  AgentTube
                </span>
                <span className="ml-2 text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary font-bold">
                  Game Hub
                </span>
              </div>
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
            <div className="px-6 py-3 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 text-white font-bold shadow-2xl flex items-center gap-3">
              <Flame className="h-5 w-5" />
              <span>Daily Check-In Complete!</span>
              <Zap className="h-5 w-5" />
              <span className="text-sm opacity-80">+10 XP</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Hero Section - Level & XP */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card rounded-3xl p-8 bg-gradient-to-br from-blue-600/5 via-cyan-500/5 to-purple-600/5"
        >
          <div className="flex flex-col lg:flex-row items-center gap-8">
            {/* Level Circle */}
            <div className="relative w-32 h-32">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="6"
                  className="text-muted/30"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  fill="none"
                  stroke="url(#xpGradient)"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={`${2 * Math.PI * 42}`}
                  strokeDashoffset={`${2 * Math.PI * 42 * (1 - gamification.xpProgress.progress)}`}
                  className="transition-all duration-1000"
                />
                <defs>
                  <linearGradient
                    id="xpGradient"
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="0%"
                  >
                    <stop offset="0%" stopColor="#3b82f6" />
                    <stop offset="100%" stopColor="#06b6d4" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex items-center justify-center flex-col">
                <span className="text-3xl font-extrabold text-foreground">
                  {gamification.level}
                </span>
                <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">
                  Level
                </span>
              </div>
            </div>

            {/* XP & Stats */}
            <div className="flex-1 text-center lg:text-left space-y-4">
              <div>
                <h1 className="text-2xl font-bold text-foreground">
                  {user.name?.split(" ")[0] || "Learner"}
                  <span className="gradient-text">&apos;s Journey</span>
                </h1>
                <p className="text-muted-foreground text-sm">
                  {gamification.xp.toLocaleString()} Total XP &middot; Level{" "}
                  {gamification.level}
                </p>
              </div>

              {/* XP Progress Bar */}
              <div className="max-w-md">
                <div className="flex justify-between text-xs text-muted-foreground mb-1.5">
                  <span>
                    {gamification.xpProgress.currentXP} XP earned this level
                  </span>
                  <span>
                    {gamification.xpProgress.requiredXP} XP to next level
                  </span>
                </div>
                <div className="w-full h-3 rounded-full bg-muted/60 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{
                      width: `${gamification.xpProgress.progress * 100}%`,
                    }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-400"
                  />
                </div>
              </div>

              {/* Quick Stats Row */}
              <div className="flex flex-wrap gap-3">
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800/30">
                  <FileText className="w-3.5 h-3.5 text-blue-500" />
                  <span className="text-xs font-bold text-blue-600 dark:text-blue-400">
                    {gamification.stats.documentsUploaded} Docs
                  </span>
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/30">
                  <Target className="w-3.5 h-3.5 text-emerald-500" />
                  <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                    {gamification.stats.quizzesCompleted} Quizzes
                  </span>
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800/30">
                  <BrainCircuit className="w-3.5 h-3.5 text-purple-500" />
                  <span className="text-xs font-bold text-purple-600 dark:text-purple-400">
                    {gamification.stats.flashcardsReviewed} Cards
                  </span>
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/30">
                  <Clock className="w-3.5 h-3.5 text-amber-500" />
                  <span className="text-xs font-bold text-amber-600 dark:text-amber-400">
                    {gamification.stats.totalDaysActive} Days Active
                  </span>
                </div>
              </div>
            </div>

            {/* Level Badge */}
            <div className="hidden lg:block">
              <LevelBadge
                level={gamification.level}
                xp={gamification.xp}
                xpProgress={gamification.xpProgress}
              />
            </div>
          </div>
        </motion.div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - 2/3 */}
          <div className="lg:col-span-2 space-y-6">
            {/* Streak Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Card className="rounded-2xl overflow-hidden border-0 shadow-sm bg-gradient-to-br from-orange-50 to-amber-50 dark:from-orange-950/30 dark:to-amber-950/30">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="font-bold text-lg text-foreground flex items-center gap-2">
                        <Flame className="h-5 w-5 text-orange-500" />
                        Streak
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        Daily learning consistency
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-3xl font-extrabold text-foreground">
                        {gamification.streak}
                      </p>
                      <p className="text-xs text-muted-foreground">days</p>
                    </div>
                  </div>

                  {/* Streak Progress to next milestone */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>Current streak: {gamification.streak} days</span>
                      {nextMilestone && (
                        <span>
                          {gamification.streak >= nextMilestone
                            ? "✓ Milestone reached!"
                            : `${nextMilestone - gamification.streak} days to ${nextMilestone}-day milestone`}
                        </span>
                      )}
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-muted/60 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{
                          width: `${Math.min((gamification.streak / (nextMilestone || 30)) * 100, 100)}%`,
                        }}
                        transition={{ duration: 0.8, ease: "easeOut" }}
                        className="h-full rounded-full bg-gradient-to-r from-orange-400 to-amber-500"
                      />
                    </div>
                  </div>

                  {/* Milestons */}
                  <div className="flex items-center justify-between mt-6">
                    {[3, 7, 30].map((milestone) => {
                      const reached = gamification.streak >= milestone;
                      return (
                        <div
                          key={milestone}
                          className={cn(
                            "flex items-center gap-2 px-3 py-2 rounded-full text-xs font-bold",
                            reached
                              ? "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300"
                              : "bg-muted/50 text-muted-foreground",
                          )}
                        >
                          {reached ? (
                            <CheckCircle className="h-3 w-3" />
                          ) : (
                            <Flame className="h-3 w-3" />
                          )}
                          <span>
                            {milestone}d{reached ? " ✓" : ""}
                          </span>
                          {milestone === 3 && (
                            <span className="text-[9px] opacity-70">
                              +20 XP
                            </span>
                          )}
                          {milestone === 7 && (
                            <span className="text-[9px] opacity-70">
                              +50 XP
                            </span>
                          )}
                          {milestone === 30 && (
                            <span className="text-[9px] opacity-70">
                              +200 XP
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Check-in Button */}
                  <div className="mt-6 flex items-center justify-between p-4 rounded-xl bg-background/50 border border-border/30">
                    <div className="flex items-center gap-3">
                      <div
                        className={cn(
                          "w-10 h-10 rounded-full flex items-center justify-center",
                          gamification.checkedInToday
                            ? "bg-green-100 dark:bg-green-900/30"
                            : "bg-orange-100 dark:bg-orange-900/30",
                        )}
                      >
                        {gamification.checkedInToday ? (
                          <CheckCircle className="h-5 w-5 text-green-500" />
                        ) : (
                          <Gift className="h-5 w-5 text-orange-500" />
                        )}
                      </div>
                      <div>
                        <p className="font-semibold text-sm text-foreground">
                          {gamification.checkedInToday
                            ? "Checked in today!"
                            : "Haven&apos;t checked in today"}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {gamification.checkedInToday
                            ? "Come back tomorrow to continue your streak"
                            : "Check in to earn +10 XP and maintain your streak"}
                        </p>
                      </div>
                    </div>
                    {!gamification.checkedInToday && (
                      <Button
                        onClick={handleCheckIn}
                        disabled={isCheckingIn}
                        className="rounded-full gap-2 bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-lg hover:opacity-90"
                      >
                        <Flame className="h-4 w-4" />
                        {isCheckingIn ? "..." : "Check In"}
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* All Achievements Full List */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card className="rounded-2xl shadow-sm">
                <CardContent className="p-6">
                  <AchievementsPanel achievements={achievementsWithUnlocked} />
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* Right Column - 1/3 */}
          <div className="space-y-6">
            {/* How to Earn XP */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
            >
              <Card className="rounded-2xl shadow-sm">
                <CardContent className="p-5">
                  <h3 className="font-semibold text-foreground text-sm flex items-center gap-2 mb-4">
                    <Zap className="h-4 w-4 text-primary" />
                    Earn XP
                  </h3>
                  <div className="space-y-3">
                    {[
                      {
                        action: "Upload a document",
                        xp: 50,
                        icon: FileText,
                        color: "text-blue-500",
                        bg: "bg-blue-50 dark:bg-blue-950/30",
                      },
                      {
                        action: "Complete a quiz",
                        xp: 30,
                        icon: Target,
                        color: "text-emerald-500",
                        bg: "bg-emerald-50 dark:bg-emerald-950/30",
                      },
                      {
                        action: "Review 10 flashcards",
                        xp: 50,
                        icon: BrainCircuit,
                        color: "text-purple-500",
                        bg: "bg-purple-50 dark:bg-purple-950/30",
                      },
                      {
                        action: "Daily check-in",
                        xp: 10,
                        icon: Flame,
                        color: "text-orange-500",
                        bg: "bg-orange-50 dark:bg-orange-950/30",
                      },
                      {
                        action: "3-day streak bonus",
                        xp: 20,
                        icon: Star,
                        color: "text-yellow-500",
                        bg: "bg-yellow-50 dark:bg-yellow-950/30",
                      },
                      {
                        action: "7-day streak bonus",
                        xp: 50,
                        icon: Award,
                        color: "text-amber-500",
                        bg: "bg-amber-50 dark:bg-amber-950/30",
                      },
                    ].map((item, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between p-2.5 rounded-xl hover:bg-muted/30 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className={`p-1.5 rounded-lg ${item.bg} ${item.color}`}
                          >
                            <item.icon className="h-4 w-4" />
                          </div>
                          <span className="text-xs font-medium text-foreground">
                            {item.action}
                          </span>
                        </div>
<span className="text-xs font-bold text-primary">
                          +{item.xp} XP
                        </span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Level Rewards Preview */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
            >
              <Card className="rounded-2xl shadow-sm bg-gradient-to-br from-primary/5 to-purple-500/5">
                <CardContent className="p-5">
                  <h3 className="font-semibold text-foreground text-sm flex items-center gap-2 mb-4">
                    <Crown className="h-4 w-4 text-yellow-500" />
                    Level Rewards
                  </h3>
                  <div className="space-y-2">
                    {[
                      { level: 5, reward: "Rising Star achievement +200 XP" },
                      {
                        level: 10,
                        reward: "Learning Legend achievement +500 XP",
                      },
                      { level: 25, reward: "All features unlocked" },
                      { level: 50, reward: "Max level - Ultimate Learner" },
                    ].map((item, i) => {
                      const reached = gamification.level >= item.level;
                      return (
                        <div
                          key={i}
                          className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${
                            reached
                              ? "bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800/30"
                              : "bg-muted/30 border-border/30 opacity-70"
                          }`}
                        >
                          <div
                            className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold ${
                              reached
                                ? "bg-green-500 text-white"
                                : "bg-muted text-muted-foreground"
                            }`}
                          >
                            {item.level}
                          </div>
                          <div className="flex-1">
                            <p className="text-xs font-semibold text-foreground">
                              Level {item.level}
                            </p>
                            <p className="text-[10px] text-muted-foreground">
                              {item.reward}
                            </p>
                          </div>
                          {reached && (
                            <CheckCircle className="h-4 w-4 text-green-500 shrink-0" />
                          )}
                          {!reached && (
                            <Lock className="h-3 w-3 text-muted-foreground/50 shrink-0" />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Quick Actions */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card className="rounded-2xl shadow-sm">
                <CardContent className="p-5">
                  <h3 className="font-semibold text-foreground text-sm mb-4">
                    Quick Actions
                  </h3>
                  <div className="space-y-2">
                    <Button
                      variant="outline"
                      className="w-full justify-between rounded-lg h-10 text-sm"
                      onClick={() => router.push("/dashboard")}
                    >
                      Upload Document <FileText className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="outline"
                      className="w-full justify-between rounded-lg h-10 text-sm"
                      onClick={() => router.push("/progress")}
                    >
                      View Progress <TrendingUp className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="outline"
                      className="w-full justify-between rounded-lg h-10 text-sm"
                      onClick={() => router.push("/documents")}
                    >
                      My Library <BookOpen className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </main>
    </div>
  );
}
