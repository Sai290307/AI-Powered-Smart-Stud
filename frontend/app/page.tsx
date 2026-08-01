"use client";

import { useState, useEffect } from "react";
import { useTheme } from "next-themes";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import {
  GraduationCap,
  Moon,
  Sun,
  Sparkles,
  CheckCheck,
  ChevronRight,
  Play,
  Star,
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
  ShieldCheck,
  Users,
  ChevronDown,
  Quote,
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
      {floatingCards.map((card, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, x: i % 2 === 0 ? -30 : 30, y: 20 }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5 + card.delay, ease: "easeOut" }}
          className={cn(
            "absolute z-20 hidden md:flex items-center gap-3 px-4 py-3 rounded-2xl glass shadow-xl",
            "hover:scale-105 transition-transform duration-300 cursor-default",
            card.position,
          )}
          style={{ minWidth: "190px" }}
        >
          <div className={cn("p-2 rounded-xl", card.bgLight, "dark:bg-neutral-800")}>
            <div className={cn(card.textLight, "dark:text-white")}>{card.icon}</div>
          </div>
          <div>
            <p className="text-xs font-bold text-neutral-800 dark:text-white">{card.title}</p>
            <p className="text-[10px] text-neutral-500 dark:text-neutral-400">{card.subtitle}</p>
          </div>
        </motion.div>
      ))}

      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.8, delay: 0.2 }}
        className="relative z-10 glass rounded-3xl p-1 shadow-2xl shadow-blue-500/10 dark:shadow-cyan-500/5"
      >
        <div className="rounded-2xl overflow-hidden bg-white/60 dark:bg-neutral-900/60">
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

          <div className="p-5 space-y-4">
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

            <motion.div
              initial={{ width: "0%" }}
              animate={{ width: "100%" }}
              transition={{ duration: 2.5, delay: 0.5, ease: "easeInOut" }}
              className="h-1.5 rounded-full bg-gradient-to-r from-blue-500 to-cyan-400"
            />

            <div className="grid grid-cols-2 gap-3">
              {[
                { icon: FileText, label: "Summary", color: "text-blue-500", bg: "bg-blue-50 dark:bg-blue-900/20" },
                { icon: BrainCircuit, label: "Quiz", color: "text-green-500", bg: "bg-green-50 dark:bg-green-900/20" },
                { icon: Target, label: "Concepts", color: "text-purple-500", bg: "bg-purple-50 dark:bg-purple-900/20" },
                { icon: Zap, label: "Flashcards", color: "text-orange-500", bg: "bg-orange-50 dark:bg-orange-900/20" },
              ].map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1 + i * 0.15 }}
                  className={cn("flex items-center gap-2 p-3 rounded-xl border border-border/30", item.bg)}
                >
                  <item.icon className={cn("h-4 w-4", item.color)} />
                  <span className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                    {item.label}
                  </span>
                </motion.div>
              ))}
            </div>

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
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const links = [
    { label: "Features", href: "#features" },
    { label: "How it Works", href: "#how-it-works" },
    { label: "Pricing", href: "#pricing" },
    { label: "FAQ", href: "#faq" },
  ];

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300",
        scrolled
          ? "border-b border-border/40 bg-background/85 backdrop-blur-xl shadow-sm"
          : "bg-transparent",
      )}
    >
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl gradient-brand flex items-center justify-center shadow-lg shadow-blue-500/20">
            <GraduationCap className="h-5 w-5 text-white" />
          </div>
          <span className="text-xl font-extrabold gradient-text">AgentTube</span>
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
              Get Started Free
            </Link>
          </nav>
          <button
            aria-label="Open menu"
            className="lg:hidden flex h-10 w-10 items-center justify-center rounded-xl bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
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
            <Link href="/login" className="text-lg font-medium py-2" onClick={() => setMenuOpen(false)}>
              Login
            </Link>
            <Link
              href="/signup"
              className="rounded-xl gradient-brand text-white text-center font-semibold py-3"
              onClick={() => setMenuOpen(false)}
            >
              Get Started Free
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
      <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center mb-4", color)}>
        {icon}
      </div>
      <h3 className="text-lg font-bold text-foreground mb-2">{title}</h3>
      <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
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
  cta,
}: {
  name: string;
  price: string;
  tagline: string;
  features: string[];
  mostPopular?: boolean;
  cta: string;
}) {
  return (
    <motion.div
      className={cn(
        "relative rounded-2xl border p-8 glass-card transition-all duration-300",
        mostPopular ? "border-primary/50 shadow-xl shadow-primary/10" : "border-border/40",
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
      <Link
        href="/signup"
        className={cn(
          "mt-8 w-full rounded-xl px-4 py-3 font-semibold transition-all flex items-center justify-center gap-2",
          mostPopular
            ? "gradient-brand text-white shadow-lg hover:opacity-90"
            : "border border-border bg-background hover:bg-accent/10",
        )}
      >
        {cta} <ArrowRight className="h-4 w-4" />
      </Link>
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
      <div className="flex items-center gap-1 mb-4">
        {[...Array(5)].map((_, i) => (
          <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
        ))}
      </div>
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

// ── FAQ Item ──
function FaqItem({ question, answer }: { question: string; answer: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="glass-card rounded-2xl overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between gap-4 p-6 text-left"
      >
        <span className="font-semibold text-foreground">{question}</span>
        <ChevronDown
          className={cn(
            "h-5 w-5 shrink-0 text-muted-foreground transition-transform duration-300",
            open && "rotate-180",
          )}
        />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <p className="px-6 pb-6 text-sm text-muted-foreground leading-relaxed">{answer}</p>
          </motion.div>
        )}
      </AnimatePresence>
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
              <span className="text-xl font-extrabold gradient-text">AgentTube</span>
            </Link>
            <p className="text-muted-foreground max-w-md text-sm leading-relaxed">
              Transform your study materials into smart learning resources with AI-powered
              quizzes, summaries, concept cards, and flashcards.
            </p>
          </div>
          <div>
            <h4 className="font-bold text-foreground mb-4">Product</h4>
            <ul className="space-y-3 text-sm text-muted-foreground">
              {["Features", "Solutions", "Pricing", "Demo"].map((item) => (
                <li key={item}>
                  <a href="#" className="hover:text-foreground transition-colors">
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
                  <a href="#" className="hover:text-foreground transition-colors">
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
                  <a href="#" className="hover:text-foreground transition-colors">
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
              <a key={item} href="#" className="hover:text-foreground transition-colors">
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
      "Upload PDFs, DOCX, TXT, or paste video links. Our AI processes every major format.",
    color: "bg-blue-500",
  },
  {
    icon: <FileText className="h-6 w-6 text-white" />,
    title: "AI Summary",
    description:
      "Understand long documents instantly with AI summaries that capture every key point.",
    color: "bg-cyan-500",
  },
  {
    icon: <BrainCircuit className="h-6 w-6 text-white" />,
    title: "Quiz Generator",
    description:
      "Practice with auto-generated multiple-choice quizzes that test real understanding.",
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
      "Track your progress, streaks, and mastery with detailed analytics.",
    color: "bg-rose-500",
  },
];

const steps = [
  {
    title: "Upload",
    desc: "Upload your study material — PDFs, notes, or documents.",
    icon: Upload,
  },
  {
    title: "AI Analysis",
    desc: "Our AI understands key concepts and relationships.",
    icon: BrainCircuit,
  },
  {
    title: "Generate",
    desc: "Get quizzes, summaries, flashcards instantly.",
    icon: Sparkles,
  },
  {
    title: "Learn Faster",
    desc: "Study with tools optimized for retention.",
    icon: Zap,
  },
];

const faqs = [
  {
    question: "What file formats does AgentTube support?",
    answer:
      "AgentTube supports PDF, DOCX, and TXT files up to 10MB. You can also paste YouTube links or type any topic to generate study content.",
  },
  {
    question: "How does the AI generate study content?",
    answer:
      "Once you upload a document, our AI extracts the text, analyzes it, and generates a concise summary, multiple-choice quizzes, and flashcards tailored to the material.",
  },
  {
    question: "Is AgentTube free to use?",
    answer:
      "Yes! The Starter plan is free forever and includes 5 documents per month, basic summaries, and 10 quizzes. Upgrade to Pro for unlimited everything.",
  },
  {
    question: "Are my documents private and secure?",
    answer:
      "Absolutely. Your files are stored securely in our database, encrypted in transit, and only you can access your content.",
  },
];

const plans = [
  {
    name: "Starter",
    price: "Free",
    tagline: "Perfect for getting started",
    features: [
      "5 documents/month",
      "Basic AI summaries",
      "10 quizzes",
      "100 MB storage",
    ],
    cta: "Start for Free",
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
    cta: "Upgrade to Pro",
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
    ],
    cta: "Contact Sales",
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
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20 bg-aurora">
        <div className="absolute inset-0 bg-grid-pattern opacity-[0.03] dark:opacity-[0.06]" />
        <div className="absolute top-1/4 -left-32 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl" />

        <div className="container mx-auto max-w-7xl px-4 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
              <div className="inline-flex items-center gap-2 rounded-full bg-blue-100 dark:bg-blue-900/30 px-4 py-1.5 text-sm font-medium text-blue-700 dark:text-blue-300 mb-6">
                <Sparkles className="h-4 w-4" />
                <span>AI-Powered Learning Platform</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-foreground leading-tight text-balance">
                Turn Your Study Materials Into{" "}
                <span className="gradient-text">Smart Learning Resources</span>
              </h1>

              <p className="mt-6 text-lg text-muted-foreground max-w-xl leading-relaxed text-pretty">
                Upload your notes, PDFs, or documents and instantly generate AI-powered
                quizzes, summaries, concept cards, and flashcards that help you learn faster.
              </p>

              <div className="mt-10 flex flex-col sm:flex-row gap-4">
                <Link
                  href="/signup"
                  className="group inline-flex items-center justify-center rounded-xl gradient-brand px-8 py-4 text-sm font-semibold text-white shadow-lg shadow-blue-500/30 hover:opacity-90 transition-all"
                >
                  Start Learning Free
                  <ChevronRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
                <a
                  href="#how-it-works"
                  className="inline-flex items-center justify-center rounded-xl border border-border/50 px-8 py-4 text-sm font-semibold text-foreground hover:bg-accent/10 transition-all"
                >
                  <Play className="mr-2 h-4 w-4" />
                  See How It Works
                </a>
              </div>

              {/* Social Proof */}
              <div className="mt-10 flex items-center gap-4">
                <div className="flex -space-x-2">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="h-9 w-9 rounded-full gradient-brand border-2 border-background" />
                  ))}
                </div>
                <div>
                  <div className="flex items-center gap-1">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    ))}
                    <span className="ml-2 text-sm font-semibold text-foreground">4.9/5</span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Trusted by 10,000+ students, professionals & educators
                  </p>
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

      {/* ═══ TRUST BAR ═══ */}
      <section className="border-y border-border/30 bg-muted/20 py-8">
        <div className="container mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { icon: BrainCircuit, stat: "100K+", label: "Cards Generated" },
            { icon: FileText, stat: "50K+", label: "Docs Analyzed" },
            { icon: Users, stat: "10K+", label: "Active Learners" },
            { icon: ShieldCheck, stat: "99.9%", label: "Uptime" },
          ].map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.05 }}
              className="flex items-center justify-center gap-3"
            >
              <div className="p-2.5 rounded-xl bg-primary/10 text-primary">
                <item.icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xl font-extrabold text-foreground">{item.stat}</p>
                <p className="text-xs text-muted-foreground">{item.label}</p>
              </div>
            </motion.div>
          ))}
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
            <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary mb-4">
              <Sparkles className="h-4 w-4" />
              Features
            </span>
            <h2 className="text-3xl sm:text-5xl font-bold text-foreground mb-6 text-balance">
              Everything You Need to{" "}
              <span className="gradient-text">Learn Smarter</span>
            </h2>
            <p className="text-lg text-muted-foreground text-pretty">
              Our AI-powered platform transforms any content into personalized learning
              experiences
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
            <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary mb-4">
              <Layers className="h-4 w-4" />
              How It Works
            </span>
            <h2 className="text-3xl sm:text-5xl font-bold text-foreground mb-6 text-balance">
              From Document to Study Guide in{" "}
              <span className="gradient-text">Four Simple Steps</span>
            </h2>
            <p className="text-lg text-muted-foreground">
              No setup. No learning curve. Just upload and start studying.
            </p>
          </div>

          <div className="grid md:grid-cols-4 gap-8">
            {steps.map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="relative text-center"
              >
                <div className="relative inline-flex">
                  <div className="w-16 h-16 rounded-2xl gradient-brand flex items-center justify-center mx-auto mb-6 shadow-lg shadow-blue-500/20">
                    <item.icon className="h-7 w-7 text-white" />
                  </div>
                  <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-background border border-border text-xs font-bold flex items-center justify-center text-muted-foreground">
                    {i + 1}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-foreground mb-3">{item.title}</h3>
                <p className="text-muted-foreground text-sm max-w-xs mx-auto">{item.desc}</p>
                {i < steps.length - 1 && (
                  <ArrowRight className="hidden md:block absolute top-1/2 -right-6 h-6 w-6 text-primary/30 -translate-y-1/2" />
                )}
              </motion.div>
            ))}
          </div>

          <div className="flex items-center justify-center gap-4 mt-10 md:hidden">
            {steps.map((_, i) => (
              <ArrowDown key={i} className="h-5 w-5 text-primary/40" />
            ))}
          </div>

          <div className="text-center mt-16">
            <Link
              href="/signup"
              className="inline-flex items-center gap-2 rounded-xl gradient-brand px-8 py-4 text-sm font-semibold text-white shadow-lg shadow-blue-500/30 hover:opacity-90 transition-all"
            >
              Try It Free Now <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ═══ TESTIMONIALS ═══ */}
      <section className="relative py-24" id="testimonials">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary mb-4">
              <Star className="h-4 w-4" />
              Testimonials
            </span>
            <h2 className="text-3xl sm:text-5xl font-bold text-foreground mb-6 text-balance">
              Loved By <span className="gradient-text">Learners Worldwide</span>
            </h2>
            <p className="text-lg text-muted-foreground">
              Join thousands of students, professionals, and educators who transformed their learning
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
            <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary mb-4">
              <Timer className="h-4 w-4" />
              Pricing
            </span>
            <h2 className="text-3xl sm:text-5xl font-bold text-foreground mb-6 text-balance">
              Simple, Transparent <span className="gradient-text">Pricing</span>
            </h2>
            <p className="text-lg text-muted-foreground">
              Start free. Upgrade when you need more power. No hidden fees.
            </p>
          </motion.div>
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {plans.map((plan, i) => (
              <PricingCard key={i} {...plan} />
            ))}
          </div>
        </div>
      </section>

      {/* ═══ FAQ ═══ */}
      <section className="relative py-24" id="faq">
        <div className="container mx-auto px-4 max-w-3xl">
          <div className="text-center mb-12">
            <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary mb-4">
              FAQ
            </span>
            <h2 className="text-3xl sm:text-5xl font-bold text-foreground mb-4 text-balance">
              Frequently Asked <span className="gradient-text">Questions</span>
            </h2>
          </div>
          <div className="space-y-4">
            {faqs.map((faq, i) => (
              <FaqItem key={i} {...faq} />
            ))}
          </div>
        </div>
      </section>

      {/* ═══ CTA ═══ */}
      <section className="relative py-24">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-cyan-500" />
        <div className="absolute inset-0 bg-aurora opacity-40" />
        <div className="container mx-auto px-4 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-3xl sm:text-5xl font-bold text-white mb-6 text-balance">
              Ready to Transform Your Learning?
            </h2>
            <p className="text-lg text-blue-100 max-w-2xl mx-auto mb-10 text-pretty">
              Join thousands of learners who are already mastering content faster with AgentTube.
              It&apos;s free to start.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/signup"
                className="rounded-xl bg-white px-8 py-4 text-sm font-semibold text-blue-600 hover:bg-neutral-100 transition-all shadow-lg"
              >
                Get Started Free
              </Link>
              <Link
                href="/login"
                className="rounded-xl border border-white/30 px-8 py-4 text-sm font-semibold text-white hover:bg-white/10 transition-all"
              >
                Sign In
              </Link>
            </div>
            <p className="mt-6 text-sm text-blue-100/80 flex items-center justify-center gap-2">
              <ShieldCheck className="h-4 w-4" /> No credit card required &middot; Cancel anytime
            </p>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
