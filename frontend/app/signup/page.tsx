"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";
import { ArrowRight, Users, GraduationCap, ShieldCheck } from "lucide-react";
import Link from "next/link";

const Signup = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg("");

    try {
      const response = await fetch("http://localhost:5000/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        login(data);
      } else {
        setErrorMsg(data.message || "Registration failed");
      }
    } catch {
      setErrorMsg("Unable to connect to server");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-gradient-to-r from-blue-50 to-indigo-50 overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute top-1/4 -left-24 w-64 h-64 bg-blue-500/10 rounded-full blur-[80px] animate-spin-smaller" />
      <div className="absolute bottom-1/4 -right-24 w-72 h-72 bg-purple-500/15 rounded-full blur-[100px] animate-spin-smaller" />
      <div className="absolute top-1/2 -left-1/4 w-80 h-80 bg-indigo-500/10 rounded-full blur-[70px]" />

      <div className="relative z-10 flex flex-1 min-h-screen">
        <div className="hidden lg:flex flex-1 items-center px-12 py-16">
          {/* Hero Section */}
          <div className="text-center w-2/3 space-y-8">
            <div className="flex items-center justify-center gap-4">
              <div className="w-10 h-10 rounded-xl gradient-brand flex items-center justify-center shadow-lg shadow-blue-500/20">
                <GraduationCap className="h-5 w-5 text-white" />
              </div>
              <span className="text-3xl font-extrabold gradient-text">AgentTube</span>
            </div>

            <div>
              <p className="text-muted-foreground max-w-xl mx-auto">
                Create your free account and discover how AI can transform
                your learning materials into powerful study resources.
              </p>
            </div>

            <div className="flex flex-col space-y-3.5">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6}}
              >
                <div className="flex items-center gap-3 text-sm">
                  <BrainCircuit className="h-5 w-5 text-blue-500" />
                  <span className="font-medium text-blue-600 dark:text-blue-400">
                    AI-Powered Learning
                  </span>
                </motion.div>
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.15 }}
                >
                  <BrainCircuit className="h-5 w-5 text-blue-500" />
                  <span className="font-medium text-blue-600 dark:text-blue-400 group-hover:text-white transition-colors">
                    Personalized Experience
                  </span>
                </motion.div>
              </motion.div>

              <div className="mt-8">
                <div className="flex flex-col space-y-3">
                  <Button
                    variant="premium"
                    size="lg"
                    className="w-full h-12 text-base font-semibold py-6"
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <div className="flex items-center justify-center gap-2">
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Creating account...
                      </div>
                    ) : (
                      <div className="flex items-center justify-center gap-2">
                        Create Account
                        <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                      </div>
                    )}
                  </Button>
                  {isLoading && <div className="mt-2 text-sm text-muted-foreground">Creating account...</div>}
                </motion.div>
              </motion.div>
            </div>
          </div>
        </div>

        <div className="flex flex-1 items-center justify-center px-6 sm:px-12">
          {/* Signup Form Panel */}
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="w-full max-w-md"
          >
            <form className="space-y-5">
              {errorMsg && (
                <div className="mb-5 p-3.5 rounded-xl bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 text-sm text-center border border-red-200 dark:border-red-800/50">
                  ⚠️ {errorMsg}
                </motion.div>
              )}
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-foreground font-medium">
                    Full Name
                  </Label>
                  <Input
                    id="name"
                    type="text"
                    placeholder="John Doe"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="pl-11 pr-11 h-12 bg-background/50 border-border/50 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400/50 transition-all rounded-xl"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email" className="text-foreground font-medium">
                    Email address
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10 h-12 bg-background/50 border-border/50 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400/50 transition-all rounded-xl"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password" className="text-foreground font-medium">
                    Password
                  </Label>
                  <div className="relative group">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground transition-colors group-focus-within:text-blue-500" />
                    <Input
                      id="password"
                      type="password"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="pl-11 pr-11 h-12 bg-background/50 border-border/50 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400/50 transition-all rounded-xl"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => {/* This would be implemented in a full auth system */}}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {/* Eye icon would go here if implemented */}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <span className="w-4 h-4 rounded-full bg-primary/20 flex items-center justify-center text-blue-600 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800/30">
                      <Check className="w-3.5 h-3.5" />
                    </div>
                    <span className="ml-2">
                      <label className="flex items-center gap-2.5 cursor-pointer">
                        <input
                          type="checkbox"
                          className="w-4 h-4 text-blue-600 bg-background border-border rounded focus:ring-blue-500 focus:ring-offset-1 transition-colors"
                        />
                      </label>
                    </div>
                    <span className="ml-2 text-sm font-medium text-primary hover:text-primary/80 transition-colors">
                      I agree to the <Link href="/terms" className="underline">Terms of Service"
                    </span>
                  </div>
                </div>
              </div>

              <Button
                type="submit"
                size="lg"
                variant="premium"
                disabled={isLoading}
                className="w-full h-12"
              >
                {isLoading ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Creating account...
                  </div>
                } : (
                  <div className="flex items-center justify-center gap-2">
                    Create Account
                    <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                  </div>
                )
              </Button>
            </form>
          </motion.div>
        </div>
      </div>

      <div className="hidden lg:flex flex-1 items-center justify-center px-12">
        {/* Desktop Features Grid */}
        <div className="space-y-8 bg-glass rounded-xl p-12 shadow-lg">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-white mb-4">
              Learn Smarter with AgentTube
            </h2>
            <p className="text-white/90 max-w-2xl mx-auto font-medium">
              Transform any study material into AI-powered quizzes, summaries,
              flashcards, and concept cards. Start learning faster today.
            </p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="grid md:grid-cols-3 gap-6 transform-gpu"
              className="grid md:grid-cols-3 gap-6 transform-gpu"
            >
              <div className="bg-white/10 px-6 py-6 rounded-xl shadow-sm relative group hover:-translate-y-5 transition-transform">
                <div className="flex items-center gap-3">
                  <ArrowLeft className="h-6 w-6 text-blue-500" />
                  <span className="ml-2 text-sm font-medium text-blue-600 dark:text-blue-400">
                    Historical Analysis
                </div>
                </div>
              </div>

              <div className="bg-white/10 px-6 py-6 rounded-xl shadow-sm relative group hover:-translate-y-5 transition-transform">
                <div className="flex items-center gap-3">
                  <Target className="h-6 w-6 text-emerald-500" />
                  <span className="ml-2 text-sm font-medium text-emerald-600 dark:text-emerald-400">
                    Practice Quizzes
                  </span>
                </div>
              </div>

              <div className="bg-white/10 px-6 py-6 rounded-xl shadow-sm relative group hover:-translate-y-5 transition-transform">
                <div className="flex items-center gap-3">
                  <BrainCircuit className="h-6 w-6 text-purple-500" />
                  <span className="ml-2 text-sm font-medium text-purple-600 dark:text-purple-400">
                    Concept Cards
                  </span>
                </div>
              </div>

              <div className="bg-white/10 px-6 py-6 rounded-xl shadow-sm relative group hover:-translate-y-5 transition-transform">
                <div className="flex items-center gap-3">
                  <Sparkles className="h-6 w-6 text-yellow-500" />
                  <span className="ml-2 text-sm font-medium text-amber-600 dark:text-amber-400">
                    Fast Learning
                  </span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;