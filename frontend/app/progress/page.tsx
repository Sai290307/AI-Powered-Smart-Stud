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
  FileText,
  BookOpen,
  ArrowRight,
  Lightbulb,
  Sparkles,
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
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { API_BASE } from "@/lib/api";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const PRIMARY = "oklch(0.59 0.18 270)";
const GRID = "oklch(0.905 0.008 275)";
const MUTED = "oklch(0.48 0.012 275)";

interface Document {
  _id: string;
  filename: string;
  status: string;
  createdAt: string;
  quizzes: unknown[];
  flashcards: unknown[];
  summary?: string;
}

interface QuizAttempt {
  _id: string;
  score: number;
  totalQuestions: number;
  completedAt: string;
  answers?: Array<{ quiz: string; selected: number; correct: boolean }>;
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
        const docRes = await fetch(`${API_BASE}/content/documents`, {
          headers: { Authorization: `Bearer ${user.token}` },
        });

        if (docRes.ok) {
          const docData = await docRes.json();
          setDocuments(docData.data || []);

          // Fetch quiz attempts for each document
          const attempts: QuizAttempt[] = [];
          for (const doc of (docData.data || []) as Document[]) {
            try {
              const attemptRes = await fetch(
                `${API_BASE}/content/documents/${doc._id}/quiz-attempt`,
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
      <DashboardShell>
        <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-44 rounded-2xl" />
            ))}
          </div>
          <Skeleton className="h-[350px] rounded-2xl" />
        </div>
      </DashboardShell>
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

  // Weakness by document — what to study next
  const documentWeakness = documents
    .map((doc) => {
      const docAttempts = quizAttempts.filter(
        (a) => a.answers && a.answers.length > 0,
      );
      const related = docAttempts.filter((a) =>
        (doc.quizzes as unknown as Array<{ _id: string }>)?.some(
          (q) => a.answers?.some((ans) => ans.quiz === q._id),
        ),
      );
      const misses = related.reduce(
        (sum, a) => sum + (a.answers?.filter((x) => !x.correct).length || 0),
        0,
      );
      const totalAnswered = related.reduce(
        (sum, a) => sum + (a.answers?.length || 0),
        0,
      );
      return {
        doc,
        missCount: misses,
        accuracy: totalAnswered > 0 ? Math.round((1 - misses / totalAnswered) * 100) : null,
      };
    })
    .filter((d) => d.accuracy !== null)
    .sort((a, b) => a.accuracy! - b.accuracy!)
    .slice(0, 3);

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
    color: doc.summary ? "text-warning" : "text-primary",
    bg: doc.summary ? "bg-warning/10" : "bg-primary/8",
  }));

  quizAttempts.slice(0, 3).forEach((attempt) => {
    activities.push({
      title: `Quiz Score: ${Math.round((attempt.score / attempt.totalQuestions) * 100)}%`,
      sub: `${attempt.score}/${attempt.totalQuestions} correct`,
      time: new Date(attempt.completedAt).toLocaleDateString(),
      icon: TrendingUp,
      color: "text-success",
      bg: "bg-success/10",
    });
  });

  activities.sort(
    (a, b) => new Date(b.time).getTime() - new Date(a.time).getTime(),
  );
  const recentActivities = activities.slice(0, 4);

  return (
    <DashboardShell>
      <main className="min-h-full bg-background">
        <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">
              Your Progress
            </h1>
            <p className="text-muted-foreground">
              Tracking your mastery across all subjects
            </p>
          </div>

          {/* Hero Stats */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            {[
              {
                icon: Brain,
                label: "Cards Mastered",
                value: String(totalFlashcards),
                sub: `From ${documents.length} docs`,
              },
              {
                icon: Target,
                label: "Avg. Accuracy",
                value: `${avgScore}%`,
                sub: `From ${totalAttempted} quizzes`,
              },
              {
                icon: Clock,
                label: "Study Time",
                value: `${studyTime}m`,
                sub: "Estimated total",
              },
              {
                icon: Trophy,
                label: "Documents",
                value: String(documents.length),
                sub: "Total uploaded",
              },
            ].map((stat, i) => (
              <Card key={i} className="rounded-2xl border-border bg-card shadow-none group">
                <CardContent className="p-6">
                  <div className="mb-4 flex items-start justify-between">
                    <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary/8 text-primary">
                      <stat.icon className="h-5 w-5" />
                    </div>
                    <span className="rounded-lg bg-muted px-2 py-1 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                      Live
                    </span>
                  </div>
                  <p className="mb-1 text-xs font-bold uppercase tracking-widest text-muted-foreground">
                    {stat.label}
                  </p>
                  <p className="text-3xl font-bold text-foreground transition-colors group-hover:text-primary">
                    {stat.value}
                  </p>
                  <p className="mt-2 flex items-center gap-1 text-[10px] font-bold text-muted-foreground">
                    <TrendingUp className="h-3 w-3 text-success" /> {stat.sub}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* What should I study next */}
          <Card className="rounded-2xl border-border bg-card shadow-none">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2 text-xl font-bold text-foreground">
                    <Lightbulb className="h-5 w-5 text-warning" /> What should I study next?
                  </CardTitle>
                  <CardDescription>
                    Recommending the documents with the lowest scores, based on
                    your quiz results.
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {documentWeakness.length > 0 ? (
                <div className="grid gap-3 sm:grid-cols-3">
                  {documentWeakness.map(({ doc, accuracy }) => (
                    <button
                      key={doc._id}
                      onClick={() => router.push(`/documents/${doc._id}`)}
                      className="group cursor-pointer rounded-xl border border-border bg-background p-4 text-left transition-colors hover:border-primary/30 hover:bg-secondary"
                    >
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <FileText className="h-4 w-4 text-primary" />
                        <span className="truncate text-sm font-semibold text-foreground">
                          {doc.filename}
                        </span>
                      </div>
                      <div className="mt-3 flex items-center justify-between">
                        <span
                          className={cn(
                            "rounded-lg px-2 py-0.5 text-xs font-bold",
                            accuracy! <= 70
                              ? "bg-destructive/10 text-destructive"
                              : accuracy! <= 85
                                ? "bg-warning/10 text-warning"
                                : "bg-success/10 text-success",
                          )}
                        >
                          {accuracy}% accuracy
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-primary opacity-0 transition-opacity group-hover:opacity-100">
                          Study now <ArrowRight className="h-3 w-3" />
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="flex items-center gap-3 rounded-xl border border-success/20 bg-success/10 px-4 py-4 text-sm">
                  <Sparkles className="h-4 w-4 text-success" />
                  <p className="text-muted-foreground">
                    No quiz attempts yet. Take your first quiz to get a
                    personalized study recommendation.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Charts */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Mastery Over Time */}
            <Card className="rounded-2xl border-border bg-card shadow-none">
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
                  <div className="rounded-xl bg-primary/8 p-2">
                    <TrendingUp className="h-5 w-5 text-primary" />
                  </div>
                </div>
              </CardHeader>
              <CardContent className="h-[320px] pt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke={GRID}
                    />
                    <XAxis
                      dataKey="name"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 12, fill: MUTED, fontWeight: 600 }}
                      dy={10}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 12, fill: MUTED, fontWeight: 600 }}
                      dx={-10}
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: "16px",
                        border: "1px solid var(--border)",
                        boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.1)",
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="score"
                      stroke={PRIMARY}
                      strokeWidth={3}
                      dot={{ r: 4, fill: PRIMARY, strokeWidth: 2, stroke: "#fff" }}
                      activeDot={{ r: 6, strokeWidth: 0 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Knowledge Distribution */}
            <Card className="rounded-2xl border-border bg-card shadow-none">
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
                  <div className="rounded-xl bg-primary/8 p-2">
                    <Target className="h-5 w-5 text-primary" />
                  </div>
                </div>
              </CardHeader>
              <CardContent className="h-[320px] pt-4">
                {subjectData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={subjectData}>
                      <XAxis
                        dataKey="subject"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 12, fill: MUTED, fontWeight: 600 }}
                      />
                      <Tooltip
                        cursor={{ fill: "rgba(0,0,0,0.02)" }}
                        contentStyle={{
                          borderRadius: "16px",
                          border: "1px solid var(--border)",
                        }}
                      />
                      <Bar dataKey="count" radius={[8, 8, 0, 0]} fill={PRIMARY}>
                        {subjectData.map((_, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={index === 0 ? PRIMARY : GRID}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex h-full items-center justify-center text-muted-foreground">
                    <div className="text-center">
                      <BookOpen className="mx-auto mb-2 h-12 w-12 text-muted-foreground/50" />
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

          {/* Learning Log */}
          <Card className="rounded-2xl border-border bg-card shadow-none">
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
                <div className="space-y-3">
                  {recentActivities.map((activity, i) => {
                    const Icon = activity.icon;
                    return (
                      <div
                        key={i}
                        className="group flex items-center gap-4 rounded-2xl border border-border bg-background p-4 transition-colors hover:bg-secondary"
                      >
                        <div
                          className={`${activity.bg} ${activity.color} inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl`}
                        >
                          <Icon className="h-5 w-5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-semibold text-foreground transition-colors group-hover:text-primary">
                            {activity.title}
                          </p>
                          <p className="truncate text-sm text-muted-foreground">
                            {activity.sub}
                          </p>
                        </div>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60">
                          {activity.time}
                        </p>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="py-10 text-center text-muted-foreground">
                  <Star className="mx-auto mb-2 h-12 w-12 text-muted-foreground/50" />
                  <p>
                    No activity yet. Start learning to see your progress here!
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </DashboardShell>
  );
}