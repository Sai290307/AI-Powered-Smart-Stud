/* StudyAI landing page
 * Layout: A (classic hero + sections). One offer, one action: start free.
 * Visual: flat Linear palette, no background gradients, brand fonts, custom-bezier motion.
 */
"use client";

import {
  useRef,
  useState,
  useSyncExternalStore,
  type RefObject,
} from "react";
import { useTheme } from "next-themes";
import {
  motion,
  AnimatePresence,
  useInView,
  useMotionValue,
  useSpring,
} from "framer-motion";
import { Button } from "@/components/ui/button";
import { HeroScrollScene, ConstellationScene } from "@/components/three/scroll-scenes";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  BrainCircuit,
  CheckCircle2,
  ChevronDown,
  Clock3,
  ClipboardList,
  FileText,
  GraduationCap,
  LayoutGrid,
  MessageSquare,
  Moon,
  Sparkles,
  Star,
  Sun,
  X,
} from "lucide-react";

const EASE = [0.32, 0.72, 0, 1] as const;

const NAV = [
  { label: "Product", href: "#features" },
  { label: "How it works", href: "#how-it-works" },
  { label: "Pricing", href: "#pricing" },
  { label: "FAQ", href: "#faq" },
];

/* ── Hero copy ── */
const HERO = {
  headline: ["Less reading.", "More remembering."],
  subhead:
    "Drop in your PDF, notes, or textbook. StudyAI turns it into summaries, flashcards, and quizzes that an AI tutor explains, grounded in your own material.",
  p: "Start studying free",
  p2: "See how it works",
  px: "Free to start.",
};

