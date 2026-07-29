"use client";

import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import {
  User,
  Bell,
  Shield,
  Palette,
  LogOut,
  Save,
  Loader2,
  GraduationCap,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useTheme } from "next-themes";
import { ArrowLeft } from "lucide-react";

export default function SettingsPage() {
  const { user, logout, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const { theme, setTheme, systemTheme } = useTheme();
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    }
  }, [user, authLoading, router]);

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => setIsSaving(false), 1500);
  };

  const handleLogoutAll = () => {
    logout();
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) return null;

  const nameInitials =
    user.name
      ?.split(" ")
      .map((n: string) => n.charAt(0))
      .join("")
      .toUpperCase()
      .slice(0, 2) || "U";
  const nameParts = user.name?.split(" ") || ["User"];
  const firstName = nameParts[0] || "";
  const lastName = nameParts.slice(1).join(" ") || "";

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border/30 bg-background/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-4">
          <Link
            href="/dashboard"
            className="p-2 rounded-xl hover:bg-accent/10 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-foreground" />
          </Link>
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl gradient-brand flex items-center justify-center shadow-lg shadow-blue-500/20">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-extrabold gradient-text">
              Settings
            </span>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-8 space-y-10 pb-20">
        <Tabs defaultValue="profile" className="w-full">
          <TabsList className="grid w-full grid-cols-4 h-14 p-1 bg-muted/50 border border-border/30 rounded-2xl">
            <TabsTrigger
              value="profile"
              className="gap-2 font-bold rounded-xl data-[state=active]:bg-primary data-[state=active]:text-white"
            >
              <User className="h-4 w-4" />
              <span className="hidden sm:inline">Profile</span>
            </TabsTrigger>
            <TabsTrigger
              value="notifications"
              className="gap-2 font-bold rounded-xl data-[state=active]:bg-primary data-[state=active]:text-white"
            >
              <Bell className="h-4 w-4" />
              <span className="hidden sm:inline">Alerts</span>
            </TabsTrigger>
            <TabsTrigger
              value="security"
              className="gap-2 font-bold rounded-xl data-[state=active]:bg-primary data-[state=active]:text-white"
            >
              <Shield className="h-4 w-4" />
              <span className="hidden sm:inline">Privacy</span>
            </TabsTrigger>
            <TabsTrigger
              value="appearance"
              className="gap-2 font-bold rounded-xl data-[state=active]:bg-primary data-[state=active]:text-white"
            >
              <Palette className="h-4 w-4" />
              <span className="hidden sm:inline">Theme</span>
            </TabsTrigger>
          </TabsList>

          <div className="mt-8 space-y-8">
            <TabsContent value="profile" className="space-y-6">
              <Card className="glass-card rounded-2xl">
                <CardHeader>
                  <CardTitle className="text-2xl font-bold text-foreground">
                    Public Profile
                  </CardTitle>
                  <CardDescription>
                    Your details are used across your documents and study cards
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-8">
                  <div className="flex items-center gap-8 pb-4 border-b border-border/30">
                    <Avatar className="h-24 w-24 border-4 border-background shadow-xl rounded-2xl">
                      <AvatarImage
                        src={`https://ui-avatars.com/api/?name=${encodeURIComponent(user.name || "User")}&background=3b82f6&color=fff`}
                      />
                      <AvatarFallback className="bg-primary/10 text-primary text-2xl font-bold">
                        {nameInitials}
                      </AvatarFallback>
                    </Avatar>
                    <div className="space-y-3">
                      <Button variant="outline" className="rounded-xl">
                        Change Photo
                      </Button>
                      <p className="text-xs text-muted-foreground font-medium uppercase tracking-widest">
                        Recommended: 400x400px
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-3">
                      <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60">
                        First Name
                      </Label>
                      <Input
                        defaultValue={firstName}
                        className="bg-background/50 border-border/30 rounded-xl h-12"
                      />
                    </div>
                    <div className="space-y-3">
                      <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60">
                        Last Name
                      </Label>
                      <Input
                        defaultValue={lastName}
                        className="bg-background/50 border-border/30 rounded-xl h-12"
                      />
                    </div>
                    <div className="space-y-3 md:col-span-2">
                      <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60">
                        Email Address
                      </Label>
                      <Input
                        defaultValue={user.email || ""}
                        className="bg-background/50 border-border/30 rounded-xl h-12"
                        readOnly
                      />
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="bg-muted/20 p-6 flex justify-between">
                  <Button
                    variant="ghost"
                    className="text-muted-foreground font-bold hover:text-destructive"
                  >
                    Delete Account
                  </Button>
                  <Button
                    onClick={handleSave}
                    disabled={isSaving}
                    variant="premium"
                    className="h-12 px-8 rounded-xl gap-2 shadow-lg"
                  >
                    {isSaving ? (
                      "Saving..."
                    ) : (
                      <>
                        <Save className="h-4 w-4" /> Save Changes
                      </>
                    )}
                  </Button>
                </CardFooter>
              </Card>
            </TabsContent>

            <TabsContent value="notifications" className="space-y-6">
              <Card className="glass-card rounded-2xl">
                <CardHeader>
                  <CardTitle className="text-2xl font-bold text-foreground">
                    Notification Preferences
                  </CardTitle>
                  <CardDescription>
                    Control how AgentTube keeps you in the loop
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-8">
                  {[
                    {
                      title: "Study Reminders",
                      desc: "Get nudged when it's time to review your cards.",
                      default: true,
                    },
                    {
                      title: "Document Processing",
                      desc: "Alert me when a new document is ready for study.",
                      default: true,
                    },
                    {
                      title: "Progress Reports",
                      desc: "Weekly summary of your mastery scores and learning.",
                      default: false,
                    },
                    {
                      title: "Community Updates",
                      desc: "Tips, tricks and new features for learning better.",
                      default: false,
                    },
                  ].map((item, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between group"
                    >
                      <div className="space-y-1">
                        <p className="font-bold text-foreground">
                          {item.title}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {item.desc}
                        </p>
                      </div>
                      <Switch defaultChecked={item.default} />
                    </div>
                  ))}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="appearance" className="space-y-6">
              <Card className="glass-card rounded-2xl">
                <CardHeader>
                  <CardTitle className="text-2xl font-bold text-foreground">
                    Interface Customization
                  </CardTitle>
                  <CardDescription>
                    Personalize your study workspace environment
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-10">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-4">
                      <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60">
                        Base Theme
                      </Label>
                      <div className="flex gap-4">
                        <div
                          onClick={() => setTheme("light")}
                          className={`flex-1 aspect-video rounded-2xl border-2 ${theme === "light" ? "border-primary" : "border-transparent"} bg-white shadow-lg cursor-pointer p-2 relative overflow-hidden hover:opacity-100 transition-all ${theme !== "light" ? "opacity-60" : ""}`}
                        >
                          <div className="w-full h-full bg-slate-50 rounded-lg border flex flex-col p-2 gap-1">
                            <div className="h-1.5 w-1/2 bg-slate-200 rounded" />
                            <div className="h-1.5 w-1/3 bg-primary/20 rounded" />
                          </div>
                          <p className="absolute bottom-2 left-0 right-0 text-center text-[10px] font-bold text-primary">
                            Light
                          </p>
                        </div>
                        <div
                          onClick={() => setTheme("dark")}
                          className={`flex-1 aspect-video rounded-2xl border-2 ${theme === "dark" ? "border-primary" : "border-transparent"} bg-slate-900 shadow-lg cursor-pointer p-2 relative overflow-hidden hover:opacity-100 transition-all ${theme !== "dark" ? "opacity-60" : ""}`}
                        >
                          <div className="w-full h-full bg-slate-800 rounded-lg border border-white/5 flex flex-col p-2 gap-1">
                            <div className="h-1.5 w-1/2 bg-slate-700 rounded" />
                            <div className="h-1.5 w-1/3 bg-primary/40 rounded" />
                          </div>
                          <p className="absolute bottom-2 left-0 right-0 text-center text-[10px] font-bold text-white">
                            Dark
                          </p>
                        </div>
                        <div
                          onClick={() => setTheme("system")}
                          className={`flex-1 aspect-video rounded-2xl border-2 ${theme === "system" ? "border-primary" : "border-transparent"} bg-gradient-to-br from-white to-slate-900 shadow-lg cursor-pointer p-2 relative overflow-hidden hover:opacity-100 transition-all ${theme !== "system" ? "opacity-60" : ""}`}
                        >
                          <div className="w-full h-full rounded-lg border border-border/30 flex flex-col p-2 gap-1 items-center justify-center">
                            <div className="h-1.5 w-1/2 bg-gradient-to-r from-slate-200 to-slate-700 rounded" />
                            <span className="text-[8px] font-bold text-muted-foreground mt-1">
                              Auto
                            </span>
                          </div>
                          <p className="absolute bottom-2 left-0 right-0 text-center text-[10px] font-bold text-foreground">
                            System
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60">
                        Accent Color
                      </Label>
                      <div className="flex flex-wrap gap-3">
                        {[
                          "bg-blue-500",
                          "bg-cyan-500",
                          "bg-purple-500",
                          "bg-emerald-500",
                          "bg-rose-500",
                        ].map((bg, i) => (
                          <div
                            key={i}
                            className={`h-10 w-10 rounded-full ${bg} border-2 border-border/30 cursor-pointer hover:scale-110 transition-transform`}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="space-y-4 pt-6 border-t border-border/30">
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <p className="font-bold text-foreground">
                          Focus Animations
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Enable smooth transitions in flashcards and quizzes
                        </p>
                      </div>
                      <Switch defaultChecked={true} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="security" className="space-y-6">
              <Card className="glass-card rounded-2xl">
                <CardHeader>
                  <CardTitle className="text-2xl font-bold text-foreground">
                    Security & Privacy
                  </CardTitle>
                  <CardDescription>
                    Manage your authentication and data accessibility
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-8">
                  <div className="flex items-center justify-between group">
                    <div className="space-y-1">
                      <p className="font-bold text-foreground">
                        Two-Factor Authentication
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Add an extra layer of security to your account.
                      </p>
                    </div>
                    <Button variant="outline" className="rounded-xl">
                      Enable
                    </Button>
                  </div>
                  <div className="flex items-center justify-between group">
                    <div className="space-y-1">
                      <p className="font-bold text-foreground">Data Privacy</p>
                      <p className="text-sm text-muted-foreground">
                        Allow AI to use your anonymous data for model training.
                      </p>
                    </div>
                    <Switch defaultChecked={false} />
                  </div>
                  <div className="pt-6 border-t border-border/30">
                    <Button
                      variant="ghost"
                      className="text-destructive font-bold gap-2"
                      onClick={handleLogoutAll}
                    >
                      <LogOut className="h-4 w-4" /> Sign out of all devices
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </div>
        </Tabs>
      </div>
    </div>
  );
}
