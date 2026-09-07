import type { Metadata, Viewport } from "next";
import { Space_Grotesk, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/hooks/useAuth";
import { ThemeProvider } from "next-themes";

const display = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
  weight: ["500", "600", "700"],
});

const body = Inter({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: {
    default: "StudyAI — Your AI Study Workspace",
    template: "%s | StudyAI",
  },
  description:
    "Turn documents into summaries, flashcards, quizzes and study sessions. StudyAI understands your content and builds your learning path.",
  keywords: [
    "AI learning",
    "study tools",
    "flashcards",
    "quiz generator",
    "AI summary",
    "spaced repetition",
    "education technology",
    "adaptive learning",
  ],
  openGraph: {
    title: "StudyAI — Your AI Study Workspace",
    description:
      "Upload notes or PDFs and get AI-powered summaries, quizzes and flashcards in seconds.",
    type: "website",
    siteName: "StudyAI",
  },
  twitter: {
    card: "summary_large_image",
    title: "StudyAI — Your AI Study Workspace",
    description: "Your documents. Your AI study partner.",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F8F9FB" },
    { media: "(prefers-color-scheme: dark)", color: "#141417" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function () {
                try {
                  var stored = localStorage.getItem("agenttube-theme");
                  var t = stored === "light" || stored === "dark" ? stored : null;
                  if (!t) {
                    var dark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
                    t = dark ? "dark" : "light";
                  }
                  document.documentElement.classList.add(t);
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body className={`${display.variable} ${body.variable} ${mono.variable} font-sans antialiased`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
          storageKey="agenttube-theme"
        >
          <AuthProvider>{children}</AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