export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const heroRef = useRef<HTMLElement>(null);
  const taglineRef = useRef<HTMLElement>(null);

  return (
    <div className="min-h-screen overflow-x-clip bg-background text-foreground">
      <MarqueeNav open={mobileMenuOpen} setOpen={setMobileMenuOpen} />

      <main id="main">
        {/* ── Hero ── */}
        <section ref={heroRef} id="top" className="relative overflow-hidden">
          <HeroScrollScene targetRef={heroRef} />
          <div className="mx-auto max-w-6xl px-5 pb-20 pt-24 sm:pt-28">
            <div className="mx-auto max-w-[680px] text-center">
              <Reveal delay={0}>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-sm font-medium text-muted-foreground">
                  <Sparkles className="h-3.5 w-3.5 text-primary" />
                  AI study workspace
                </span>
              </Reveal>

              <Reveal delay={0.05}>
                <h1 className="mt-6 text-balance text-4xl font-bold leading-[1.05] tracking-tight text-foreground sm:text-6xl">
                  {HERO.headline[0]}
                  <br />
                  <span className="text-muted-foreground">{HERO.headline[1]}</span>
                </h1>
              </Reveal>

              <Reveal delay={0.1}>
                <p className="mx-auto mt-5 max-w-[620px] text-pretty text-base text-muted-foreground sm:text-lg">
                  {HERO.subhead}
                </p>
              </Reveal>

              <Reveal delay={0.15}>
                <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                  <Link href="/signup" className="w-full sm:w-auto">
                    <Button size="lg" className="w-full gap-2 px-7 sm:w-auto">
                      {HERO.p} <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                  <Link href="#features" className="w-full sm:w-auto">
                    <Button asChild={false} variant="outline" size="lg" className="w-full px-7 sm:w-auto">
                      {HERO.p2}
                    </Button>
                  </Link>
                </div>
              </Reveal>

              <Reveal delay={0.2}>
                <p className="mt-4 flex items-center justify-center gap-1.5 text-sm text-muted-foreground">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  {HERO.px} No credit card required.
                </p>
              </Reveal>
            </div>

            {/* ── Product preview ── */}
            <Reveal delay={0.25} y={40}>
              <div className="mx-auto mt-16 max-w-5xl">
                <ProductPreview />
              </div>
            </Reveal>
          </div>
        </section>

        {/* ── Social proof ── */}
        <section className="border-y border-border bg-background" aria-label="Social proof">
          <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 sm:grid-cols-3 sm:items-center">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-0.5">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                ))}
              </div>
              <span className="text-sm font-semibold text-foreground">4.9 out of 5</span>
            </div>
            <p className="text-sm text-muted-foreground sm:text-center">
              Trusted by students who study from their own documents
            </p>
            <p className="flex items-center gap-2 text-sm text-muted-foreground sm:justify-end">
              <Clock3 className="h-4 w-4 text-primary" /> 90% finish a review in under an hour
            </p>
          </div>
        </section>

        {/* ── Benefits ── */}
        <section id="features" className="py-20 sm:py-28">
          <div className="mx-auto max-w-6xl px-5">
            <Reveal>
              <div className="mx-auto mb-14 max-w-2xl text-center">
                <SectionLabel>Benefits</SectionLabel>
                <SectionTitle>Turn reading into the whole study loop</SectionTitle>
                <p className="mt-4 text-pretty text-base text-muted-foreground">
                  Upload once. Get the tools to review, recall, and test what you
                  learned, all built from the exact material you feed it.
                </p>
              </div>
            </Reveal>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              <FeatureCard
                icon={FileText}
                title="Cut review time"
                description="A 60 page chapter becomes a scannable, structured summary with the key terms called out."
                preview={<SummaryPreview />}
              />
              <FeatureCard
                icon={BookOpen}
                title="Retain what you read"
                description="Flashcards generated from your notes, tuned with spaced repetition for memory."
                preview={<FlashcardPreview />}
              />
              <FeatureCard
                icon={ClipboardList}
                title="Test, then learn"
                description="Quizzes that measure real understanding and explain the why, not just right or wrong."
                preview={<QuizPreview />}
              />
              <FeatureCard
                icon={MessageSquare}
                title="Ask your own material"
                description="A tutor that only answers from your sources, so every answer is grounded in your document."
                preview={<TutorPreview />}
                wide
              />
            </div>
          </div>
        </section>

        {/* ── Tagline reveal ── */}
        <TaglineSection targetRef={taglineRef} />

        {/* ── How it works ── */}
        <section id="how-it-works" className="border-y border-border bg-background py-20 sm:py-28">
          <div className="mx-auto max-w-5xl px-5">
            <Reveal>
              <div className="mx-auto mb-14 max-w-2xl text-center">
                <SectionLabel>How it works</SectionLabel>
                <SectionTitle>From document to mastery in three steps</SectionTitle>
              </div>
            </Reveal>

            <div className="grid gap-12 md:grid-cols-3">
              {[
                { step: "01", title: "Upload", description: "Drop in your PDF, notes, slides, or textbook. PDFs, docx, plain text, and YouTube links." },
                { step: "02", title: "Generate", description: "AI builds summaries, flashcards, and quizzes from your material, not generic facts." },
                { step: "03", title: "Study and track", description: "Review, quiz yourself, and watch your progress across every document." },
              ].map((item) => (
                <motion.div
                  key={item.step}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-80px" }}
                  transition={{ duration: 0.7, ease: EASE }}
                  className="text-center"
                >
                  <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-muted text-primary">
                    <span className="text-lg font-bold tabular-nums" style={{ fontFamily: "var(--font-mono)" }}>
                      {item.step}
                    </span>
                  </div>
                  <h3 className="text-pretty text-xl font-bold tracking-tight" style={{ fontFamily: "var(--font-display)" }}>
                    {item.title}
                  </h3>
                  <p className="mx-auto mt-3 max-w-[280px] text-pretty text-sm text-muted-foreground">
                    {item.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Pricing ── */}
        <section id="pricing" className="py-20 sm:py-28">
          <div className="mx-auto max-w-5xl px-5">
            <Reveal>
              <div className="mx-auto mb-14 max-w-2xl text-center">
                <SectionLabel>Pricing</SectionLabel>
                <SectionTitle>Start free, upgrade when you go deep</SectionTitle>
                <p className="mt-4 text-pretty text-base text-muted-foreground">
                  Begin with the free plan and move up only when you need it. Cancel anytime.
                </p>
              </div>
            </Reveal>

            <div className="grid gap-4 md:grid-cols-3">
              {PRICING.map((plan) => (
                <motion.div
                  key={plan.name}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-80px" }}
                  transition={{ duration: 0.7, ease: EASE }}
                  className={`flex flex-col rounded-2xl border p-6 ${
                    plan.highlighted ? "border-primary bg-primary/[0.03]" : "border-border bg-card"
                  }`}
                >
                  {plan.highlighted && (
                    <span className="mb-3 inline-block w-fit rounded-full bg-primary px-3 py-1 text-sm font-semibold text-primary-foreground">
                      Most popular
                    </span>
                  )}
                  <h3 className="text-xl font-bold tracking-tight" style={{ fontFamily: "var(--font-display)" }}>
                    {plan.name}
                  </h3>
                  <div className="mt-3 flex items-baseline gap-1">
                    <span className="text-4xl font-bold tracking-tight" style={{ fontFamily: "var(--font-display)" }}>
                      {plan.price}
                    </span>
                    <span className="text-sm text-muted-foreground">{plan.period}</span>
                  </div>
                  <ul className="mt-6 flex-1 space-y-3">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-center gap-2 text-sm">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" /> {f}
                      </li>
                    ))}
                  </ul>
                  <Link href="/signup" className="mt-6">
                    <Button className="w-full" variant={plan.highlighted ? "default" : "outline"}>
                      {plan.cta}
                    </Button>
                  </Link>
                </motion.div>
              ))}
            </div>

            <Reveal>
              <p className="mt-8 flex items-center justify-center gap-1.5 text-center text-sm text-muted-foreground">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                Cancel anytime. No card for the free plan.
              </p>
            </Reveal>
          </div>
        </section>

        {/* ── FAQ ── */}
        <section id="faq" className="border-y border-border bg-background py-20 sm:py-28">
          <div className="mx-auto max-w-3xl px-5">
            <Reveal>
              <div className="mb-12 text-center">
                <SectionLabel>FAQ</SectionLabel>
                <SectionTitle>Questions, answered</SectionTitle>
              </div>
            </Reveal>
            <div className="divide-y divide-border rounded-2xl border border-border bg-card">
              {FAQ.map((f) => (
                <FaqRow key={f.q} q={f.q} a={f.a} />
              ))}
            </div>
            <Reveal>
              <p className="mt-8 text-center text-sm text-muted-foreground">
                Still curious? Email{" "}
                <a href="mailto:hello@studyai.app" className="font-medium text-foreground underline underline-offset-4 hover:text-primary">
                  hello@studyai.app
                </a>
              </p>
            </Reveal>
          </div>
        </section>

        {/* ── Final CTA ── */}
        <section className="py-20 sm:py-28">
          <Reveal>
            <div className="mx-auto max-w-3xl px-5 text-center">
              <SectionTitle>Study smarter, not longer</SectionTitle>
              <p className="mx-auto mt-4 max-w-xl text-pretty text-muted-foreground">
                Upload your first document and let StudyAI build the study
                experience around it.
              </p>
              <Link href="/signup" className="mt-8 inline-block">
                <Button size="lg" className="gap-2 px-8">
                  Start studying free <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </Reveal>
        </section>
      </main>

      <Footer />
    </div>
  );
}

