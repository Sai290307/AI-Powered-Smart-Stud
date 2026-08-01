"use client";

import { useEffect, useState } from "react";
import {
  Bell,
  LogOut,
  Settings,
  User,
  Flame,
  Sparkles,
  Zap,
  GraduationCap,
  PanelLeft,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "next/navigation";
import { useSidebar } from "@/components/ui/sidebar";
import { getGamificationStats, dailyCheckIn, GamificationData } from "@/lib/gamification";

export function DashboardHeader() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const { toggleSidebar } = useSidebar();
  const [gamification, setGamification] = useState<GamificationData | null>(null);
  const [isCheckingIn, setIsCheckingIn] = useState(false);

  useEffect(() => {
    if (!user) return;
    getGamificationStats(user.token)
      .then(setGamification)
      .catch(() => {});
  }, [user]);

  const handleCheckIn = async () => {
    if (!user || isCheckingIn) return;
    setIsCheckingIn(true);
    try {
      await dailyCheckIn(user.token);
      const fresh = await getGamificationStats(user.token);
      setGamification(fresh);
    } catch {
      // silently ignore
    } finally {
      setIsCheckingIn(false);
    }
  };

  return (
    <header className="border-b border-border/40 bg-background/80 backdrop-blur-xl sticky top-0 z-40">
      <div className="flex items-center justify-between h-16 px-4 sm:px-6">
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleSidebar}
            aria-label="Toggle sidebar"
            className="rounded-xl hover:bg-accent/10 md:hidden"
          >
            <PanelLeft className="h-5 w-5" />
          </Button>
          <div className="md:hidden flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg gradient-brand flex items-center justify-center shadow-md shadow-blue-500/20">
              <GraduationCap className="h-4 w-4 text-white" />
            </div>
            <span className="font-extrabold gradient-text">AgentTube</span>
          </div>

          {gamification && (
            <div className="hidden md:flex items-center gap-2 ml-2">
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/8 border border-primary/15">
                <Zap className="h-3.5 w-3.5 text-primary" />
                <span className="text-xs font-bold text-primary">
                  Level {gamification.level}
                </span>
                <span className="text-[10px] text-muted-foreground">
                  {gamification.xp.toLocaleString()} XP
                </span>
              </div>
              {!gamification.checkedInToday && (
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-full gap-1.5 border-orange-200 dark:border-orange-800 text-orange-600 dark:text-orange-400 hover:bg-orange-50 dark:hover:bg-orange-950/30"
                  onClick={handleCheckIn}
                  disabled={isCheckingIn}
                >
                  <Flame className="h-3.5 w-3.5" />
                  {isCheckingIn ? "..." : "Check In"}
                </Button>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="hidden sm:flex rounded-full gap-1.5"
            onClick={() => router.push("/chat")}
          >
            <Sparkles className="h-3.5 w-3.5" /> AI Chat
          </Button>

          <Button
            variant="ghost"
            size="icon"
            className="relative rounded-full hover:bg-accent/10"
            aria-label="Notifications"
          >
            <Bell className="h-5 w-5 text-muted-foreground" />
            <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-primary animate-pulse" />
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="rounded-full flex items-center gap-2 hover:bg-accent/10 px-1.5"
              >
                <div className="w-9 h-9 rounded-full gradient-brand flex items-center justify-center shadow-md shadow-blue-500/20">
                  <span className="text-white font-bold text-sm">
                    {user?.name?.charAt(0)?.toUpperCase() || "U"}
                  </span>
                </div>
                <div className="hidden lg:block text-left">
                  <p className="text-sm font-semibold text-foreground leading-tight">
                    {user?.name || "User"}
                  </p>
                  <p className="text-[10px] text-muted-foreground leading-tight truncate max-w-[10rem]">
                    {user?.email || ""}
                  </p>
                </div>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 rounded-xl glass border-border/40 p-1">
              <DropdownMenuLabel className="font-bold">My Account</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => router.push("/profile")}
                className="rounded-lg cursor-pointer"
              >
                <User className="mr-2 h-4 w-4" />
                Profile
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => router.push("/settings")}
                className="rounded-lg cursor-pointer"
              >
                <Settings className="mr-2 h-4 w-4" />
                Settings
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={logout}
                className="rounded-lg text-destructive focus:text-destructive cursor-pointer"
              >
                <LogOut className="mr-2 h-4 w-4" />
                Log out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
