"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Sparkles,
  ArrowLeft,
  User,
  Mail,
  Bell,
  Shield,
  CreditCard,
  Crown,
  Check,
  FileText,
  MessageSquare,
  Zap,
  Loader2,
  GraduationCap,
} from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "next/navigation";
import { getGamificationStats, GamificationData } from "@/lib/gamification";
import { LevelBadge, StreakDisplay } from "@/components/ui/level-badge";
import { AchievementsPanel } from "@/components/ui/achievements-panel";

const tabs = [
  { id: "profile", label: "Profile", icon: User },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "security", label: "Security", icon: Shield },
  { id: "billing", label: "Billing", icon: CreditCard },
];

const Profile = () => {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("profile");
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setEmail(user.email || "");
    }
  }, [user]);

  const [docStats, setDocStats] = useState({
    documentsProcessed: 0,
    quizzesGenerated: 0,
    flashcardsCreated: 0,
    totalChats: 0,
  });
  const [gamification, setGamification] = useState<GamificationData | null>(
    null,
  );

  useEffect(() => {
    const fetchStats = async () => {
      if (!user) return;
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
          const totalQuizzes = docs.reduce(
            (sum: number, doc: any) => sum + (doc.quizzes?.length || 0),
            0,
          );
          const totalFlashcards = docs.reduce(
            (sum: number, doc: any) => sum + (doc.flashcards?.length || 0),
            0,
          );
          setDocStats({
            documentsProcessed: docs.length,
            quizzesGenerated: totalQuizzes,
            flashcardsCreated: totalFlashcards,
            totalChats: docs.length * 10,
          });
        }
        if (gamificationRes) {
          setGamification(gamificationRes);
        }
      } catch (err) {
        console.error("Failed to fetch stats:", err);
      }
    };
    fetchStats();
  }, [user]);

  const usageStats = [
    {
      label: "Documents Processed",
      value: docStats.documentsProcessed,
      icon: FileText,
      max: 100,
    },
    {
      label: "Chats",
      value: docStats.totalChats,
      icon: MessageSquare,
      max: 500,
    },
    {
      label: "Quizzes Generated",
      value: docStats.quizzesGenerated,
      icon: Zap,
      max: 50,
    },
    {
      label: "Flashcards",
      value: docStats.flashcardsCreated,
      icon: Sparkles,
      max: 100,
    },
  ];

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/30 bg-background/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center gap-4">
          <Link
            href="/dashboard"
            className="p-2 rounded-xl hover:bg-accent/10 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-foreground" />
          </Link>
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl gradient-brand flex items-center justify-center shadow-lg shadow-blue-500/20">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-extrabold gradient-text">
              Settings
            </span>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-[240px_1fr] gap-8">
          {/* Sidebar Navigation */}
          <nav className="space-y-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-all",
                  activeTab === tab.id
                    ? "bg-primary/10 text-primary shadow-sm"
                    : "hover:bg-accent/10 text-muted-foreground",
                )}
              >
                <tab.icon className="w-5 h-5" />
                <span className="font-medium text-sm">{tab.label}</span>
              </button>
            ))}
          </nav>

          {/* Content */}
          <div className="space-y-8">
            {activeTab === "profile" && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-8"
              >
                {/* Profile Card */}
                <div className="glass-card rounded-2xl p-6">
                  <h2 className="text-xl font-bold text-foreground mb-6">
                    Profile Information
                  </h2>
                  <div className="flex items-start gap-6 mb-6">
                    <div className="w-20 h-20 rounded-2xl gradient-brand flex items-center justify-center text-3xl font-bold text-white shadow-lg">
                      {user.name?.charAt(0)?.toUpperCase() || "U"}
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-foreground">
                        {name}
                      </h3>
                      <p className="text-muted-foreground">{email}</p>
                      <Button
                        variant="outline"
                        size="sm"
                        className="mt-3 rounded-xl"
                      >
                        Change Avatar
                      </Button>
                    </div>
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name" className="text-foreground">
                        Full Name
                      </Label>
                      <Input
                        id="name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        disabled
                        className="rounded-xl"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email" className="text-foreground">
                        Email
                      </Label>
                      <Input
                        id="email"
                        type="email"
                        value={email}
                        disabled
                        className="rounded-xl"
                      />
                    </div>
                  </div>
                </div>

                {/* Usage Stats */}
                <div className="glass-card rounded-2xl p-6">
                  <h2 className="text-xl font-bold text-foreground mb-6">
                    Usage This Month
                  </h2>
                  <div className="grid md:grid-cols-2 gap-4">
                    {usageStats.map((stat) => (
                      <div
                        key={stat.label}
                        className="p-4 rounded-xl bg-muted/30"
                      >
                        <div className="flex items-center gap-3 mb-3">
                          <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
                            <stat.icon className="w-5 h-5 text-primary" />
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">
                              {stat.label}
                            </p>
                            <p className="font-semibold text-foreground">
                              {stat.value} / {stat.max}
                            </p>
                          </div>
                        </div>
                        <div className="h-2 rounded-full bg-muted overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{
                              width: `${Math.min((stat.value / stat.max) * 100, 100)}%`,
                            }}
                            transition={{ duration: 0.5, delay: 0.2 }}
                            className="h-full bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Gamification Stats */}
                {gamification && (
                  <div className="glass-card rounded-2xl p-6">
                    <h2 className="text-xl font-bold text-foreground mb-6">
                      Learning Progress
                    </h2>
                    <div className="flex flex-wrap items-center gap-4 mb-6">
                      <LevelBadge
                        level={gamification.level}
                        xp={gamification.xp}
                        xpProgress={gamification.xpProgress}
                      />
                      <StreakDisplay streak={gamification.streak} />
                      <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800/30">
                        <Zap className="w-4 h-4 text-blue-500" />
                        <span className="text-sm font-bold text-blue-600 dark:text-blue-400">
                          {gamification.xp.toLocaleString()} Total XP
                        </span>
                      </div>
                      <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800/30">
                        <Sparkles className="w-4 h-4 text-purple-500" />
                        <span className="text-sm font-bold text-purple-600 dark:text-purple-400">
                          {gamification.achievements.length} Achievements
                        </span>
                      </div>
                    </div>
                    <AchievementsPanel
                      achievements={gamification.allAchievements.map((a) => ({
                        ...a,
                        unlocked: gamification.achievements.some(
                          (ua) => ua.id === a.id,
                        ),
                      }))}
                    />
                  </div>
                )}
              </motion.div>
            )}

            {activeTab === "notifications" && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card rounded-2xl p-6"
              >
                <h2 className="text-xl font-bold text-foreground mb-6">
                  Notification Preferences
                </h2>
                <div className="space-y-6">
                  {[
                    {
                      label: "Email notifications",
                      description: "Receive updates via email",
                    },
                    {
                      label: "Processing complete",
                      description: "Notify when file analysis is done",
                    },
                    {
                      label: "Weekly summary",
                      description: "Get a summary of your learning progress",
                    },
                    {
                      label: "New features",
                      description: "Be the first to know about new features",
                    },
                  ].map((item, i) => (
                    <div key={i} className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-foreground">
                          {item.label}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {item.description}
                        </p>
                      </div>
                      <Switch defaultChecked={i < 2} />
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {activeTab === "security" && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <div className="glass-card rounded-2xl p-6">
                  <h2 className="text-xl font-bold text-foreground mb-6">
                    Password
                  </h2>
                  <div className="space-y-4">
                    {[
                      "Current Password",
                      "New Password",
                      "Confirm New Password",
                    ].map((label) => (
                      <div key={label} className="space-y-2">
                        <Label className="text-foreground">{label}</Label>
                        <Input
                          type="password"
                          placeholder="••••••••"
                          className="rounded-xl"
                        />
                      </div>
                    ))}
                  </div>
                  <Button variant="premium" className="mt-6">
                    Update Password
                  </Button>
                </div>
                <div className="glass-card rounded-2xl p-6">
                  <h2 className="text-xl font-bold text-foreground mb-6">
                    Two-Factor Authentication
                  </h2>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-foreground">Enable 2FA</p>
                      <p className="text-sm text-muted-foreground">
                        Add an extra layer of security to your account
                      </p>
                    </div>
                    <Switch />
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === "billing" && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <div className="glass-card rounded-2xl p-6">
                  <h2 className="text-xl font-bold text-foreground mb-6">
                    Current Plan
                  </h2>
                  <div className="flex items-center justify-between p-4 rounded-xl bg-gradient-to-r from-primary/20 to-cyan-500/20 border border-primary/20">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl gradient-brand flex items-center justify-center">
                        <Crown className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <p className="font-semibold text-foreground">
                          Free Plan
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Limited features
                        </p>
                      </div>
                    </div>
                    <Button variant="premium">Upgrade to Pro</Button>
                  </div>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="glass-card rounded-2xl p-6">
                    <h3 className="font-semibold text-foreground mb-2">Free</h3>
                    <p className="text-3xl font-bold text-foreground mb-4">
                      $0
                      <span className="text-sm text-muted-foreground font-normal">
                        /month
                      </span>
                    </p>
                    <ul className="space-y-2">
                      {[
                        "100 documents/month",
                        "500 chat messages",
                        "Basic quizzes",
                        "5 MB storage",
                      ].map((f) => (
                        <li
                          key={f}
                          className="flex items-center gap-2 text-sm text-muted-foreground"
                        >
                          <Check className="w-4 h-4 text-primary" /> {f}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="glass-card rounded-2xl p-6 border-primary/50">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-semibold text-foreground">Pro</h3>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-primary/20 text-primary font-bold">
                        Popular
                      </span>
                    </div>
                    <p className="text-3xl font-bold text-foreground mb-4">
                      $19
                      <span className="text-sm text-muted-foreground font-normal">
                        /month
                      </span>
                    </p>
                    <ul className="space-y-2">
                      {[
                        "Unlimited documents",
                        "Unlimited chat",
                        "Advanced quizzes & flashcards",
                        "Priority processing",
                        "API access",
                        "5 GB storage",
                      ].map((f) => (
                        <li
                          key={f}
                          className="flex items-center gap-2 text-sm text-muted-foreground"
                        >
                          <Check className="w-4 h-4 text-primary" /> {f}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
