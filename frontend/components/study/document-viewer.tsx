"use client";

import { useState } from "react";
import {
  FileText,
  ExternalLink,
  Download,
  FileDown,
  Loader2,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { API_BASE, documentFileUrl } from "@/lib/api";

interface DocumentViewerProps {
  documentId: string;
  filename: string;
  token?: string | null;
  fileMimeType?: string;
}

function fileBadge(mime?: string) {
  if (!mime) return { label: "DOCUMENT", color: "bg-primary/10 text-primary border-primary/20" };
  if (mime.includes("pdf")) return { label: "PDF", color: "bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 border-red-200 dark:border-red-800/40" };
  if (mime.includes("word") || mime.includes("officedocument.wordprocessing")) {
    return { label: "DOCX", color: "bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-800/40" };
  }
  if (mime.includes("text/plain")) return { label: "TXT", color: "bg-slate-50 dark:bg-slate-950/40 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800/40" };
  return { label: "DOCUMENT", color: "bg-primary/10 text-primary border-primary/20" };
}

export function DocumentViewer({ documentId, filename, token, fileMimeType }: DocumentViewerProps) {
  const [loading, setLoading] = useState(true);
  const badge = fileBadge(fileMimeType);

  return (
    <Card className="rounded-2xl border border-border bg-card border-border/30 flex flex-col overflow-hidden h-full">
      {/* Header */}
      <div className="px-5 py-4 border-b border-border/20 bg-gradient-to-r from-primary/[0.04] to-transparent flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center shadow-md shadow-blue-500/25 shrink-0">
            <FileText className="h-5 w-5 text-white" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-foreground truncate">{filename}</p>
            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] uppercase tracking-widest font-bold border ${badge.color}`}>
              {badge.label}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <a
            href={documentFileUrl(documentId, token)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-background/70 border border-border/50 hover:bg-accent/10 transition-colors text-foreground/80"
            title="Open in new tab"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Open</span>
          </a>
          <a
            href={`${API_BASE}/content/documents/${documentId}/file?token=${encodeURIComponent(token || "")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-background/70 border border-border/50 hover:bg-accent/10 transition-colors text-foreground/80"
            title="Download"
          >
            <Download className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Download</span>
          </a>
        </div>
      </div>

      {/* Viewer */}
      <div className="relative flex-1 bg-muted/20">
        {loading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-background/60 backdrop-blur-sm z-10">
            <Loader2 className="h-7 w-7 animate-spin text-primary" />
            <p className="text-xs text-muted-foreground">Loading document...</p>
          </div>
        )}
        <iframe
          src={documentFileUrl(documentId, token)}
          onLoad={() => setLoading(false)}
          className="w-full h-[520px] lg:h-[680px] border-0"
          title={filename}
        />
      </div>

      {/* Footer hint */}
      <div className="px-5 py-2.5 border-t border-border/20 flex items-center gap-2 text-[11px] text-muted-foreground/70 bg-background/40">
        <FileDown className="h-3.5 w-3.5 shrink-0" />
        <span>Inline preview · Use Open for a full-screen view</span>
      </div>
    </Card>
  );
}
