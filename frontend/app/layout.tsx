import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/hooks/useAuth";
import { ThemeProvider } from "next-themes";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "AgentTube - AI-Powered Learning Platform",
    template: "%s | AgentTube",
  },
  description:
    "Transform your study materials into smart learning resources with AI-generated quizzes, summaries, concept cards, and flashcards that help you learn faster.",
  keywords: [
    "AI learning",
    "study tools",
    "flashcards",
    "quiz generator",
    "AI summary",
    "education technology",
  ],
  openGraph: {
    title: "AgentTube - AI-Powered Learning Platform",
    description:
      "Upload notes, PDFs or presentations and instantly get AI-powered quizzes, summaries and flashcards.",
    type: "website",
    siteName: "AgentTube",
  },
  twitter: {
    card: "summary_large_image",
    title: "AgentTube - AI-Powered Learning Platform",
    description:
      "Turn your study materials into smart learning resources with AI.",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f7fb" },
    { media: "(prefers-color-scheme: dark)", color: "#10131c" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>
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
