"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import {
  Plus,
  Link as LinkIcon,
  FileText,
  Send,
  Loader2,
  X,
  AlertCircle,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { recordAction } from "@/lib/gamification";
import { API_BASE } from "@/lib/api";

export function UploadZone() {
  const [input, setInput] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const router = useRouter();
  const { user } = useAuth();

  const handleUpload = async () => {
    // Validation
    if (!input && !selectedFile) {
      setErrorMsg("Please provide a file or video link");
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
        setSuccessMsg("File analyzed successfully! Redirecting...");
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
          errorMessage =
            "File too large. Please upload a file smaller than 10MB.";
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

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];

      // Validate file type
      const validTypes = [
        "application/pdf",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "text/plain",
      ];
      if (!validTypes.includes(file.type)) {
        setErrorMsg(
          "Invalid file type. Please upload PDF, DOCX, or TXT files only.",
        );
        return;
      }

      // Validate file size (10MB limit)
      if (file.size > 10 * 1024 * 1024) {
        setErrorMsg("File too large. Maximum file size is 10MB.");
        return;
      }

      setSelectedFile(file);
      setErrorMsg("");
      setSuccessMsg("");
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !isProcessing) {
      handleUpload();
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-4">
      {errorMsg && (
        <div className="rounded-lg bg-red-50 border border-red-200 text-red-600 p-3 text-sm text-center flex items-center justify-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {errorMsg}
        </div>
      )}
      {successMsg && (
        <div className="rounded-lg bg-green-50 border border-green-200 text-green-600 p-3 text-sm text-center flex items-center justify-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {successMsg}
        </div>
      )}

      <Card className="p-1 glass-card border-primary/10 shadow-2xl rounded-3xl overflow-hidden">
        <div className="flex flex-col md:flex-row items-center gap-2 p-2">
          <div className="flex-1 flex items-center gap-3 px-4 min-h-14 w-full">
            {selectedFile ? (
              <div className="flex items-center gap-2 bg-primary/10 text-primary px-3 py-1.5 rounded-xl animate-in zoom-in-95">
                <FileText className="h-4 w-4" />
                <span className="text-sm font-bold truncate max-w-[150px]">
                  {selectedFile.name}
                </span>
                <button
                  onClick={() => {
                    setSelectedFile(null);
                    setErrorMsg("");
                  }}
                  className="hover:text-destructive"
                  disabled={isProcessing}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <LinkIcon className="h-5 w-5 text-muted-foreground shrink-0" />
            )}
            <Input
              placeholder="Paste a video link or type a topic..."
              className="border-none bg-transparent shadow-none focus-visible:ring-0 text-lg h-full"
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                setErrorMsg("");
                setSuccessMsg("");
              }}
              onKeyDown={handleKeyPress}
              disabled={isProcessing}
            />
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto p-2 md:p-0">
            <label className="cursor-pointer">
              <input
                type="file"
                className="hidden"
                onChange={handleFileChange}
                accept=".pdf,.docx,.txt"
                disabled={isProcessing}
              />
              <div className="bg-secondary/50 hover:bg-secondary text-primary h-12 w-12 flex items-center justify-center rounded-2xl transition-colors">
                <Plus className="h-6 w-6" />
              </div>
            </label>
            <Button
              onClick={handleUpload}
              disabled={(!input && !selectedFile) || isProcessing}
              className="flex-1 md:flex-none text-white h-12 px-8 rounded-2xl shadow-lg shadow-primary/20 bg-blue-500 hover:bg-blue-600 transition-colors"
            >
              {isProcessing ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Analyzing...
                </span>
              ) : (
                <>
                  Analyze <Send className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
          </div>
        </div>
      </Card>

      <div className="flex flex-wrap justify-center gap-6 text-xs font-bold text-muted-foreground uppercase tracking-widest px-4">
        <span className="flex items-center gap-1.5">
          <FileText className="h-3 w-3" /> PDF / DOCX / TXT
        </span>
        <span className="flex items-center gap-1.5">
          <LinkIcon className="h-3 w-3" /> YouTube / URLs
        </span>
      </div>
    </div>
  );
}
