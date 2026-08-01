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

  const filteredDocs = documents.filter((doc) =>
    doc.filename?.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const totalQuizzes = documents.reduce((sum, d) => sum + (d.quizzes?.length || 0), 0);
  const totalFlashcards = documents.reduce(
    (sum, d) => sum + (d.flashcards?.length || 0),
    0,
  );

  return (
    <DashboardShell>
      <main className="bg-aurora min-h-full">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-extrabold text-foreground tracking-tight">
                My Library
              </h1>
              <p className="text-muted-foreground mt-1">
                {documents.length} documents &middot; {totalQuizzes} quiz questions
                &middot; {totalFlashcards} flashcards
              </p>
            </div>
            <Button
              variant="premium"
              className="gap-2 rounded-xl"
              onClick={() => router.push("/dashboard")}
            >
              <Plus className="h-4 w-4" />
              Upload Document
            </Button>
          </div>

          {/* Search */}
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search documents..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-11 rounded-xl bg-background/60 border-border/40 shadow-sm focus-visible:ring-2 focus-visible:ring-primary/20"
            />
          </div>

          {/* Content */}
          {isLoading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-44 rounded-2xl" />
              ))}
            </div>
          ) : filteredDocs.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredDocs.map((doc, i) => {
                const status = doc.status || "uploaded";
                return (
                  <motion.div
                    key={doc._id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                    onClick={() => router.push(`/documents/${doc._id}`)}
                    className="group glass-card rounded-2xl p-5 cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950/40 flex items-center justify-center group-hover:scale-105 transition-transform">
                        <FileText className="h-6 w-6 text-blue-500" />
                      </div>
                      <span
                        className={cn(
                          "flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-bold",
                          status === "completed"
                            ? "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300"
                            : status === "processing"
                              ? "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300"
                              : "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300",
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

                    <h3 className="font-semibold truncate text-foreground">
                      {doc.filename}
                    </h3>

                    <div className="flex items-center gap-4 text-xs text-muted-foreground mt-3">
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
            <div className="text-center py-20 rounded-3xl border border-dashed border-border/60">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-muted/50 flex items-center justify-center mb-4">
                {searchQuery ? (
                  <FileQuestion className="h-8 w-8 text-muted-foreground/60" />
                ) : (
                  <FileText className="h-8 w-8 text-muted-foreground/60" />
                )}
              </div>
              <h3 className="text-xl font-semibold text-foreground">
                {searchQuery ? "No matching documents" : "No documents yet"}
              </h3>
              <p className="text-sm text-muted-foreground mt-1">
                {searchQuery
                  ? "Try a different search term"
                  : "Upload your first document to start learning with AI"}
              </p>
              <Button
                className="mt-6 gap-2"
                onClick={() => router.push("/dashboard")}
              >
                <Plus className="h-4 w-4" />
                Upload Document
              </Button>
            </div>
          )}
        </div>
      </main>
    </DashboardShell>
  );
}
