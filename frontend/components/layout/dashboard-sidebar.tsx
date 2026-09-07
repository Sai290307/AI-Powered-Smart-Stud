/* Hallmark · sidebar — quiet Linear-style rail, accent active pill, tokens locked */
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Library,
  CalendarClock,
  MessageSquare,
  Trophy,
  Activity,
  Settings,
  GraduationCap,
  LogOut,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";

const PRIMARY = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "My Library", href: "/documents", icon: Library },
  { name: "Review", href: "/review", icon: CalendarClock },
  { name: "AI Tutor", href: "/chat", icon: MessageSquare },
];

const GROWTH = [
  { name: "Progress", href: "/progress", icon: Activity },
  { name: "Game Hub", href: "/gamehub", icon: Trophy },
];

const SECONDARY = [{ name: "Settings", href: "/settings", icon: Settings }];

export function DashboardSidebar({ collapsed }: { collapsed?: boolean }) {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(href + "/");

  const NavRow = ({
    item,
    href,
    icon: Icon,
  }: {
    item: string;
    href: string;
    icon: typeof LayoutDashboard;
  }) => {
    const active = isActive(href);
    return (
      <Link
        key={href}
        href={href}
        aria-current={active ? "page" : undefined}
        aria-label={collapsed ? item : undefined}
        title={collapsed ? item : undefined}
        className={cn(
          "group flex items-center gap-3 rounded-lg px-3 py-2 text-[13px] font-medium transition-colors",
          collapsed && "justify-center px-0",
          active
            ? "bg-secondary text-foreground"
            : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
        )}
      >
        <Icon
          className={cn(
            "h-4 w-4 shrink-0",
            active ? "text-primary" : "text-muted-foreground group-hover:text-foreground",
          )}
        />
        {!collapsed && <span className="whitespace-nowrap">{item}</span>}
        {!collapsed && active && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-primary" />}
      </Link>
    );
  };

  return (
    <aside
      className={cn(
        "fixed inset-y-0 left-0 z-40 hidden flex-col border-r border-sidebar-border bg-sidebar lg:flex",
        "transition-[width] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]",
        collapsed ? "w-[68px]" : "w-[240px]",
      )}
    >
      {/* Brand */}
      <Link
        href="/dashboard"
        className={cn("flex items-center gap-2.5 px-5 pb-5 pt-6", collapsed && "justify-center px-0")}
      >
        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <GraduationCap className="h-4 w-4" />
        </span>
        {!collapsed && (
          <span className="min-w-0">
            <span
              className="block text-[15px] font-bold leading-none tracking-tight"
              style={{ fontFamily: "var(--font-display)" }}
            >
              StudyAI
            </span>
          </span>
        )}
      </Link>

      {/* Nav */}
      <nav className={cn("flex-1 overflow-y-auto py-2", collapsed ? "space-y-6 px-2" : "space-y-6 px-3")}>
        <div className={collapsed ? "space-y-1" : "space-y-1"}>
          {PRIMARY.map((n) => (
            <NavRow key={n.href} item={n.name} href={n.href} icon={n.icon} />
          ))}
        </div>

        {!collapsed && (
          <>
            <div>
              <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/70">
                Growth
              </p>
              <div className="space-y-1">
                {GROWTH.map((n) => (
                  <NavRow key={n.href} item={n.name} href={n.href} icon={n.icon} />
                ))}
              </div>
            </div>

            <div className="pt-1">
              {SECONDARY.map((n) => (
                <NavRow key={n.href} item={n.name} href={n.href} icon={n.icon} />
              ))}
            </div>
          </>
        )}

        {collapsed && (
          <div className="space-y-1">
            {[...GROWTH, ...SECONDARY].map((n) => (
              <NavRow key={n.href} item={n.name} href={n.href} icon={n.icon} />
            ))}
          </div>
        )}

        {/* Upgrade card */}
        {collapsed ? (
          <Link
            href="/settings"
            title="Upgrade to Pro"
            aria-label="Upgrade to Pro"
            className="mt-4 flex items-center justify-center rounded-xl border border-border bg-background p-2.5 transition-colors hover:bg-sidebar-accent"
          >
            <Sparkles className="h-4 w-4 text-primary" />
          </Link>
        ) : (
          <div className="mt-4 rounded-xl border border-border bg-background p-3.5">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" />
              <p className="text-sm font-semibold">Upgrade to Pro</p>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Unlimited docs, advanced AI summaries and export.
            </p>
            <Link
              href="/settings"
              className="mt-3 inline-flex w-full items-center justify-center rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90"
            >
              View plans
            </Link>
          </div>
        )}
      </nav>

      {/* User card */}
      <div className="border-t border-sidebar-border p-3">
        <div
          className={cn(
            "flex items-center rounded-lg px-2 py-1.5",
            collapsed ? "justify-center px-0" : "gap-2.5",
          )}
        >
          {collapsed ? (
            <button
              onClick={logout}
              title={`${user?.name || "Learner"} · Sign out`}
              aria-label="Sign out"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-sm font-bold text-primary transition-colors hover:bg-destructive/10 hover:text-destructive cursor-pointer"
            >
              {user?.name?.charAt(0)?.toUpperCase() || "U"}
            </button>
          ) : (
            <>
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-sm font-bold text-primary">
                {user?.name?.charAt(0)?.toUpperCase() || "U"}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold leading-tight">
                  {user?.name || "Learner"}
                </p>
                <p className="truncate text-[11px] text-muted-foreground">
                  Free plan
                </p>
              </div>
              <button
                onClick={logout}
                aria-label="Sign out"
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          )}
        </div>
      </div>
    </aside>
  );
}