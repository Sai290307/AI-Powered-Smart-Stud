"use client";

import { useMemo, useState, type ReactElement } from "react";
import { motion } from "framer-motion";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Card } from "@/components/ui/card";
import {
  Sparkles,
  Clock,
  Type,
  Copy,
  Check,
  FileText,
  CalendarDays,
} from "lucide-react";
import {
  FlowchartDiagram,
  parseFlowchartBlock,
} from "@/components/study/flowchart";

interface SummaryReaderProps {
  summary: string;
  filename?: string;
  createdAt?: string;
  flashcardCount?: number;
  quizCount?: number;
}

function stripMarkdown(md: string) {
  return md
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`([^`]*)`/g, "$1")
    .replace(/!\[.*?\]\((.*?)\)/g, " ")
    .replace(/\[(.*?)\]\((.*?)\)/g, "$1")
    .replace(/[#>*_~\-\[\]()|]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function SummaryReader({
  summary,
  filename,
  createdAt,
  flashcardCount,
  quizCount,
}: SummaryReaderProps) {
  const [copied, setCopied] = useState(false);

  const stats = useMemo(() => {
    const text = stripMarkdown(summary);
    const words = text ? text.split(/\s+/).filter(Boolean).length : 0;
    const minutes = Math.max(1, Math.ceil(words / 200));
    return { words, minutes };
  }, [summary]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const headingIcon = (level: number) => {
    if (level === 1) return null;
    return (
      <span className="hidden sm:inline-flex w-1.5 h-5 rounded-full bg-gradient-to-b from-blue-500 to-cyan-400 mr-3 -ml-1" />
    );
  };

  return (
    <Card className="rounded-2xl border border-border bg-card border-border/30 flex flex-col overflow-hidden">
      <div className="h-1.5 w-full bg-gradient-to-r from-blue-500 via-cyan-400 to-indigo-500" />

      {/* Header */}
      <div className="px-6 py-5 border-b border-border/20 bg-gradient-to-r from-primary/[0.04] to-transparent">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl gradient-brand flex items-center justify-center shadow-md shadow-blue-500/25">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <div>
              <p className="text-sm font-bold text-foreground flex items-center gap-2">
                AI Summary
                <span className="text-[10px] uppercase tracking-widest px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800/40">
                  Generated
                </span>
              </p>
              {filename && (
                <p className="text-xs text-muted-foreground flex items-center gap-1.5 mt-0.5 truncate max-w-[18rem]">
                  <FileText className="h-3 w-3 shrink-0" />
                  {filename}
                </p>
              )}
            </div>
          </div>

          <button
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-background/70 border border-border/50 hover:bg-accent/10 transition-colors text-foreground/80"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-green-500" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            {copied ? "Copied" : "Copy"}
          </button>
        </div>

        {/* Stat pills */}
        <div className="flex flex-wrap gap-2 mt-4">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800/40">
            <Clock className="h-3 w-3" />
            {stats.minutes} min read
          </span>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/40">
            <Type className="h-3 w-3" />
            {stats.words.toLocaleString()} words
          </span>
          {typeof flashcardCount === "number" && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400 border border-purple-200 dark:border-purple-800/40">
              <Sparkles className="h-3 w-3" />
              {flashcardCount} flashcards
            </span>
          )}
          {typeof quizCount === "number" && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800/40">
              <Type className="h-3 w-3" />
              {quizCount} quiz questions
            </span>
          )}
          {createdAt && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-muted/50 text-muted-foreground border border-border/40">
              <CalendarDays className="h-3 w-3" />
              {createdAt}
            </span>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-6 sm:p-8 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-muted-foreground/20 [&::-webkit-scrollbar-track]:bg-transparent">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="max-w-none"
        >
          <div className="summary-markdown space-y-4 text-[15px] leading-7 text-foreground/85">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                h1: ({ children }) => (
                  <h1 className="text-2xl font-extrabold text-foreground tracking-tight mt-2 mb-4 text-balance">
                    {children}
                  </h1>
                ),
                h2: ({ children }) => (
                  <h2 className="text-xl font-bold text-foreground tracking-tight mt-8 mb-3 flex items-start">
                    {headingIcon(2)}
                    <span>{children}</span>
                  </h2>
                ),
                h3: ({ children }) => (
                  <h3 className="text-lg font-bold text-foreground mt-6 mb-2">
                    {children}
                  </h3>
                ),
                h4: ({ children }) => (
                  <h4 className="text-base font-semibold text-foreground mt-5 mb-2">
                    {children}
                  </h4>
                ),
                p: ({ children }) => (
                  <p className="text-pretty">{children}</p>
                ),
                strong: ({ children }) => (
                  <strong className="font-bold text-foreground">
                    {children}
                  </strong>
                ),
                em: ({ children }) => (
                  <em className="italic text-foreground/90">{children}</em>
                ),
                a: ({ children, href }) => (
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 dark:text-blue-400 underline underline-offset-2 hover:text-blue-500 dark:hover:text-blue-300"
                  >
                    {children}
                  </a>
                ),
                ul: ({ children }) => (
                  <ul className="space-y-2 my-3 pl-5 list-none">
                    {children}
                  </ul>
                ),
                ol: ({ children }) => (
                  <ol className="space-y-2 my-3 pl-5 list-decimal marker:text-blue-500/80">
                    {children}
                  </ol>
                ),
                li: ({ children }) => (
                  <li className="relative pl-1 text-pretty">{children}</li>
                ),
                blockquote: ({ children }) => (
                  <blockquote className="border-l-[3px] border-blue-500/60 pl-4 py-1 my-4 text-foreground/80 italic bg-blue-50/50 dark:bg-blue-950/20 rounded-r-xl">
                    {children}
                  </blockquote>
                ),
                pre: ({ children }) => {
                  const child = (Array.isArray(children)
                    ? children[0]
                    : children) as ReactElement | undefined;
                  if (child && child.type === FlowchartDiagram) {
                    return <>{children}</>;
                  }
                  return (
                    <pre className="overflow-x-auto rounded-xl bg-muted/70 border border-border/30 p-4 my-4 text-sm leading-relaxed">
                      {children}
                    </pre>
                  );
                },
                code: ({ className, children }) => {
                  const lang = (className || "").replace(/^language-/, "");
                  const raw = Array.isArray(children)
                    ? children.join("")
                    : String(children || "");
                  if (lang === "flowchart") {
                    const data = parseFlowchartBlock(raw);
                    if (data) return <FlowchartDiagram data={data} />;
                    return null;
                  }
                  const isBlock = /language-/.test(className || "");
                  if (isBlock) {
                    return (
                      <code className={`${className} font-mono text-[13px]`}>
                        {children}
                      </code>
                    );
                  }
                  return (
                    <code className="px-1.5 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 text-[13px] font-mono">
                      {children}
                    </code>
                  );
                },
                hr: () => (
                  <hr className="gradient-divider my-6 border-0" />
                ),
                table: ({ children }) => (
                  <div className="overflow-x-auto my-4 rounded-xl border border-border/30">
                    <table className="w-full text-sm border-collapse">
                      {children}
                    </table>
                  </div>
                ),
                th: ({ children }) => (
                  <th className="text-left font-bold text-foreground px-4 py-2.5 bg-muted/40 border-b border-border/40">
                    {children}
                  </th>
                ),
                td: ({ children }) => (
                  <td className="px-4 py-2 border-b border-border/20 align-top">
                    {children}
                  </td>
                ),
              }}
            >
              {summary}
            </ReactMarkdown>
          </div>
        </motion.div>
      </div>
    </Card>
  );
}
