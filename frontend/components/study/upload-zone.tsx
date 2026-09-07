"use client";

import { useCallback, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  UploadCloud,
  Link as LinkIcon,
  File as FileIcon,
  FileText,
  Youtube,
  Loader2,
X,
  AlertCircle,
  CheckCircle2,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { recordAction } from "@/lib/gamification";
import { API_BASE } from "@/lib/api";
import { cn } from "@/lib/utils";

const ACCEPT = ".pdf,.docx,.txt";
const MAX_MB = 10;

const FORMATS = [
  { label: "PDF", icon: FileText },
  { label: "DOCX", icon: FileText },
  { label: "TXT", icon: FileText },
];

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function UploadZone() {
  const [mode, setMode] = useState<"file" | "link">("file");
  const [input, setInput] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const { user } = useAuth();

  const handleUpload = async () => {
    // Validation
    if (!input && !selectedFile) {
      setErrorMsg(
        mode === "file" ? "Choose a file to analyze" : "Paste a link to analyze",
      );
      return;
    }

    // Check authentication
    if (!user) {
      router.push("/login");
      return;
    }

    setIsProcessing(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const formData = new FormData();

      // Append file if selected
      if (selectedFile) {
        formData.append("file", selectedFile);
      }

      // Append video URL if provided
      if (input) {
        formData.append("videoUrl", input);
      }

      const response = await fetch(`${API_BASE}/upload`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${user?.token}`,
        },
        body: formData,
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setSuccessMsg("Analyzed successfully. Preparing your study workspace…");
        // Award XP for document upload
        try {
          await recordAction(user.token, "DOCUMENT_UPLOAD");
        } catch (xpErr) {
          console.error("XP award error:", xpErr);
        }
        // Reset form
        setSelectedFile(null);
        setInput("");
        // Redirect after delay
        setTimeout(() => {
          router.push(`/documents/${data.data._id}`);
        }, 1000);
      } else {
        // Handle specific error messages from backend
        let errorMessage = data.message || data.error || "Upload failed";

        if (errorMessage.includes("extract")) {
          errorMessage =
            "Could not extract text from file. Please try a different file format (PDF, DOCX, or TXT).";
        } else if (
          errorMessage.includes("AI") ||
          errorMessage.includes("generate")
        ) {
          errorMessage =
            "AI analysis failed. Your document has been uploaded and will be analyzed shortly.";
        } else if (response.status === 401) {
          errorMessage = "Authentication required. Please log in again.";
          router.push("/login");
        } else if (response.status === 413) {
          errorMessage = `File too large. Please upload a file smaller than ${MAX_MB}MB.`;
        }

        setErrorMsg(errorMessage);
      }
    } catch (err) {
      console.error("Upload error:", err);
      setErrorMsg(
        "Failed to connect to server. Please check if the backend is running.",
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const setFile = (file: File) => {
    const validTypes = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "text/plain",
    ];
    if (!validTypes.includes(file.type)) {
      setErrorMsg("Invalid file type. Please upload PDF, DOCX, or TXT files only.");
      return;
    }
    if (file.size > MAX_MB * 1024 * 1024) {
      setErrorMsg(`File too large. Maximum file size is ${MAX_MB}MB.`);
      return;
    }
    setSelectedFile(file);
    setErrorMsg("");
    setSuccessMsg("");
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) setFile(file);
  }, []);

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !isProcessing) {
      handleUpload();
    }
  };

  const canSubmit = (mode === "file" && !!selectedFile) || (mode === "link" && input.trim().length > 0);

  return (
    <div className="w-full space-y-3">
      {/* Status banners */}
      {errorMsg && (
        <div className="flex items-center justify-center gap-2 rounded-xl border border-destructive/30 bg-destructive/5 px-3 py-2.5 text-sm text-destructive animate-in fade-in slide-in-from-top-1">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span className="text-center">{errorMsg}</span>
        </div>
      )}
      {successMsg && (
        <div className="flex items-center justify-center gap-2 rounded-xl border border-emerald-300/40 bg-emerald-500/10 px-3 py-2.5 text-sm text-emerald-600 animate-in fade-in slide-in-from-top-1 dark:border-emerald-400/20 dark:text-emerald-400">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span className="text-center">{successMsg}</span>
        </div>
      )}

      {/* Mode switch */}
      <div className="flex w-fit items-center gap-0.5 rounded-xl border border-border bg-background p-1">
        <button
          type="button"
          onClick={() => {
            setMode("file");
            setErrorMsg("");
            setSuccessMsg("");
          }}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer",
            mode === "file"
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          <UploadCloud className="h-3.5 w-3.5" />
          Upload file
        </button>
        <button
          type="button"
          onClick={() => {
            setMode("link");
            setErrorMsg("");
            setSuccessMsg("");
          }}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer",
            mode === "link"
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          <Youtube className="h-3.5 w-3.5" />
          Paste link
        </button>
      </div>

      {mode === "file" ? (
        /* Dropzone */
        <div
          onDragOver={(e) => {
            e.preventDefault();
            if (!isProcessing) setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => !isProcessing && inputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if ((e.key === "Enter" || e.key === " ") && !isProcessing) {
              inputRef.current?.click();
            }
          }}
          aria-label="Upload a document"
          className={cn(
            "group relative cursor-pointer rounded-2xl border-2 border-dashed px-6 py-8 text-center transition-all duration-200",
            isDragging
              ? "border-primary bg-primary/[0.06]"
              : "border-border bg-background hover:border-primary/50 hover:bg-secondary/40",
          )}
        >
          {/* Hidden input */}
          <input
            ref={inputRef}
            type="file"
            className="hidden"
            accept={ACCEPT}
            onChange={handleFileChange}
            disabled={isProcessing}
          />

          {/* Selected file state */}
          {selectedFile ? (
            <div className="flex flex-col items-center gap-3" onClick={(e) => e.stopPropagation()}>
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <FileIcon className="h-6 w-6" />
              </span>
              <div className="max-w-full">
                <p className="truncate text-sm font-semibold">{selectedFile.name}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">{formatSize(selectedFile.size)}</p>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  if (inputRef.current) inputRef.current.value = "";
                  setSelectedFile(null);
                  setErrorMsg("");
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:border-destructive/40 hover:text-destructive cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
                Remove
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3">
              <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-border bg-secondary/60 text-primary transition-transform group-hover:-translate-y-0.5">
                <UploadCloud className="h-7 w-7" />
              </span>
              <div>
                <p className="text-sm font-semibold">
                  <span className="text-primary">Browse files</span> or drag & drop
                </p>
                <p className="mt-1 text-xs text-muted-foreground">PDF, DOCX, or TXT · up to {MAX_MB} MB</p>
              </div>
              <div className="flex items-center gap-2">
                {FORMATS.map((f) => (
                  <span
                    key={f.label}
                    className="inline-flex items-center gap-1 rounded-md border border-border bg-background px-2 py-0.5 text-[11px] font-medium text-muted-foreground"
                  >
                    <f.icon className="h-3 w-3 text-primary" />
                    {f.label}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Link input */
        <div className="rounded-2xl border-2 border-dashed border-border bg-background p-4">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-secondary/70 text-primary">
              <LinkIcon className="h-4 w-4" />
            </span>
            <input
              type="url"
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                setErrorMsg("");
                setSuccessMsg("");
              }}
              onKeyDown={handleKeyPress}
              placeholder="Paste a YouTube or article link…"
              disabled={isProcessing}
              className="h-9 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            />
            {input && !isProcessing && (
              <button
                onClick={() => {
                  setInput("");
                  setErrorMsg("");
                }}
                aria-label="Clear link"
                className="text-muted-foreground transition-colors hover:text-foreground cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <p className="mt-2 pl-[46px] text-xs text-muted-foreground">
            <Youtube className="mr-1 inline h-3 w-3" />
            Pastes become their own study workspace with summaries, flashcards and quizzes.
          </p>
        </div>
      )}

      {/* Primary action */}
      <div className="flex items-center justify-between gap-3">
        <p className="hidden text-[11px] font-medium uppercase tracking-wider text-muted-foreground sm:block">
          +50 XP per upload
        </p>
        <Button
          onClick={handleUpload}
          size="lg"
          disabled={!canSubmit || isProcessing}
          className="w-full sm:w-auto sm:px-5"
        >
          {isProcessing ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Analyzing…
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              Analyze
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </Button>
      </div>
    </div>
  );
}