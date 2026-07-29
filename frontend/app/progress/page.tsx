"use client";

import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Brain,
  Star,
  Clock,
  Trophy,
  Target,
  TrendingUp,
  Loader2,
  FileText,
  BookOpen,
  GraduationCap,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  Cell,
} from "recharts";
import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "next/navigation";
import { DashboardHeader } from "@/components/layout/dashboard-header";

const COLORS = ["#3b82f6", "#06b6d4", "#8b5cf6", "#ec4899"];

interface Document {
  _id: string;
  filename: string;
  status: string;
  createdAt: string;
  quizzes: any[];
  flashcards: any[];
  summary?: string;
}

interface QuizAttempt {
  _id: string;
  score: number;
  totalQuestions: number;
  completedAt: string;
}

export default function ProgressPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [documents, setDocuments] = useState<Document[]>([]);
  const [quizAttempts, setQuizAttempts] = useState<QuizAttempt[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
      return;
    }
    if (!user) return;

    const fetchData = async () => {
      try {
        setIsLoading(true);
        const docRes = await fetch(
          "http://localhost:5000/api/content/documents",
          {
            headers: { Authorization: `Bearer ${user.token}` },
          },
        );

        if (docRes.ok) {
          const docData = await docRes.json();
          setDocuments(docData.data || []);

          // Fetch quiz attempts for each document
          const attempts: QuizAttempt[] = [];
          for (const doc of (docData.data || []) as Document[]) {
            try {
              const attemptRes = await fetch(
                `http://localhost:5000/api/content/documents/${doc._id}/quiz-attempt`,
                { headers: { Authorization: `Bearer ${user.token}` } },
              );
              if (attemptRes.ok) {
                const attemptData = await attemptRes.json();
                if (attemptData.data) {
                  attempts.push(attemptData.data);
                }
              }
            } catch {
              // Silently skip documents without attempts
            }
          }
          setQuizAttempts(attempts);
        }
      } catch (error) {
        console.error("Failed to fetch progress data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [user, authLoading, router]);

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) return null;

  // Calculate real stats
  const totalQuizzes = documents.reduce(
    (sum, doc) => sum + (doc.quizzes?.length || 0),
    0,
  );
  const totalFlashcards = documents.reduce(
    (sum, doc) => sum + (doc.flashcards?.length || 0),
    0,
  );
  const totalAttempted = quizAttempts.length;
  const avgScore =
    quizAttempts.length > 0
      ? Math.round(
          quizAttempts.reduce(
            (sum, a) => sum + (a.score / a.totalQuestions) * 100,
            0,
          ) / quizAttempts.length,
        )
      : 0;
  const studyTime = Math.round(totalQuizzes * 2 + totalFlashcards * 1.5);

  // Build weekly chart data
  const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const today = new Date().getDay();
  const chartData = weekDays.map((name, i) => {
    const dayOffset = (i - today + 7) % 7;
    const dayDate = new Date();
    dayDate.setDate(dayDate.getDate() - dayOffset);
    const dayAttempts = quizAttempts.filter((a) => {
      const aDate = new Date(a.completedAt);
      return aDate.toDateString() === dayDate.toDateString();
    });
    const dayAvg =
      dayAttempts.length > 0
        ? Math.round(
            dayAttempts.reduce(
              (sum, a) => sum + (a.score / a.totalQuestions) * 100,
              0,
            ) / dayAttempts.length,
          )
        : 0;
    return {
      name,
      score: dayAvg || (i === today ? avgScore : 0),
      cards: Math.round(totalFlashcards / 7),
    };
  });

  // Build subject data
  const subjectCounts: Record<string, number> = {};
  documents.forEach((doc) => {
    const name =
      doc.filename.replace(/\.[^/.]+$/, "").split(/[_\-]/)[0] || "Document";
    subjectCounts[name] = (subjectCounts[name] || 0) + 1;
  });
  const subjectData = Object.entries(subjectCounts)
    .slice(0, 4)
    .map(([subject, count]) => ({
      subject: subject.length > 10 ? subject.slice(0, 10) + "..." : subject,
      count,
    }));

  // Build activity log
  const activities = documents.slice(0, 5).map((doc) => ({
    title: doc.summary ? "AI Summary Generated" : "Document Uploaded",
    sub: doc.filename,
    time: new Date(doc.createdAt).toLocaleDateString(),
    icon: doc.summary ? Brain : FileText,
    color: doc.summary ? "text-amber-500" : "text-blue-500",
    bg: doc.summary ? "bg-amber-50" : "bg-blue-50",
  }));

  quizAttempts.slice(0, 3).forEach((attempt) => {
    activities.push({
      title: `Quiz Score: ${Math.round((attempt.score / attempt.totalQuestions) * 100)}%`,
      sub: `${attempt.score}/${attempt.totalQuestions} correct`,
      time: new Date(attempt.completedAt).toLocaleDateString(),
      icon: TrendingUp,
      color: "text-green-500",
      bg: "bg-green-50",
    });
  });

  activities.sort(
    (a, b) => new Date(b.time).getTime() - new Date(a.time).getTime(),
  );
  const recentActivities = activities.slice(0, 4);

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-10 pb-20">
          <div>
            <h2 className="text-3xl font-bold text-foreground tracking-tight">
              Your Progress
            </h2>
            <p className="text-muted-foreground">
              Tracking your mastery across all subjects
            </p>
          </div>

          {/* Hero Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              {
                icon: Brain,
                label: "Cards Mastered",
                value: String(totalFlashcards),
                sub: `From ${documents.length} docs`,
                color: "text-blue-500",
                bg: "bg-blue-50",
              },
              {
                icon: Target,
                label: "Avg. Accuracy",
                value: `${avgScore}%`,
                sub: `From ${totalAttempted} quizzes`,
                color: "text-teal-500",
                bg: "bg-teal-50",
              },
              {
                icon: Clock,
                label: "Study Time",
                value: `${studyTime}m`,
                sub: "Estimated total",
                color: "text-purple-500",
                bg: "bg-purple-50",
              },
              {
                icon: Trophy,
                label: "Documents",
                value: String(documents.length),
                sub: "Total uploaded",
                color: "text-amber-500",
                bg: "bg-amber-50",
              },
            ].map((stat, i) => (
              <Card
                key={i}
                className="glass-card rounded-2xl overflow-hidden group"
              >
                <CardContent className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div className={`${stat.bg} ${stat.color} p-3 rounded-2xl`}>
                      <stat.icon className="h-6 w-6" />
                    </div>
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest px-2 py-1 rounded-lg bg-background/50 border border-border/30">
                      Live
                    </span>
                  </div>
                  <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-1">
                    {stat.label}
                  </p>
                  <p className="text-3xl font-bold text-foreground group-hover:text-primary transition-colors">
                    {stat.value}
                  </p>
                  <p className="text-[10px] font-bold text-muted-foreground mt-2 flex items-center gap-1">
                    <TrendingUp className="h-3 w-3 text-green-500" /> {stat.sub}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Mastery Over Time */}
            <Card className="glass-card rounded-2xl overflow-hidden">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-xl font-bold text-foreground">
                      Mastery Score
                    </CardTitle>
                    <CardDescription>
                      Daily accuracy in quizzes and flashcards
                    </CardDescription>
                  </div>
                  <div className="bg-primary/10 p-2 rounded-xl">
                    <TrendingUp className="h-5 w-5 text-primary" />
                  </div>
                </div>
              </CardHeader>
              <CardContent className="h-[350px] pt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="#e2e8f0"
                    />
                    <XAxis
                      dataKey="name"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 12, fill: "#64748b", fontWeight: 600 }}
                      dy={10}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 12, fill: "#64748b", fontWeight: 600 }}
                      dx={-10}
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: "16px",
                        border: "none",
                        boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.1)",
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="score"
                      stroke="#3b82f6"
                      strokeWidth={4}
                      dot={{
                        r: 4,
                        fill: "#3b82f6",
                        strokeWidth: 2,
                        stroke: "#fff",
                      }}
                      activeDot={{ r: 6, strokeWidth: 0 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Knowledge Distribution */}
            <Card className="glass-card rounded-2xl overflow-hidden">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-xl font-bold text-foreground">
                      Knowledge Distribution
                    </CardTitle>
                    <CardDescription>
                      Documents processed per subject area
                    </CardDescription>
                  </div>
                  <div className="bg-teal-50 p-2 rounded-xl">
                    <Target className="h-5 w-5 text-teal-500" />
                  </div>
                </div>
              </CardHeader>
              <CardContent className="h-[350px] pt-4">
                {subjectData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={subjectData}>
                      <XAxis
                        dataKey="subject"
                        axisLine={false}
                        tickLine={false}
                        tick={{
                          fontSize: 12,
                          fill: "#64748b",
                          fontWeight: 600,
                        }}
                      />
                      <Tooltip
                        cursor={{ fill: "#f8fafc" }}
                        contentStyle={{ borderRadius: "16px", border: "none" }}
                      />
                      <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                        {subjectData.map((_, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={COLORS[index % COLORS.length]}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-muted-foreground">
                    <div className="text-center">
                      <BookOpen className="mx-auto h-12 w-12 mb-2 text-muted-foreground/50" />
                      <p className="text-sm">
                        No documents yet. Upload your first document to see your
                        knowledge distribution.
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Recent Activity */}
          <Card className="glass-card rounded-2xl overflow-hidden">
            <CardHeader>
              <CardTitle className="text-2xl font-bold text-foreground">
                Learning Log
              </CardTitle>
              <CardDescription>
                Your recent study sessions and achievements
              </CardDescription>
            </CardHeader>
            <CardContent>
              {recentActivities.length > 0 ? (
                <div className="space-y-6">
                  {recentActivities.map((activity, i) => {
                    const Icon = activity.icon;
                    return (
                      <div
                        key={i}
                        className="flex items-center gap-5 p-4 rounded-2xl hover:bg-accent/10 transition-colors group"
                      >
                        <div
                          className={`${activity.bg} ${activity.color} p-4 rounded-2xl group-hover:scale-110 transition-transform`}
                        >
                          <Icon className="h-6 w-6" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-foreground group-hover:text-primary transition-colors">
                            {activity.title}
                          </p>
                          <p className="text-sm text-muted-foreground font-medium">
                            {activity.sub}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-[10px] font-bold text-muted-foreground/60 uppercase tracking-widest">
                            {activity.time}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-10 text-muted-foreground">
                  <Star className="mx-auto h-12 w-12 mb-2 text-muted-foreground/50" />
                  <p>
                    No activity yet. Start learning to see your progress here!
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
