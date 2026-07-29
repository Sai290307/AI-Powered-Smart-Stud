"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Send,
  Paperclip,
  Mic,
  Sparkles,
  User,
  FileText,
  Video,
  File,
  Settings,
  ThumbsUp,
  ThumbsDown,
  Copy,
  Volume2,
  X,
  Eye,
  EyeOff,
  Menu,
  MessageSquare,
  FileQuestion,
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  feedback?: "positive" | "negative";
  files?: UploadedFile[];
}

interface UploadedFile {
  id: string;
  name: string;
  type: "document" | "video" | "image";
  size: string;
  url?: string;
}

export function ChatArea() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      role: "assistant",
      content:
        "👋 Hello! I'm AgentTube AI, your learning companion. Upload a document or ask me anything about your study material. How can I assist you today?",
      timestamp: new Date(),
    },
  ]);

  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [showFiles, setShowFiles] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const { user } = useAuth();

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [input]);

  const handleSend = async () => {
    if (!input.trim() && uploadedFiles.length === 0) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input,
      timestamp: new Date(),
      files: uploadedFiles.length > 0 ? [...uploadedFiles] : undefined,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setUploadedFiles([]);
    setIsTyping(true);

    try {
      const contextMessages = messages.slice(-4).map((m) => ({
        role: m.role,
        content: m.content,
      }));
      contextMessages.push({ role: "user", content: userMessage.content });

      const promptText = contextMessages
        .map((m) => `${m.role}: ${m.content}`)
        .join("\\n");

      const response = await fetch(
        "http://localhost:5000/api/ai/generate-text",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${user?.token}`,
          },
          body: JSON.stringify({ prompt: promptText }),
        },
      );

      if (response.ok) {
        const data = await response.json();
        const assistantMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content:
            data.generatedText || "Sorry, I couldn't generate a response.",
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, assistantMessage]);
      } else {
        throw new Error("Failed to fetch response");
      }
    } catch (error) {
      console.error("Chat error:", error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content:
          "Sorry, I encountered an error. Please check your connection or try again later.",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const newFiles: UploadedFile[] = Array.from(files).map((file) => ({
      id: Date.now().toString() + file.name,
      name: file.name,
      type: file.type.includes("video")
        ? "video"
        : file.type.includes("image")
          ? "image"
          : "document",
      size: `${(file.size / 1024 / 1024).toFixed(2)} MB`,
      url: URL.createObjectURL(file),
    }));

    setUploadedFiles((prev) => [...prev, ...newFiles]);
  };

  const removeFile = (id: string) => {
    setUploadedFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const getFileIcon = (type: UploadedFile["type"]) => {
    switch (type) {
      case "video":
        return Video;
      case "image":
        return File;
      default:
        return FileText;
    }
  };

  const handleFeedback = (
    messageId: string,
    feedback: "positive" | "negative",
  ) => {
    setMessages((prev) =>
      prev.map((msg) => (msg.id === messageId ? { ...msg, feedback } : msg)),
    );
  };

  const handleCopy = (content: string) => {
    navigator.clipboard.writeText(content);
  };

  const handleSpeak = (content: string) => {
    if ("speechSynthesis" in window) {
      const utterance = new SpeechSynthesisUtterance(
        content.replace(/\*\*(.*?)\*\*/g, "$1"),
      );
      speechSynthesis.speak(utterance);
    }
  };

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-1/2 -left-1/4 w-[200%] h-[200%]">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10 dark:opacity-5 animate-blob"></div>
          <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-cyan-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10 dark:opacity-5 animate-blob animation-delay-2000"></div>
          <div className="absolute bottom-1/4 left-1/2 w-96 h-96 bg-indigo-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10 dark:opacity-5 animate-blob animation-delay-4000"></div>
        </div>
      </div>

      {/* MOBILE HEADER */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-card/80 backdrop-blur-xl border-b border-border p-4 flex items-center justify-between">
        <button
          onClick={toggleSidebar}
          className="p-2 rounded-lg bg-muted hover:bg-muted/70 transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-linear-to-r from-blue-600 to-cyan-500 flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold">AgentTube</span>
        </div>
        <div className="w-8" /> {/* Spacer for alignment */}
      </div>

      {/* LEFT SIDEBAR */}
      <div
        className={`${sidebarOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0 fixed lg:relative z-40 w-full lg:w-80 h-full bg-card border-r border-border transition-transform duration-300 ease-in-out`}
      >
        <div className="h-full flex flex-col">
          {/* Sidebar Header */}
          <div className="p-4 border-b border-border">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-xl">AI Chat</h2>
              <button
                onClick={toggleSidebar}
                className="lg:hidden p-2 rounded-lg bg-muted hover:bg-muted/70 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Sidebar Content */}
          <div className="flex-1 overflow-y-auto p-4">
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Ask questions about your study materials, get explanations, and
                generate learning resources.
              </p>
              <div className="space-y-2">
                <h3 className="font-semibold text-sm flex items-center gap-2">
                  <MessageSquare className="w-4 h-4" />
                  Quick Prompts
                </h3>
                {[
                  "Explain this concept",
                  "Create a summary",
                  "Generate practice questions",
                  "Make flashcards",
                ].map((item, i) => (
                  <div
                    key={i}
                    onClick={() => setInput(item)}
                    className="p-3 rounded-lg bg-muted/50 hover:bg-muted/70 transition-colors cursor-pointer group flex items-center justify-between"
                  >
                    <span className="text-sm truncate">{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar Footer */}
          <div className="p-4 border-t border-border">
            <div className="flex items-center gap-3">
              <Link href="/profile">
                <div className="w-10 h-10 rounded-full bg-linear-to-r from-blue-600 to-cyan-500 flex items-center justify-center text-white font-bold text-sm">
                  {user?.name?.charAt(0)?.toUpperCase() || "U"}
                </div>
              </Link>
              <div className="flex-1">
                <div className="font-medium text-sm truncate">
                  {user?.name || "User"}
                </div>
                <div className="text-xs text-muted-foreground truncate">
                  {user?.email || ""}
                </div>
              </div>
              <Link href="/settings">
                <button className="p-2 rounded-lg bg-muted hover:bg-muted/70 transition-colors">
                  <Settings className="w-4 h-4" />
                </button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* BACKDROP FOR MOBILE SIDEBAR */}
      {sidebarOpen && (
        <div
          className="lg:hidden fixed inset-0 z-30 bg-black/50"
          onClick={toggleSidebar}
        ></div>
      )}

      {/* MAIN CONTENT AREA */}
      <div className="flex-1 flex flex-col relative pt-16 lg:pt-0">
        {/* Desktop Header */}
        <div className="hidden lg:flex border-b border-border p-4 items-center justify-between bg-card/50 backdrop-blur-xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-linear-to-r from-blue-600 to-cyan-500 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold">AgentTube AI</h1>
              <p className="text-xs text-muted-foreground">
                AI-Powered Learning Assistant
              </p>
            </div>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 md:px-6 py-6">
          <div className="max-w-4xl mx-auto space-y-8">
            <AnimatePresence initial={false}>
              {messages.map((message) => (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className={cn(
                    "flex gap-4",
                    message.role === "user" && "flex-row-reverse",
                  )}
                >
                  {/* Avatar */}
                  <div
                    className={cn(
                      "w-12 h-12 rounded-xl flex items-center justify-center shrink-0",
                      message.role === "assistant"
                        ? "bg-linear-to-r from-blue-600 to-cyan-500 shadow-md"
                        : "bg-linear-to-r from-purple-600 to-indigo-500 shadow-md",
                    )}
                  >
                    {message.role === "assistant" ? (
                      <Sparkles className="w-6 h-6 text-white" />
                    ) : (
                      <User className="w-6 h-6 text-white" />
                    )}
                  </div>

                  {/* Content */}
                  <div
                    className={cn(
                      "flex-1 space-y-3",
                      message.role === "user" && "flex flex-col items-end",
                    )}
                  >
                    {/* Timestamp */}
                    <div
                      className={cn(
                        "text-xs text-muted-foreground",
                        message.role === "user" ? "text-right" : "text-left",
                      )}
                    >
                      {message.timestamp.toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </div>

                    {/* Files */}
                    {message.files && message.files.length > 0 && (
                      <div className="flex flex-wrap gap-3">
                        {message.files.map((file) => {
                          const Icon = getFileIcon(file.type);
                          return (
                            <div
                              key={file.id}
                              className="flex items-center gap-3 px-4 py-3 rounded-xl bg-card border border-border group relative"
                            >
                              <Icon className="w-5 h-5 text-blue-500" />
                              <div className="flex-1 min-w-0">
                                <div className="font-medium text-sm truncate">
                                  {file.name}
                                </div>
                                <div className="text-xs text-muted-foreground">
                                  {file.size}
                                </div>
                              </div>
                              <button
                                onClick={() => removeFile(file.id)}
                                className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded-lg hover:bg-muted"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Message bubble */}
                    <div
                      className={cn(
                        "rounded-2xl px-6 py-5 max-w-full shadow-sm",
                        message.role === "assistant"
                          ? "bg-card border border-border"
                          : "bg-linear-to-r from-blue-600 to-cyan-500 text-white",
                      )}
                    >
                      <div className="prose prose-sm dark:prose-invert max-w-none">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                          {message.content}
                        </ReactMarkdown>
                      </div>
                    </div>

                    {/* Message actions */}
                    {message.role === "assistant" && (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleFeedback(message.id, "positive")}
                          className={cn(
                            "p-2.5 rounded-xl transition-colors",
                            message.feedback === "positive"
                              ? "bg-green-500/20 text-green-500"
                              : "bg-muted hover:bg-muted/70",
                          )}
                        >
                          <ThumbsUp className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleFeedback(message.id, "negative")}
                          className={cn(
                            "p-2.5 rounded-xl transition-colors",
                            message.feedback === "negative"
                              ? "bg-red-500/20 text-red-500"
                              : "bg-muted hover:bg-muted/70",
                          )}
                        >
                          <ThumbsDown className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleCopy(message.content)}
                          className="p-2.5 rounded-xl bg-muted hover:bg-muted/70 transition-colors"
                        >
                          <Copy className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleSpeak(message.content)}
                          className="p-2.5 rounded-xl bg-muted hover:bg-muted/70 transition-colors"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {/* Typing indicator */}
            {isTyping && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex gap-4"
              >
                <div className="w-12 h-12 rounded-xl bg-linear-to-r from-blue-600 to-cyan-500 flex items-center justify-center shadow-md">
                  <Sparkles className="w-6 h-6 text-white" />
                </div>
                <div className="bg-card border border-border rounded-2xl px-6 py-5 shadow-sm">
                  <div className="flex gap-2">
                    <div
                      className="w-2.5 h-2.5 bg-muted-foreground rounded-full animate-bounce"
                      style={{ animationDelay: "0ms" }}
                    />
                    <div
                      className="w-2.5 h-2.5 bg-muted-foreground rounded-full animate-bounce"
                      style={{ animationDelay: "150ms" }}
                    />
                    <div
                      className="w-2.5 h-2.5 bg-muted-foreground rounded-full animate-bounce"
                      style={{ animationDelay: "300ms" }}
                    />
                  </div>
                </div>
              </motion.div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input */}
        <div className="border-t border-border p-4 bg-card/50 backdrop-blur-xl">
          <div className="max-w-4xl mx-auto">
            {/* Quick Actions */}
            <div className="flex flex-wrap gap-2 mb-4">
              {[
                { icon: FileText, label: "Summary" },
                { icon: FileQuestion, label: "Quiz" },
              ].map((tool, i) => {
                const Icon = tool.icon;
                return (
                  <button
                    key={i}
                    onClick={() =>
                      setInput(
                        `Generate a ${tool.label.toLowerCase()} for my current topic`,
                      )
                    }
                    className="flex items-center gap-2 px-3 py-2 bg-muted hover:bg-muted/70 rounded-full text-sm transition-colors"
                  >
                    <Icon className="w-4 h-4" />
                    <span>{tool.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Uploaded files preview */}
            {uploadedFiles.length > 0 && (
              <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="text-sm font-medium">
                    Attached Files ({uploadedFiles.length})
                  </div>
                  <button
                    onClick={() => setShowFiles(!showFiles)}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    {showFiles ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>

                {showFiles && (
                  <div className="flex flex-wrap gap-3">
                    {uploadedFiles.map((file) => {
                      const Icon = getFileIcon(file.type);
                      return (
                        <div
                          key={file.id}
                          className="flex items-center gap-3 px-4 py-3 rounded-xl bg-card border border-border group relative"
                        >
                          <Icon className="w-5 h-5 text-blue-500" />
                          <div className="flex-1 min-w-0">
                            <div className="font-medium text-sm truncate">
                              {file.name}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {file.size}
                            </div>
                          </div>
                          <button
                            onClick={() => removeFile(file.id)}
                            className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded-lg hover:bg-muted"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            <div className="flex items-end gap-4">
              <div className="flex-1 relative">
                <textarea
                  ref={textareaRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSend();
                    }
                  }}
                  placeholder="Ask a question or upload a file..."
                  rows={1}
                  className="w-full resize-none bg-card border border-border rounded-2xl px-6 py-4 pr-24 outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 min-h-16 shadow-sm"
                />
                <div className="absolute right-4 bottom-4 flex items-center gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    className="hidden"
                    accept=".pdf,.doc,.docx,.ppt,.pptx,.txt,.mp4,.mov,.jpg,.jpeg,.png"
                    onChange={handleFileUpload}
                    multiple
                  />
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="p-2.5 rounded-xl bg-muted hover:bg-muted/70 transition-colors"
                  >
                    <Paperclip className="w-5 h-5 text-muted-foreground" />
                  </button>
                  <button className="p-2.5 rounded-xl bg-muted hover:bg-muted/70 transition-colors">
                    <Mic className="w-5 h-5 text-muted-foreground" />
                  </button>
                </div>
              </div>
              <button
                onClick={handleSend}
                disabled={!input.trim() && uploadedFiles.length === 0}
                className={cn(
                  "h-14 w-14 rounded-2xl flex items-center justify-center transition-all shadow-md",
                  input.trim() || uploadedFiles.length > 0
                    ? "bg-linear-to-r from-blue-600 to-cyan-500 text-white hover:shadow-lg"
                    : "bg-muted text-muted-foreground",
                )}
              >
                <Send className="w-6 h-6" />
              </button>
            </div>

            <div className="flex items-center justify-center mt-4 text-xs text-muted-foreground">
              <span>AI can make mistakes. Double-check important info.</span>
            </div>
          </div>
        </div>
      </div>

      {/* Animation styles */}
      <style jsx global>{`
        @keyframes blob {
          0% {
            transform: translate(0px, 0px) scale(1);
          }
          33% {
            transform: translate(30px, -50px) scale(1.1);
          }
          66% {
            transform: translate(-20px, 20px) scale(0.9);
          }
          100% {
            transform: translate(0px, 0px) scale(1);
          }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
      `}</style>
    </div>
  );
}
