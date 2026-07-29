"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  FileText,
  Plus,
  ArrowLeft,
  Search,
  Target,
  BookOpen,
  GraduationCap,
  Sparkles,
  LayoutDashboard,
  BarChart3,
  Zap,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/useAuth";

export default function DocumentsPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();

  const [documents, setDocuments] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
      return;
    }

    if (!user) return;

    const fetchDocuments = async () => {
      try {
        setIsLoading(true);

        const res = await fetch(
          "http://localhost:5000/api/content/documents",
          {
            headers: {
              Authorization: `Bearer ${user.token}`,
            },
          }
        );

        if (res.ok) {
          const data = await res.json();
          setDocuments(data.data || []);
        }
      } catch (error) {
        console.error("Failed to fetch documents:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDocuments();
  }, [user, authLoading, router]);


  const filteredDocs = documents.filter((doc) =>
    doc.filename?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="relative w-16 h-16">
            <div className="absolute inset-0 rounded-full border-4 border-primary/20" />
            <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-primary animate-spin" />
          </div>

          <p className="text-muted-foreground animate-pulse">
            Loading your library...
          </p>
        </div>
      </div>
    );
  }


  if (!user) return null;


  const totalQuizzes = documents.reduce(
    (sum, d) => sum + (d.quizzes?.length || 0),
    0
  );

  const totalFlashcards = documents.reduce(
    (sum, d) => sum + (d.flashcards?.length || 0),
    0
  );


  return (
    <div className="min-h-screen bg-background">

      <header className="border-b border-border/30 bg-background/80 backdrop-blur-xl sticky top-0 z-20">

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          <div className="flex items-center justify-between h-16">

            <div className="flex items-center gap-4">

              <Button
                variant="ghost"
                size="icon"
                onClick={() => router.push("/dashboard")}
                className="rounded-xl hover:bg-accent/10"
              >
                <ArrowLeft className="h-5 w-5" />
              </Button>


              <div className="w-9 h-9 rounded-xl gradient-brand flex items-center justify-center shadow-lg">
                <GraduationCap className="h-5 w-5 text-white" />
              </div>


              <div className="hidden sm:block">
                <h1 className="text-xl font-extrabold gradient-text">
                  AgentTube
                </h1>
              </div>


              <nav className="hidden md:flex items-center gap-2 text-sm text-muted-foreground">
                <Link href="/dashboard">
                  Dashboard
                </Link>

                <span>/</span>

                <span className="text-foreground font-medium">
                  My Library
                </span>
              </nav>

            </div>


            <div className="flex items-center gap-3">

              <div className="hidden sm:flex items-center gap-2">

                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-blue-50 dark:bg-blue-950/30">
                  <FileText className="h-3.5 w-3.5 text-blue-500" />
                  <span className="text-xs font-bold">
                    {documents.length} docs
                  </span>
                </div>


                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/30">
                  <Target className="h-3.5 w-3.5 text-emerald-500" />
                  <span className="text-xs font-bold">
                    {totalQuizzes} quizzes
                  </span>
                </div>


                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-purple-50 dark:bg-purple-950/30">
                  <BookOpen className="h-3.5 w-3.5 text-purple-500" />
                  <span className="text-xs font-bold">
                    {totalFlashcards} cards
                  </span>
                </div>

              </div>


              <Button
                variant="outline"
                size="sm"
                className="rounded-full gap-1.5"
                onClick={() => router.push("/chat")}
              >
                <Sparkles className="h-3.5 w-3.5" />
                AI Chat
              </Button>

            </div>

          </div>

        </div>

      </header>


      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">


        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

          <div>
            <h2 className="text-3xl font-bold">
              My Library
            </h2>

            <p className="text-muted-foreground mt-1">
              {documents.length} documents • {totalQuizzes} quiz questions • {totalFlashcards} flashcards
            </p>
          </div>


          <Button
            variant="premium"
            className="gap-2 rounded-xl"
            onClick={() => router.push("/dashboard")}
          >
            <Plus className="h-4 w-4" />
            Upload Document
          </Button>

        </div>



        <div className="relative max-w-md">

          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"/>

          <Input
            placeholder="Search documents..."
            value={searchQuery}
            onChange={(e)=>setSearchQuery(e.target.value)}
            className="pl-10 h-11 rounded-xl"
          />

        </div>



        {filteredDocs.length > 0 ? (

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">

            {filteredDocs.map((doc:any,i:number)=>(
              
              <motion.div
                key={doc._id}
                initial={{opacity:0,y:20}}
                animate={{opacity:1,y:0}}
                transition={{delay:i*0.04}}
                onClick={()=>router.push(`/documents/${doc._id}`)}
                className="group glass-card rounded-2xl p-5 cursor-pointer"
              >

                <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center mb-4">
                  <FileText className="h-6 w-6 text-blue-500"/>
                </div>


                <h3 className="font-semibold truncate">
                  {doc.filename}
                </h3>


                <div className="flex gap-4 text-xs text-muted-foreground mt-3">

                  <span className="flex items-center gap-1">
                    <Target className="h-3 w-3"/>
                    {doc.quizzes?.length || 0} quiz
                  </span>


                  <span className="flex items-center gap-1">
                    <BookOpen className="h-3 w-3"/>
                    {doc.flashcards?.length || 0} cards
                  </span>

                </div>


              </motion.div>

            ))}

          </div>

        ) : (

          <div className="text-center py-20">

            <FileText className="h-10 w-10 mx-auto text-muted-foreground"/>

            <h3 className="text-xl font-semibold mt-4">
              {searchQuery ? "No matching documents" : "No documents yet"}
            </h3>

            <Button
              className="mt-6"
              onClick={()=>router.push("/dashboard")}
            >
              <Plus className="h-4 w-4"/>
              Upload Document
            </Button>

          </div>

        )}

      </main>

    </div>
  );
}