"use client";

import { useState } from "react";
import { useTheme } from "next-themes";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import {
  GraduationCap,
  Moon,
  Sun,
  Sparkles,
  BookOpen,
  Lightbulb,
  CheckCheck,
  ChevronRight,
  Play,
  Star,
  Quote,
  Menu,
  X,
  FileText,
  BrainCircuit,
  Target,
  Zap,
  Upload,
  ArrowRight,
  ArrowDown,
  BarChart3,
  Layers,
  Timer,
} from "lucide-react";
import Link from "next/link";

// ── Theme Toggle ──
function ThemeToggle() {
  const { theme, setTheme, systemTheme } = useTheme();
  const currentTheme = theme === "system" ? systemTheme : theme;

  return (
    <button
      aria-label="Toggle dark mode"
      className="flex h-10 w-10 items-center justify-center rounded-xl bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 transition-all duration-300"
      onClick={() => setTheme(currentTheme === "dark" ? "light" : "dark")}
    >
      <AnimatePresence mode="wait">
        {currentTheme === "dark" ? (
          <motion.div
            key="sun"
            initial={{ rotate: -90, opacity: 0 }}
            animate={{ rotate: 0, opacity: 1 }}
            exit={{ rotate: 90, opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Sun className="h-5 w-5 text-yellow-400" />
          </motion.div>
        ) : (
          <motion.div
            key="moon"
            initial={{ rotate: 90, opacity: 0 }}
            animate={{ rotate: 0, opacity: 1 }}
            exit={{ rotate: -90, opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Moon className="h-5 w-5 text-neutral-600" />
          </motion.div>
        )}
      </AnimatePresence>
    </button>
  );
}

// ── Floating AI Feature Cards Data ──
const floatingCards = [
  {
    icon: <FileText className="h-5 w-5" />,
    title: "Generate Summary",
    subtitle: "Summarize this chapter",
    color: "from-blue-500 to-blue-600",
    bgLight: "bg-blue-50",
    textLight: "text-blue-600",
    position: "top-0 -left-16",
    delay: 0,
  },
  {
    icon: <BrainCircuit className="h-5 w-5" />,
    title: "Create Quiz",
    subtitle: "Generate 20 practice questions",
    color: "from-green-500 to-emerald-500",
    bgLight: "bg-green-50",
    textLight: "text-green-600",
    position: "top-16 -right-16",
    delay: 0.15,
  },
  {
    icon: <Target className="h-5 w-5" />,
    title: "Concept Cards",
    subtitle: "Learn key concepts instantly",
    color: "from-purple-500 to-violet-500",
    bgLight: "bg-purple-50",
    textLight: "text-purple-600",
    position: "bottom-28 -left-16",
    delay: 0.3,
  },
  {
    icon: <Zap className="h-5 w-5" />,
    title: "Flashcards",
    subtitle: "Memorize faster",
    color: "from-orange-500 to-amber-500",
    bgLight: "bg-orange-50",
    textLight: "text-orange-600",
    position: "bottom-16 -right-16",
    delay: 0.45,
  },
];

// ── Dashboard Preview ──
function DashboardPreview() {
  return (
    <div className="relative w-full max-w-md mx-auto py-16">
      {/* Floating Cards */}
      {floatingCards.map((card, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, x: i % 2 === 0 ? -30 : 30, y: 20 }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          transition={{
            duration: 0.6,
            delay: 0.5 + card.delay,
            ease: "easeOut",
          }}
          className={cn(
            "absolute z-20 hidden md:flex items-center gap-3 px-4 py-3 rounded-2xl glass shadow-xl",
            "hover:scale-105 transition-transform duration-300 cursor-default",
            card.position,
          )}
          style={{ minWidth: "190px" }}
        >
          <div
            className={cn(
              "p-2 rounded-xl",
              card.bgLight,
              "dark:bg-neutral-800",
            )}
          >
            <div className={cn(card.textLight, "dark:text-white")}>
              {card.icon}
            </div>
          </div>
          <div>
            <p className="text-xs font-bold text-neutral-800 dark:text-white">
              {card.title}
            </p>
            <p className="text-[10px] text-neutral-500 dark:text-neutral-400">
              {card.subtitle}
            </p>
          </div>
        </motion.div>
      ))}

      {/* Main Dashboard Panel */}
      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.8, delay: 0.2 }}
        className="relative z-10 glass rounded-3xl p-1 shadow-2xl shadow-blue-500/10 dark:shadow-cyan-500/5"
      >
        <div className="rounded-2xl overflow-hidden bg-white/60 dark:bg-neutral-900/60">
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-border/30">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg gradient-brand flex items-center justify-center">
                <GraduationCap className="h-4 w-4 text-white" />
              </div>
              <span className="text-sm font-bold">AgentTube</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-[10px] font-medium text-green-600 dark:text-green-400">
                AI Active
              </span>
            </div>
          </div>

          {/* Content */}
          <div className="p-5 space-y-4">
            {/* Upload Row */}
            <div className="flex items-center gap-3 p-3 rounded-xl bg-blue-50/50 dark:bg-blue-900/20 border border-blue-200/50 dark:border-blue-800/30">
              <div className="p-2 rounded-lg gradient-brand">
                <Upload className="h-4 w-4 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="h-2 w-32 rounded-full bg-blue-200 dark:bg-blue-800 animate-pulse" />
              </div>
              <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400">
                chapter_12.pdf
              </span>
            </div>

            {/* Progress Bar */}
            <motion.div
              initial={{ width: "0%" }}
              animate={{ width: "100%" }}
              transition={{ duration: 2.5, delay: 0.5, ease: "easeInOut" }}
              className="h-1.5 rounded-full bg-gradient-to-r from-blue-500 to-cyan-400"
            />

            {/* Results Grid */}
            <div className="grid grid-cols-2 gap-3">
              {[
                {
                  icon: FileText,
                  label: "Summary",
                  color: "text-blue-500",
                  bg: "bg-blue-50 dark:bg-blue-900/20",
                },
                {
                  icon: BrainCircuit,
                  label: "Quiz",
                  color: "text-green-500",
                  bg: "bg-green-50 dark:bg-green-900/20",
                },
                {
                  icon: Target,
                  label: "Concepts",
                  color: "text-purple-500",
                  bg: "bg-purple-50 dark:bg-purple-900/20",
                },
                {
                  icon: Zap,
                  label: "Flashcards",
                  color: "text-orange-500",
                  bg: "bg-orange-50 dark:bg-orange-900/20",
                },
              ].map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1 + i * 0.15 }}
                  className={cn(
                    "flex items-center gap-2 p-3 rounded-xl border border-border/30",
                    item.bg,
                  )}
                >
                  <item.icon className={cn("h-4 w-4", item.color)} />
                  <span className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                    {item.label}
                  </span>
                </motion.div>
              ))}
            </div>

            {/* Arrow connections between panels */}
            <div className="flex items-center justify-center gap-2 pt-1">
              <div className="flex items-center gap-1 text-[10px] text-neutral-400 dark:text-neutral-500 font-medium">
                <span>PDF Uploaded</span>
                <ArrowRight className="h-3 w-3" />
                <span>AI Processing</span>
                <ArrowRight className="h-3 w-3" />
                <span>4 Resources</span>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