/* ── Magnetic command dock ──
 * Interactive navbar: the pill pulls toward the cursor with spring physics,
 * and a radial spotlight tracks the mouse across the inner rail. Unique,
 * alive, still a clean Linear surface. */
function MarqueeNav({ open, setOpen }: { open: boolean; setOpen: (v: boolean) => void }) {
  const dockRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const { resolvedTheme, setTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  // Magnetic pull of the whole dock toward the cursor.
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const springX = useSpring(mx, { stiffness: 180, damping: 15, mass: 0.4 });
  const springY = useSpring(my, { stiffness: 180, damping: 15, mass: 0.4 });

  // Spotlight position within the inner rail.
  const spotX = useMotionValue(0);
  const spotY = useMotionValue(0);
  const springSpotX = useSpring(spotX, { stiffness: 300, damping: 30 });
  const springSpotY = useSpring(spotY, { stiffness: 300, damping: 30 });
  const spotStyle = {
    left: springSpotX,
    top: springSpotY,
  };

  function handleDockMove(e: React.MouseEvent) {
    const el = dockRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;
    // Soft pull capped so the pill never visibly detaches far.
    mx.set(Math.max(-14, Math.min(14, dx * 0.06)));
    my.set(Math.max(-8, Math.min(8, dy * 0.06)));
  }

  function handleNavMove(e: React.MouseEvent) {
    const el = navRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    spotX.set(e.clientX - r.left);
    spotY.set(e.clientY - r.top);
  }

  function handleDockLeave() {
    mx.set(0);
    my.set(0);
  }

  return (
    <header className="sticky top-0 z-50">
      {/* floating magnetic dock */}
      <motion.div
        ref={dockRef}
        onMouseMove={handleDockMove}
        onMouseLeave={handleDockLeave}
        style={{ x: springX, y: springY }}
        className="relative mx-auto mt-6 w-max max-w-[calc(100%-2.5rem)] rounded-full border border-border bg-background/80 shadow-[0_16px_48px_-20px_rgb(0_0_0/0.28)] backdrop-blur-xl"
      >
        <div className="relative z-10 flex items-center gap-1.5 px-2 py-1.5">
          {/* Brand + live status */}
          <Link
            href="/"
            aria-label="StudyAI home"
            className="group flex items-center gap-2.5 rounded-full pl-1.5 pr-3 transition-transform active:scale-[0.97]"
          >
            <motion.span
              whileHover={{ rotate: 8, scale: 1.06 }}
              transition={{ duration: 0.4, ease: EASE }}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-[0_6px_18px_-8px_oklch(0.59_0.18_270/0.7)]"
            >
              <BrainCircuit className="h-4 w-4" />
            </motion.span>
            <span className="flex items-center gap-2">
              <span className="text-[15px] font-bold tracking-tight" style={{ fontFamily: "var(--font-display)" }}>
                StudyAI
              </span>
              <span className="hidden items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 sm:inline-flex">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
                </span>
                <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">AI online</span>
              </span>
            </span>
          </Link>

          <span aria-hidden className="mx-1 hidden h-5 w-px bg-border md:block" />

          {/* Spotlight nav rail */}
          <nav
            ref={navRef}
            onMouseMove={handleNavMove}
            onMouseLeave={() => {
              spotX.set(-100);
              spotY.set(-100);
            }}
            className="relative hidden items-center md:flex"
            aria-label="Primary"
          >
            <motion.span
              aria-hidden
              style={spotStyle}
              className="pointer-events-none absolute z-0 h-7 w-14 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/12 blur-[6px]"
            />
            {NAV.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="relative z-10 rounded-full px-3.5 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <span aria-hidden className="mx-1 hidden h-5 w-px bg-border md:block" />

          {/* Actions */}
          <div className="relative z-10 flex items-center gap-1.5">
            {/* Theme toggle */}
            <button
              type="button"
              onClick={() => setTheme(isDark ? "light" : "dark")}
              aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
              className="relative hidden h-9 w-9 items-center justify-center overflow-hidden rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground sm:inline-flex"
            >
              {mounted ? (
                <motion.span
                  key={resolvedTheme}
                  initial={{ opacity: 0, rotate: -60, scale: 0.6 }}
                  animate={{ opacity: 1, rotate: 0, scale: 1 }}
                  transition={{ duration: 0.35, ease: EASE }}
                  className="inline-flex"
                >
                  {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                </motion.span>
              ) : (
                <span className="inline-flex h-4 w-4 rounded-full border border-muted-foreground/40" />
              )}
            </button>

            <Link href="/login" className="hidden sm:block">
              <Button variant="ghost" size="sm" className="rounded-full active:scale-[0.97]">
                Log in
              </Button>
            </Link>
            <Link href="/signup">
              <Button
                size="sm"
                className="hidden gap-1.5 rounded-full group active:scale-[0.97] sm:inline-flex"
              >
                Get started
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:translate-x-0.5" />
              </Button>
            </Link>
            <button
              type="button"
              onClick={() => setOpen(!open)}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              className="relative flex h-9 w-9 items-center justify-center rounded-full transition-colors hover:bg-secondary md:hidden"
            >
              <span
                className={`absolute h-0.5 w-4 rounded-full bg-foreground transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] ${
                  open ? "translate-y-0 rotate-45" : "-translate-y-1"
                }`}
              />
              <span
                className={`absolute h-0.5 w-4 rounded-full bg-foreground transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] ${
                  open ? "opacity-0" : "opacity-100"
                }`}
              />
              <span
                className={`absolute h-0.5 w-4 rounded-full bg-foreground transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] ${
                  open ? "translate-y-0 -rotate-45" : "translate-y-1"
                }`}
              />
            </button>
          </div>
        </div>
      </motion.div>

      {/* mobile overlay */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-50 bg-background/80 backdrop-blur-2xl md:hidden"
          >
            <div className="flex items-center justify-between px-5 pt-6">
              <span className="flex items-center gap-2">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <BrainCircuit className="h-4 w-4" />
                </span>
                <span className="text-[15px] font-bold" style={{ fontFamily: "var(--font-display)" }}>
                  StudyAI
                </span>
              </span>
              <span className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setTheme(isDark ? "light" : "dark")}
                  aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
                  className="flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                >
                  {mounted ? (
                    isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />
                  ) : (
                    <span className="inline-flex h-4 w-4 rounded-full border border-muted-foreground/40" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close menu"
                  className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-secondary"
                >
                  <X className="h-5 w-5" />
                </button>
              </span>
            </div>
            <nav className="mt-8 flex flex-col gap-1 px-5" aria-label="Mobile">
              {NAV.map((item, i) => (
                <motion.a
                  key={item.label}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 + i * 0.05, duration: 0.4, ease: EASE }}
                  className="rounded-lg px-3 py-3 text-xl font-semibold text-foreground transition-colors hover:bg-secondary"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {item.label}
                </motion.a>
              ))}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 + NAV.length * 0.05, duration: 0.4, ease: EASE }}
                className="mt-6 flex flex-col gap-2 px-3"
              >
                <Link href="/login">
                  <Button variant="outline" className="w-full">
                    Log in
                  </Button>
                </Link>
                <Link href="/signup">
                  <Button className="w-full">
                    Start studying free <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </motion.div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

/* ── Reusable motion clamp ── */
function Reveal({
  children,
  delay = 0,
  y = 24,
}: {
  children: React.ReactNode;
  delay?: number;
  y?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y, filter: "blur(6px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.8, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

/* ── Section scaffolding ── */
function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <span className="mono text-xs font-bold uppercase tracking-widest text-primary">{children}</span>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="mt-3 text-balance text-3xl font-bold tracking-tight sm:text-4xl" style={{ fontFamily: "var(--font-display)" }}>
      {children}
    </h2>
  );
}

/* ── Tagline reveal (per-word activation) ── */
function TaglineSection({ targetRef }: { targetRef: RefObject<HTMLElement | null> }) {
  const text = "Every study tool, built from the material you already have";
  const words = text.split(" ");
  const ref = useRef<HTMLParagraphElement>(null);
  const inView = useInView(ref, { once: true, margin: "-20%" });

  return (
    <section ref={targetRef} className="relative overflow-hidden py-24 sm:py-32" aria-label="Why StudyAI">
      <ConstellationScene targetRef={targetRef} />
      <div className="relative mx-auto max-w-none px-5 md:px-12">
        <h2 className="text-3xl font-bold leading-[1.15] tracking-tight sm:text-5xl md:text-6xl">
          <span className="flex flex-wrap" style={{ fontFamily: "var(--font-display)" }}>
            {words.map((w, i) => (
              <span
                key={i}
                className="mr-[0.28em] inline-block transition-colors duration-700 ease-[cubic-bezier(0.32,0.72,0,1)]"
                style={{
                  color: inView ? "var(--foreground)" : "color-mix(in oklch, var(--foreground) 28%, transparent)",
                  transitionDelay: `${i * 40}ms`,
                }}
              >
                {w}
              </span>
            ))}
          </span>
        </h2>
        <p ref={ref} className="sr-only">
          {text}
        </p>
      </div>
    </section>
  );
}

/* ── Feature card ── */
function FeatureCard({
  icon: Icon,
  title,
  description,
  preview,
  wide = false,
}: {
  icon: typeof FileText;
  title: string;
  description: string;
  preview: React.ReactNode;
  wide?: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.7, ease: EASE }}
      className={`flex flex-col overflow-hidden rounded-2xl border border-border bg-card ${
        wide ? "lg:col-span-2" : ""
      }`}
    >
      <div className="p-6">
        <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-muted text-primary">
          <Icon className="h-5 w-5" />
        </div>
        <h3 className="text-pretty text-lg font-bold tracking-tight" style={{ fontFamily: "var(--font-display)" }}>
          {title}
        </h3>
        <p className="mt-1.5 text-pretty text-sm leading-relaxed text-muted-foreground">{description}</p>
      </div>
      <div className="mt-auto border-t border-border bg-background p-4">{preview}</div>
    </motion.div>
  );
}

/* ── FAQ ── */
const FAQ = [
  { q: "What file types can I upload?", a: "PDF, docx, plain text, and YouTube links. Each upload becomes its own study workspace with summaries, flashcards, and quizzes." },
  { q: "Is my material private?", a: "Yes. Your documents stay private and are only used to generate your study tools and power your tutor. Nothing is shared with other users." },
  { q: "Do I need a credit card to start?", a: "No. The free plan lets you try summaries, flashcards, and quizzes on up to three documents without a card." },
  { q: "What makes the AI answers trustworthy?", a: "Every summary and tutor answer is grounded in the document you uploaded, not general knowledge. It cites the source material so you can verify." },
  { q: "How is this different from a general AI chatbot?", a: "A general chatbot gives generic answers. StudyAI builds its tools from your specific document and answers only from that material." },
  { q: "Can I cancel my plan anytime?", a: "Yes. Upgrade or cancel in one click from Settings, with no fees and no lock in." },
];

function FaqRow({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-secondary/50"
      >
        <span className="text-base font-semibold">{q}</span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: EASE }}
            className="overflow-hidden"
          >
            <p className="px-5 pb-5 text-pretty text-sm text-muted-foreground">{a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ── Pricing data ── */
const PRICING = [
  {
    name: "Free",
    price: "$0",
    period: "forever",
    features: ["3 documents", "AI summaries", "10 flashcards per document"],
    cta: "Start free",
    highlighted: false,
  },
  {
    name: "Pro",
    price: "$9",
    period: "per month",
    features: ["Unlimited documents", "Advanced AI summaries", "Adaptive quizzes", "Concept mapping", "AI study tutor", "Priority support"],
    cta: "Start Pro trial",
    highlighted: true,
  },
  {
    name: "Team",
    price: "$29",
    period: "per month",
    features: ["Everything in Pro", "Shared workspaces", "Admin dashboard", "Central billing"],
    cta: "Contact sales",
    highlighted: false,
  },
];

/* ── Footer ── */
function Footer() {
  return (
    <footer className="border-t border-border py-12">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-8 px-5 md:flex-row md:items-start">
        <div className="flex flex-col items-center gap-3 md:items-start">
          <Link href="/" className="flex items-center gap-2">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <BrainCircuit className="h-3.5 w-3.5" />
            </span>
            <span className="text-sm font-bold" style={{ fontFamily: "var(--font-display)" }}>
              StudyAI
            </span>
          </Link>
          <p className="max-w-xs text-balance text-sm text-muted-foreground">
            Turn your documents into a full study experience.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-10 text-sm">
          <div>
            <p className="mb-3 text-sm font-semibold">Product</p>
            <ul className="space-y-2.5 text-muted-foreground">
              <li><a href="#features" className="transition-colors hover:text-foreground">Features</a></li>
              <li><a href="#pricing" className="transition-colors hover:text-foreground">Pricing</a></li>
              <li><a href="#faq" className="transition-colors hover:text-foreground">FAQ</a></li>
            </ul>
          </div>
          <div>
            <p className="mb-3 text-sm font-semibold">Company</p>
            <ul className="space-y-2.5 text-muted-foreground">
              <li><a href="/login" className="transition-colors hover:text-foreground">Log in</a></li>
              <li><a href="/signup" className="transition-colors hover:text-foreground">Get started</a></li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col items-center gap-3 md:items-end">
          <Link href="/signup">
            <Button size="sm" className="gap-1.5 rounded-full">
              Start studying free <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <a href="#" className="transition-colors hover:text-foreground">Privacy</a>
            <a href="#" className="transition-colors hover:text-foreground">Terms</a>
          </div>
        </div>
      </div>
      <div className="mx-auto mt-10 max-w-6xl border-t border-border px-5 pt-6 text-center">
        <p className="text-sm text-muted-foreground">
          &copy; {new Date().getFullYear()} StudyAI. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

/* ── Product preview mockup (real dashboard likeness) ── */
function ProductPreview() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 40, scale: 0.99 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.9, ease: EASE }}
      className="overflow-hidden rounded-2xl border border-border bg-card shadow-[0_28px_70px_-32px_rgb(0_0_0/0.3)]"
    >
      <div className="flex items-center gap-2 border-b border-border bg-secondary/40 px-4 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-red-400/70" />
        <span className="h-2.5 w-2.5 rounded-full bg-amber-400/70" />
        <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/70" />
        <span className="ml-2 text-sm text-muted-foreground">app.studyai.com/dashboard</span>
      </div>
      <div className="grid grid-cols-5">
        {/* Sidebar */}
        <div className="hidden border-r border-border p-3 sm:block">
          <div className="mb-4 flex items-center gap-2">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <GraduationCap className="h-3 w-3" />
            </span>
            <span className="text-sm font-bold" style={{ fontFamily: "var(--font-display)" }}>
              StudyAI
            </span>
          </div>
          {[
            { label: "Dashboard", on: true },
            { label: "My Library", on: false },
            { label: "AI Tutor", on: false },
            { label: "Progress", on: false },
          ].map((n) => (
            <div
              key={n.label}
              className={`mb-1 flex items-center gap-2 rounded-md px-2 py-1.5 text-sm font-medium ${
                n.on ? "bg-secondary text-foreground" : "text-muted-foreground"
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" /> {n.label}
            </div>
          ))}
        </div>
        {/* Main */}
        <div className="col-span-5 space-y-3 bg-background p-4 sm:col-span-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="h-3 w-40 rounded bg-muted-foreground/15" />
              <div className="mt-1.5 h-2 w-28 rounded bg-muted-foreground/15" />
            </div>
            <div className="h-8 w-28 rounded-lg bg-primary" />
          </div>
          <div className="grid grid-cols-3 gap-2">
            {[0, 1, 2].map((i) => (
              <div key={i} className="rounded-lg border border-border bg-card p-2.5">
                <div className="h-2 w-12 rounded bg-muted-foreground/15" />
                <div className={`mt-2 h-3 w-8 rounded ${i === 1 ? "bg-emerald-400/40" : "bg-primary/30"}`} />
              </div>
            ))}
          </div>
          <div className="rounded-lg border border-border bg-card p-3">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-primary" />
              <div className="flex-1">
                <div className="h-2.5 w-40 rounded bg-muted-foreground/15" />
                <div className="mt-1.5 h-1.5 w-full rounded bg-muted-foreground/15">
                  <div className="h-full w-4/5 rounded bg-primary/50" />
                </div>
              </div>
              <span className="text-sm text-muted-foreground">82%</span>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function SummaryPreview() {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <Sparkles className="h-3.5 w-3.5 text-primary" />
        <span className="text-sm font-semibold">Cell structure summary</span>
      </div>
      <div className="space-y-1.5">
        <div className="h-2 w-full rounded bg-muted-foreground/15" />
        <div className="h-2 w-11/12 rounded bg-muted-foreground/15" />
        <div className="h-2 w-4/5 rounded bg-muted-foreground/15" />
      </div>
      <div className="flex gap-1.5 pt-1">
        {["Membrane", "Nucleus", "Mitochondria"].map((t) => (
          <span key={t} className="rounded-full bg-secondary px-2 py-0.5 text-sm font-medium text-primary">
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}

function FlashcardPreview() {
  return (
    <div className="rounded-lg border border-border bg-card p-4 text-center">
      <div className="flex items-center justify-center gap-1 text-sm text-muted-foreground">
        <BookOpen className="h-3 w-3" /> <span>3 of 12</span>
      </div>
      <p className="mt-3 text-sm font-semibold">What does the mitochondria do?</p>
      <div className="mx-auto mt-3 h-1.5 w-12 rounded bg-primary/30" />
    </div>
  );
}

function QuizPreview() {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <ClipboardList className="h-3.5 w-3.5 text-primary" />
        <span className="text-sm font-semibold">Question 2 of 6</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded bg-muted-foreground/15">
        <div className="h-full w-1/3 rounded bg-primary/40" />
      </div>
      <div className="space-y-1.5">
        <div className="rounded-md border border-primary/40 bg-primary/5 px-2.5 py-1.5 text-sm font-medium text-primary">
          Cell membrane
        </div>
        <div className="rounded-md border border-border bg-card px-2.5 py-1.5 text-sm text-muted-foreground">
          Mitochondria
        </div>
        <div className="rounded-md border border-border bg-card px-2.5 py-1.5 text-sm text-muted-foreground">
          Nucleus
        </div>
      </div>
    </div>
  );
}

function TutorPreview() {
  return (
    <div className="space-y-2.5">
      <div className="flex max-w-[80%] items-start gap-2 rounded-xl rounded-tl-sm border border-border bg-card p-2.5">
        <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
        <p className="text-sm leading-relaxed text-muted-foreground">
          Based on <span className="font-medium text-foreground">Biology.pdf</span> the cell membrane is a
          phospholipid bilayer that…{" "}
          <span className="ml-1 inline-block h-3 w-1.5 animate-pulse rounded bg-primary/50" />
        </p>
      </div>
      <div className="ml-auto max-w-[60%] rounded-xl rounded-tr-sm bg-primary px-2.5 py-2 text-sm text-primary-foreground">
        Explain it simply, please.
      </div>
    </div>
  );
}