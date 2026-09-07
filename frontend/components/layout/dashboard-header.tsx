/* Hallmark · pre-emit critique: P5 H5 E5 S5 R5 V5
 * Genre: atmospheric · Header: floating glass command bar (distinct from prior inset ledger bar)
 * Nav archetype: N13 inline ⌘K-pill · glass finish
 */
"use client";

import { useEffect, useState } from "react";
import {
  Bell,
  LogOut,
  Settings,
  User,
  Flame,
  Sparkles,
  Search,
  Command,
  Plus,
  PanelLeftClose,
  PanelLeftOpen,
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
import { getGamificationStats, dailyCheckIn, GamificationData } from "@/lib/gamification";
import { ThemeToggle } from "@/components/ui/theme-toggle";

export function DashboardHeader({
  collapsed = false,
  onToggleCollapse,
}: {
  collapsed?: boolean;
  onToggleCollapse?: () => void;
}) {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [gamification, setGamification] = useState<GamificationData | null>(null);
  const [isCheckingIn, setIsCheckingIn] = useState(false);

  useEffect(() => {
    if (!user) return;
    getGamificationStats(user.token).then(setGamification).catch(() => {});
  }, [user]);

  const handleCheckIn = async () => {
    if (!user || isCheckingIn) return;
    setIsCheckingIn(true);
    try {
      await dailyCheckIn(user.token);
      const fresh = await getGamificationStats(user.token);
      setGamification(fresh);
    } catch {
      // ignore
    } finally {
      setIsCheckingIn(false);
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/80 px-4 backdrop-blur-xl lg:px-8">
      <div className="flex h-14 items-center justify-between gap-3">
        {/* left cluster */}
        <div className="flex min-w-0 items-center gap-3">
          {/* collapse toggle */}
          {onToggleCollapse && (
            <button
              onClick={onToggleCollapse}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              aria-expanded={!collapsed}
              className="hidden h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground lg:inline-flex cursor-pointer"
            >
              {collapsed ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </button>
          )}

          {/* search pill */}
          <button
            onClick={() => router.push("/documents")}
            className="group flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground cursor-pointer"
            aria-label="Search documents"
          >
            <Search className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Search docs, quizzes…</span>
            <span className="ml-2 hidden items-center gap-1 rounded border border-border bg-background px-1.5 py-0.5 mono text-[11px] text-muted-foreground lg:inline-flex">
              <Command className="h-3 w-3" /> K
            </span>
          </button>

          {gamification && (
            <div className="hidden items-center gap-2 lg:flex">
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-semibold">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                <span className="mono">Lv {gamification.level}</span>
                <span className="mono text-primary">{gamification.xp.toLocaleString()} XP</span>
              </span>
              {!gamification.checkedInToday && (
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 rounded-lg gap-1 text-amber-600"
                  onClick={handleCheckIn}
                  disabled={isCheckingIn}
                >
                  <Flame className="h-3.5 w-3.5" />
                  {isCheckingIn ? "…" : "Check in"}
                </Button>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <Button variant="ghost" size="sm" className="hidden h-9 rounded-lg gap-1.5 sm:inline-flex" onClick={() => router.push("/chat")}>
            <Sparkles className="h-4 w-4 text-primary" /> <span className="hidden lg:inline">Ask AI</span>
          </Button>

          <Button size="sm" className="h-9 rounded-lg gap-1.5" onClick={() => router.push("/documents")}>
            <Plus className="h-4 w-4" /> <span className="hidden sm:inline">Upload</span>
          </Button>

          <Button variant="ghost" size="icon" className="relative h-9 w-9" aria-label="Notifications">
            <Bell className="h-4 w-4 text-muted-foreground" />
            <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-primary" />
          </Button>

          <ThemeToggle />

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="ml-1 flex items-center gap-2 rounded-lg border border-border bg-card p-1 pr-2.5 transition-colors hover:bg-secondary cursor-pointer">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-primary text-xs font-bold text-primary-foreground">
                  {user?.name?.charAt(0)?.toUpperCase() || "U"}
                </span>
                <span className="hidden text-left sm:block">
                  <span className="block text-xs font-semibold leading-none">{user?.name || "User"}</span>
                  <span className="block mono text-[10px] text-muted-foreground leading-none mt-0.5">{gamification ? `Lv ${gamification.level}` : "Free plan"}</span>
                </span>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 rounded-xl p-1">
              <DropdownMenuLabel className="mono text-xs">Account</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => router.push("/profile")} className="cursor-pointer">
                <User className="mr-2 h-4 w-4" /> Profile
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => router.push("/settings")} className="cursor-pointer">
                <Settings className="mr-2 h-4 w-4" /> Settings
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={logout} className="cursor-pointer text-destructive focus:text-destructive">
                <LogOut className="mr-2 h-4 w-4" /> Log out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