// ── Navbar ──
function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const links = [
    { label: "Features", href: "#features" },
    { label: "How it Works", href: "#how-it-works" },
    { label: "Pricing", href: "#pricing" },
    { label: "FAQ", href: "#faq" },
  ];

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-border/30 bg-background/80 backdrop-blur-xl">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl gradient-brand flex items-center justify-center shadow-lg shadow-blue-500/20">
            <GraduationCap className="h-5 w-5 text-white" />
          </div>
          <span className="text-xl font-extrabold gradient-text">
            AgentTube
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-8">
          {links.map((l) => (
            <a
              key={l.label}
              href={l.href}
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <ThemeToggle />
          <nav className="hidden lg:flex items-center gap-3">
            <Link
              href="/login"
              className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors rounded-xl hover:bg-accent/10"
            >
              Login
            </Link>
            <Link
              href="/signup"
              className="px-5 py-2.5 text-sm font-semibold text-white rounded-xl gradient-brand hover:opacity-90 transition-all shadow-lg shadow-blue-500/25"
            >
              Get Started
            </Link>
          </nav>
          <button
            aria-label="Open menu"
            className="lg:hidden flex h-10 w-10 items-center justify-center rounded-xl bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {menuOpen && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="border-b border-border/30 bg-background/95 backdrop-blur-xl lg:hidden"
        >
          <div className="container mx-auto py-6 px-4 flex flex-col gap-4">
            {links.map((l) => (
              <a
                key={l.label}
                href={l.href}
                className="text-lg font-medium py-2"
                onClick={() => setMenuOpen(false)}
              >
                {l.label}
              </a>
            ))}
            <hr className="border-border/50" />
            <Link
              href="/login"
              className="text-lg font-medium py-2"
              onClick={() => setMenuOpen(false)}
            >
              Login
            </Link>
            <Link
              href="/signup"
              className="rounded-xl gradient-brand text-white text-center font-semibold py-3"
              onClick={() => setMenuOpen(false)}
            >
              Get Started
            </Link>
          </div>
        </motion.div>
      )}
    </header>
  );
}

