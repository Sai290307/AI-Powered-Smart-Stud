"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  FileText,
  Plus,
  Search,
  Target,
  BookOpen,
  Clock,
  CheckCircle2,
  Loader2,
  FileQuestion,
  Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/useAuth";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { apiFetch } from "@/lib/api";
import { cn } from "@/lib/utils";

interface Document {
  _id: string;
  filename: string;
  status: string;
  createdAt: string;
  quizzes: unknown[];
  flashcards: unknown[];
}

export default function DocumentsPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();

  const [documents, setDocuments] = useState<Document[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
      return;
    }
    if (!user) return;

    const fetchDocuments = async () => {
      try {
        setIsLoading(true);
        const res = await apiFetch<{ data: Document[] }>("/content/documents", {
          token: user.token,
        });
        setDocuments(res.data || []);
      } catch (error) {
        console.error("Failed to fetch documents:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDocuments();
  }, [user, authLoading, router]);

  const filteredDocs = documents.filter(
    (doc) =>
      doc.filename?.toLowerCase().includes(searchQuery.toLowerCase()) &&
      (statusFilter === "all" || doc.status === statusFilter),
  );

  const totalQuizzes = documents.reduce((sum, d) => sum + (d.quizzes?.length || 0), 0);
  const totalFlashcards = documents.reduce(
    (sum, d) => sum + (d.flashcards?.length || 0),
    0,
  );

  const counts = {
    all: documents.length,
    completed: documents.filter((d) => d.status === "completed").length,
    processing: documents.filter((d) => d.status === "processing").length,
  };

  return (
    <DashboardShell>
      <main className="min-h-full bg-background">
        <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-foreground">
                My Library
              </h1>
              <p className="mt-1 text-muted-foreground">
                {documents.length} documents &middot; {totalQuizzes} quiz questions
                &middot; {totalFlashcards} flashcards
              </p>
            </div>
            <Button className="gap-2" onClick={() => router.push("/dashboard")}>
              <Plus className="h-4 w-4" />
              Upload Document
            </Button>
          </div>

          {/* Search + filters */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative w-full max-w-sm">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search documents..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-10 rounded-lg bg-background pl-9 focus-visible:ring-2 focus-visible:ring-primary/20"
              />
            </div>
            <div className="flex items-center gap-1 rounded-lg border border-border bg-card p-1">
              {[
                { key: "all", label: "All" },
                { key: "completed", label: "Ready" },
                { key: "processing", label: "Processing" },
              ].map((f) => (
                <button
                  key={f.key}
                  onClick={() => setStatusFilter(f.key)}
                  className={cn(
                    "rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                    statusFilter === f.key
                      ? "bg-primary/8 text-primary"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {f.label}
                  <span className="ml-1.5 text-muted-foreground/70">
                    {counts[f.key as keyof typeof counts]}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Content */}
          {isLoading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-44 rounded-2xl" />
              ))}
            </div>
          ) : filteredDocs.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredDocs.map((doc, i) => {
                const status = doc.status || "uploaded";
                return (
                  <motion.div
                    key={doc._id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                    onClick={() => router.push(`/documents/${doc._id}`)}
                    className="group cursor-pointer rounded-2xl border border-border bg-card p-5 transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-[0_12px_28px_-20px_rgb(0_0_0/0.25)]"
                  >
                    <div className="mb-4 flex items-start justify-between">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/8 text-primary transition-transform group-hover:scale-105">
                        <FileText className="h-6 w-6" />
                      </div>
                      <span
                        className={cn(
                          "flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-bold",
                          status === "completed"
                            ? "bg-emerald-500/10 text-emerald-700"
                            : status === "processing"
                              ? "bg-amber-500/10 text-amber-700"
                              : "bg-red-500/10 text-red-700",
                        )}
                      >
                        {status === "completed" ? (
                          <CheckCircle2 className="h-3 w-3" />
                        ) : status === "processing" ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : null}
                        {status}
                      </span>
                    </div>

                    <h3 className="truncate text-sm font-semibold text-foreground">
                      {doc.filename}
                    </h3>

                    <div className="mt-3 flex items-center gap-4 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Target className="h-3 w-3" />
                        {doc.quizzes?.length || 0} quiz
                      </span>
                      <span className="flex items-center gap-1">
                        <BookOpen className="h-3 w-3" />
                        {doc.flashcards?.length || 0} cards
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {new Date(doc.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          ) : (
            <div className="rounded-3xl border border-dashed border-border py-20 text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-muted/50">
                {searchQuery ? (
                  <FileQuestion className="h-8 w-8 text-muted-foreground/60" />
                ) : (
                  <FileText className="h-8 w-8 text-muted-foreground/60" />
                )}
              </div>
              <h3 className="text-xl font-semibold text-foreground">
                {searchQuery || statusFilter !== "all"
                  ? "No matching documents"
                  : "No documents yet"}
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {searchQuery || statusFilter !== "all"
                  ? "Try a different search or filter"
                  : "Upload your first document to start learning with AI"}
              </p>
              <Button className="mt-6 gap-2" onClick={() => router.push("/dashboard")}>
                <Upload className="h-4 w-4" />
                Upload Document
              </Button>
            </div>
          )}
        </div>
      </main>
    </DashboardShell>
  );
}