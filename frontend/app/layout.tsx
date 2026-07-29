import type { Metadata } from "next";
import { Inter, Calistoga } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/hooks/useAuth";
import { ThemeProvider } from "next-themes";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "AgentTube - AI-Powered Learning Platform",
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
      "Transform your study materials into smart learning resources with AI.",
    type: "website",
  },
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
          storageKey="agenttube-theme"
        >
          <AuthProvider>{children}</AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