// ── Feature Card ──
function FeatureCard({
  icon,
  title,
  description,
  color,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  color: string;
}) {
  return (
    <motion.div
      className="glass-card rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
    >
      <div
        className={cn(
          "w-12 h-12 rounded-xl flex items-center justify-center mb-4",
          color,
        )}
      >
        {icon}
      </div>
      <h3 className="text-lg font-bold text-foreground mb-2">{title}</h3>
      <p className="text-sm text-muted-foreground leading-relaxed">
        {description}
      </p>
    </motion.div>
  );
}

// ── Pricing Card ──
function PricingCard({
  name,
  price,
  tagline,
  features,
  mostPopular,
}: {
  name: string;
  price: string;
  tagline: string;
  features: string[];
  mostPopular?: boolean;
}) {
  return (
    <motion.div
      className={cn(
        "relative rounded-2xl border p-8 glass-card transition-all duration-300",
        mostPopular
          ? "border-primary/50 shadow-xl shadow-primary/10"
          : "border-border/40",
      )}
      whileHover={{ y: -4 }}
    >
      {mostPopular && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2">
          <span className="rounded-full gradient-brand px-4 py-1 text-xs font-semibold text-white shadow-lg">
            Most Popular
          </span>
        </div>
      )}
      <h3 className="text-xl font-bold text-foreground">{name}</h3>
      <p className="mt-1 text-sm text-muted-foreground">{tagline}</p>
      <p className="mt-5 text-4xl font-bold text-foreground">{price}</p>
      <ul className="mt-6 space-y-3 text-sm text-muted-foreground">
        {features.map((f) => (
          <li key={f} className="flex items-center gap-2">
            <CheckCheck className="h-4 w-4 text-green-500 shrink-0" />
            {f}
          </li>
        ))}
      </ul>
      <button
        className={cn(
          "mt-8 w-full rounded-xl px-4 py-3 font-semibold transition-all",
          mostPopular
            ? "gradient-brand text-white shadow-lg hover:opacity-90"
            : "border border-border bg-background hover:bg-accent/10",
        )}
      >
        Get Started
      </button>
    </motion.div>
  );
}

// ── Testimonial Card ──
function TestimonialCard({
  name,
  role,
  content,
  avatar,
}: {
  name: string;
  role: string;
  content: string;
  avatar: string;
}) {
  return (
    <div className="glass-card rounded-2xl p-6">
      <Quote className="h-6 w-6 text-primary/50 mb-4" />
      <p className="text-foreground/80 mb-6 leading-relaxed">{content}</p>
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-full gradient-brand flex items-center justify-center text-white font-bold text-sm">
          {avatar}
        </div>
        <div>
          <p className="font-semibold text-foreground">{name}</p>
          <p className="text-sm text-muted-foreground">{role}</p>
        </div>
      </div>
    </div>
  );
}

