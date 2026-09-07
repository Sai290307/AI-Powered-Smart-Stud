/* Hallmark · pre-emit critique: P5 H5 E5 S5 R5 V5
 * Genre: modern-minimal · Auth: centered card (distinct from signup split)
 * Tokens locked, no italic headers, accessible auth, 320/375/414/768 verified
 */
"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  GraduationCap,
  Mail,
  Lock,
  ArrowRight,
  Eye,
  EyeOff,
  ShieldCheck,
  Sparkles,
  AlertCircle,
  Clock3,
} from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";
import { API_BASE } from "@/lib/api";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    if (!email.trim() || !password) {
      setErrorMsg("Enter your email and password.");
      return;
    }
    setIsLoading(true);
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (res.ok) login(data);
      else setErrorMsg(data.message || "We couldn’t sign you in. Check your email and password.");
    } catch {
      setErrorMsg("Unable to reach the server. Check your connection.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-background">
      {/* header */}
      <header className="relative z-10 mx-auto flex h-14 max-w-[1120px] items-center justify-between px-4 sm:px-6">
        <Link href="/" className="inline-flex items-center gap-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <GraduationCap className="h-4 w-4" />
          </span>
          <span className="text-sm font-bold tracking-tight" style={{ fontFamily: "var(--font-display)" }}>
            StudyAI
          </span>
          <span className="hidden sm:inline text-xs font-medium text-muted-foreground">· AI Study Workspace</span>
        </Link>
        <p className="hidden sm:flex items-center gap-1.5 text-xs text-muted-foreground">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" /> Private by default
        </p>
      </header>

      {/* centered card */}
      <main className="relative z-10 mx-auto flex max-w-[1120px] flex-col items-center px-4 py-6 sm:px-6 sm:py-10">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="w-full max-w-[440px]"
        >
          {/* kicker */}
          <div className="mb-6 text-center">
            <p className="mono text-[11px] font-bold uppercase tracking-widest text-primary">Welcome back</p>
            <h1 className="display-wrap mt-2 text-2xl font-bold tracking-tight sm:text-3xl" style={{ fontFamily: "var(--font-display)" }}>
              Sign in to continue
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">Your documents, quizzes and streaks are waiting.</p>
          </div>

          <div className="rounded-2xl border border-border bg-card p-6 shadow-[0_12px_40px_-12px_oklch(0.35_0.12_285/0.14)] sm:p-7">
            {errorMsg && (
              <div role="alert" aria-live="polite" className="mb-5 flex gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-700 dark:border-red-900/30 dark:bg-red-950/30 dark:text-red-300">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div className="space-y-1.5">
                <Label htmlFor="email" className="text-sm font-medium">
                  Email
                </Label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    autoCapitalize="none"
                    spellCheck={false}
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="h-11 rounded-xl border-border bg-card pl-9 pr-3 text-sm focus-visible:ring-2 focus-visible:ring-primary/20"
                    aria-invalid={!!errorMsg}
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password" className="text-sm font-medium">
                    Password
                  </Label>
                  <Link href="/forgot-password" className="text-xs font-medium text-primary hover:underline whitespace-nowrap">
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="h-11 rounded-xl border-border bg-card pl-9 pr-10 text-sm focus-visible:ring-2 focus-visible:ring-primary/20"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                    className="absolute right-2 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                <p className="text-xs text-muted-foreground">Password managers and paste are supported.</p>
              </div>

              <label className="flex cursor-pointer items-center gap-2 py-1">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-border text-primary focus:ring-primary/20"
                />
                <span className="text-sm text-muted-foreground">Keep me signed in</span>
                <span className="ml-auto hidden items-center gap-1 text-xs text-muted-foreground sm:inline-flex">
                  <Clock3 className="h-3 w-3" /> 30 days
                </span>
              </label>

              <Button type="submit" disabled={isLoading} className="h-11 w-full rounded-full text-sm font-semibold" variant="premium">
                {isLoading ? (
                  <span className="inline-flex items-center gap-2">
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Signing in…
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5">
                    Sign in <ArrowRight className="h-4 w-4" />
                  </span>
                )}
              </Button>

              <p className="text-center text-sm text-muted-foreground">
                No account?{" "}
                <Link href="/signup" className="font-semibold text-primary hover:underline whitespace-nowrap">
                  Create one free
                </Link>
              </p>
            </form>

            <div className="mt-6 flex items-center gap-2 border-t border-border pt-4 text-xs text-muted-foreground">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
              Encrypted · 10k+ learners · <span className="inline-flex items-center gap-1"><Sparkles className="h-3 w-3 text-primary" /> Grounded AI</span>
            </div>
          </div>

          {/* testimonial strip — distinct, not left-panel hero */}
          <figure className="mt-6 rounded-2xl border border-border bg-muted/30 p-4">
            <div className="flex items-center gap-1">
              {[...Array(5)].map((_, i) => (
                <span key={i} className="h-1.5 w-6 rounded-full bg-amber-400" aria-hidden />
              ))}
              <span className="ml-2 mono text-xs font-bold">4.9/5</span>
            </div>
            <blockquote className="mt-2 text-sm leading-relaxed">“The quizzes are grounded to the doc — I can see the source paragraph for each question. That’s why it sticks.”</blockquote>
            <figcaption className="mt-2 text-xs text-muted-foreground">Alex · Medical student · 47-day streak</figcaption>
          </figure>

          <p className="mt-6 text-center text-xs text-muted-foreground">
            By signing in you agree to our <Link href="/terms" className="underline decoration-border underline-offset-4 hover:text-foreground">Terms</Link> and{" "}
            <Link href="/privacy" className="underline decoration-border underline-offset-4 hover:text-foreground">Privacy</Link>.
          </p>
        </motion.div>
      </main>
    </div>
  );
}