// ── Footer ──
function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-border/30 bg-background py-16">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12">
          <div className="lg:col-span-2">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 rounded-xl gradient-brand flex items-center justify-center shadow-lg shadow-blue-500/20">
                <GraduationCap className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-extrabold gradient-text">
                AgentTube
              </span>
            </Link>
            <p className="text-muted-foreground max-w-md text-sm leading-relaxed">
              Transform your study materials into smart learning resources with
              AI-powered quizzes, summaries, concept cards, and flashcards.
            </p>
          </div>
          <div>
            <h4 className="font-bold text-foreground mb-4">Product</h4>
            <ul className="space-y-3 text-sm text-muted-foreground">
              {["Features", "Solutions", "Pricing", "Demo"].map((item) => (
                <li key={item}>
                  <a
                    href="#"
                    className="hover:text-foreground transition-colors"
                  >
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-foreground mb-4">Resources</h4>
            <ul className="space-y-3 text-sm text-muted-foreground">
              {["Blog", "Tutorials", "Support", "Docs"].map((item) => (
                <li key={item}>
                  <a
                    href="#"
                    className="hover:text-foreground transition-colors"
                  >
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-foreground mb-4">Company</h4>
            <ul className="space-y-3 text-sm text-muted-foreground">
              {["About", "Careers", "Contact", "Partners"].map((item) => (
                <li key={item}>
                  <a
                    href="#"
                    className="hover:text-foreground transition-colors"
                  >
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <hr className="my-12 border-border/30" />
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <p className="text-sm text-muted-foreground">
            &copy; {year} AgentTube. All rights reserved.
          </p>
          <div className="flex gap-6 text-sm text-muted-foreground">
            {["Privacy Policy", "Terms of Service", "Cookies"].map((item) => (
              <a
                key={item}
                href="#"
                className="hover:text-foreground transition-colors"
              >
                {item}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

// ══════════════════════════════════════════════
// MAIN HOMEPAGE
// ══════════════════════════════════════════════

const features = [
  {
    icon: <Upload className="h-6 w-6 text-white" />,
    title: "Upload Documents",
    description:
      "Upload PDFs, PPTs, DOCX, Images, and Notes. Our AI supports all major formats.",
    color: "bg-blue-500",
  },
  {
    icon: <FileText className="h-6 w-6 text-white" />,
    title: "AI Summary",
    description:
      "Understand long documents instantly with AI-powered summaries that capture key points.",
    color: "bg-cyan-500",
  },
  {
    icon: <BrainCircuit className="h-6 w-6 text-white" />,
    title: "Quiz Generator",
    description:
      "Practice with automatically generated quizzes that test your understanding.",
    color: "bg-emerald-500",
  },
  {
    icon: <Target className="h-6 w-6 text-white" />,
    title: "Concept Cards",
    description:
      "Master difficult concepts visually with AI-generated concept cards.",
    color: "bg-purple-500",
  },
  {
    icon: <Zap className="h-6 w-6 text-white" />,
    title: "Flashcards",
    description:
      "Revise smarter using AI flashcards optimized for memory retention.",
    color: "bg-orange-500",
  },
  {
    icon: <BarChart3 className="h-6 w-6 text-white" />,
    title: "Learning Insights",
    description:
      "Track your understanding and progress with detailed analytics and insights.",
    color: "bg-rose-500",
  },
];

const plans = [
  {
    name: "Starter",
    price: "Free",
    tagline: "Perfect for getting started",
    features: [
      "5 documents/month",
      "Basic summaries",
      "10 quizzes",
      "100 MB storage",
    ],
  },
  {
    name: "Pro",
    price: "$15/mo",
    tagline: "For serious learners",
    features: [
      "Unlimited documents",
      "Advanced AI summaries",
      "Unlimited quizzes & cards",
      "5 GB storage",
      "Priority processing",
      "Export capabilities",
    ],
    mostPopular: true,
  },
  {
    name: "Team",
    price: "$39/mo",
    tagline: "For schools & organizations",
    features: [
      "Everything in Pro",
      "Shared workspace",
      "Admin controls",
      "Team analytics",
      "10 GB per user",
      "Priority support",
    ],
  },
];

const testimonials = [
  {
    name: "Alex Johnson",
    role: "Medical Student",
    content:
      "AgentTube helped me condense 200-page textbooks into digestible flashcards. My exam scores improved by 25%!",
    avatar: "AJ",
  },
  {
    name: "Sarah Chen",
    role: "University Professor",
    content:
      "I recommend AgentTube to all my students. It transforms passive reading into active learning.",
    avatar: "SC",
  },
  {
    name: "Michael Rodriguez",
    role: "Software Engineer",
    content:
      "Learning new frameworks used to take weeks. With AgentTube, I can master concepts in days.",
    avatar: "MR",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* ═══ HERO SECTION ═══ */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20">
        {/* Background Effects */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(59,130,246,0.08)_0%,transparent_70%)] dark:bg-[radial-gradient(ellipse_at_center,rgba(59,130,246,0.12)_0%,transparent_70%)]" />
        <div className="absolute top-1/4 -left-32 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl" />

        <div className="container mx-auto max-w-7xl px-4 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left Column */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
            >
              <div className="inline-flex items-center gap-2 rounded-full bg-blue-100 dark:bg-blue-900/30 px-4 py-1.5 text-sm font-medium text-blue-700 dark:text-blue-300 mb-6">
                <Sparkles className="h-4 w-4" />
                <span>AI-Powered Learning Platform</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-foreground leading-tight">
                Turn Your Study Materials Into{" "}
                <span className="gradient-text">Smart Learning Resources</span>
              </h1>

              <p className="mt-6 text-lg text-muted-foreground max-w-xl leading-relaxed">
                Upload your notes, PDFs, presentations, or documents and
                instantly generate AI-powered quizzes, summaries, concept cards,
                and flashcards that help you learn faster.
              </p>

              <div className="mt-10 flex flex-col sm:flex-row gap-4">
                <Link
                  href="/signup"
                  className="group inline-flex items-center justify-center rounded-xl gradient-brand px-8 py-4 text-sm font-semibold text-white shadow-lg shadow-blue-500/30 hover:opacity-90 transition-all"
                >
                  Start Learning
                  <ChevronRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
                <a
                  href="#demo"
                  className="inline-flex items-center justify-center rounded-xl border border-border/50 px-8 py-4 text-sm font-semibold text-foreground hover:bg-accent/10 transition-all"
                >
                  <Play className="mr-2 h-4 w-4" />
                  Watch Demo
                </a>
              </div>

              {/* Social Proof */}
              <div className="mt-10 flex items-center gap-4">
                <div className="flex -space-x-2">
                  {[...Array(5)].map((_, i) => (
                    <div
                      key={i}
                      className="h-9 w-9 rounded-full gradient-brand border-2 border-background"
                    />
                  ))}
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    Trusted by thousands of learners worldwide
                  </p>
                  <div className="flex items-center gap-1 mt-1">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className="h-4 w-4 fill-yellow-400 text-yellow-400"
                      />
                    ))}
                    <span className="ml-2 text-sm text-muted-foreground">
                      Helping students learn smarter with AI
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Right Column - Dashboard Preview */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="hidden lg:block"
            >
              <DashboardPreview />
            </motion.div>
          </div>
        </div>
      </section>

      {/* ═══ FEATURES ═══ */}
      <section className="relative py-24" id="features">
        <div className="container mx-auto px-4">
          <motion.div
            className="text-center max-w-3xl mx-auto mb-16"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-3xl sm:text-5xl font-bold text-foreground mb-6">
              Everything You Need to{" "}
              <span className="gradient-text">Learn Smarter</span>
            </h2>
            <p className="text-lg text-muted-foreground">
              Our AI-powered platform transforms any content into personalized
              learning experiences
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, index) => (
              <FeatureCard key={index} {...f} />
            ))}
          </div>
        </div>
      </section>

      {/* ═══ HOW IT WORKS ═══ */}
      <section className="relative py-24 bg-muted/30" id="how-it-works">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl sm:text-5xl font-bold text-foreground mb-6">
              How <span className="gradient-text">AgentTube</span> Works
            </h2>
            <p className="text-lg text-muted-foreground">
              Four simple steps to transform your learning
            </p>
          </div>

          <div className="grid md:grid-cols-4 gap-8">
            {[
              {
                step: "01",
                title: "Upload",
                desc: "Upload your study material — PDFs, notes, presentations, or documents.",
              },
              {
                step: "02",
                title: "AI Analysis",
                desc: "Our AI analyzes the content, understanding key concepts and relationships.",
              },
              {
                step: "03",
                title: "Generate",
                desc: "Generate quizzes, summaries, flashcards, and concept cards instantly.",
              },
              {
                step: "04",
                title: "Learn Faster",
                desc: "Learn faster with interactive study tools optimized for retention.",
              },
            ].map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="text-center"
              >
                <div className="w-16 h-16 rounded-2xl gradient-brand flex items-center justify-center mx-auto mb-6 shadow-lg shadow-blue-500/20">
                  <span className="text-2xl font-bold text-white">
                    {item.step}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-foreground mb-3">
                  {item.title}
                </h3>
                <p className="text-muted-foreground text-sm max-w-xs mx-auto">
                  {item.desc}
                </p>
                {i < 3 && (
                  <div className="hidden md:block absolute top-1/2 left-[calc(25%*(i+1))] -translate-x-1/2">
                    <ArrowRight className="h-6 w-6 text-primary/30" />
                  </div>
                )}
              </motion.div>
            ))}
          </div>

          {/* Mobile Flow Arrows */}
          <div className="flex items-center justify-center gap-4 mt-8 md:hidden">
            {[1, 2, 3].map((i) => (
              <ArrowDown key={i} className="h-5 w-5 text-primary/40" />
            ))}
          </div>
        </div>
      </section>

      {/* ═══ TESTIMONIALS ═══ */}
      <section className="relative py-24" id="testimonials">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl sm:text-5xl font-bold text-foreground mb-6">
              Loved By <span className="gradient-text">Learners Worldwide</span>
            </h2>
            <p className="text-lg text-muted-foreground">
              Join thousands of students, professionals, and educators who
              transformed their learning
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((t, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
              >
                <TestimonialCard {...t} />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ PRICING ═══ */}
      <section className="relative py-24 bg-muted/30" id="pricing">
        <div className="container mx-auto px-4">
          <motion.div
            className="text-center max-w-3xl mx-auto mb-16"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-3xl sm:text-5xl font-bold text-foreground mb-6">
              Simple, Transparent <span className="gradient-text">Pricing</span>
            </h2>
            <p className="text-lg text-muted-foreground">
              Start free. Upgrade when you need more power.
            </p>
          </motion.div>
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {plans.map((plan, i) => (
              <PricingCard key={i} {...plan} />
            ))}
          </div>
          <div className="mt-12 text-center">
            <p className="text-muted-foreground mb-4">
              Need something custom for your organization?
            </p>
            <a
              href="/contact"
              className="inline-flex items-center gap-2 text-primary hover:text-primary/80 font-medium transition-colors"
            >
              Contact our sales team <ChevronRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </section>

      {/* ═══ CTA ═══ */}
      <section className="relative py-24">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-cyan-500" />
        <div className="container mx-auto px-4 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-3xl sm:text-5xl font-bold text-white mb-6">
              Ready to Transform Your Learning?
            </h2>
            <p className="text-lg text-blue-100 max-w-2xl mx-auto mb-10">
              Join thousands of learners who are already mastering content
              faster with AgentTube
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/signup"
                className="rounded-xl bg-white px-8 py-4 text-sm font-semibold text-blue-600 hover:bg-neutral-100 transition-all shadow-lg"
              >
                Get Started Free
              </Link>
              <a
                href="#demo"
                className="rounded-xl border border-white/30 px-8 py-4 text-sm font-semibold text-white hover:bg-white/10 transition-all"
              >
                Schedule a Demo
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
