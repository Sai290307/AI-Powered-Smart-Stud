/* Hallmark · shell — collapsible sidebar + mobile bottom nav, tokens locked */
"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Library, CalendarClock, MessageSquare, Activity, Trophy } from "lucide-react";
import { cn } from "@/lib/utils";
import { DashboardSidebar } from "./dashboard-sidebar";
import { DashboardHeader } from "./dashboard-header";

const COLLAPSED_WIDTH = 68;
const EXPANDED_WIDTH = 240;

const MOBILE_NAV = [
  { name: "Home", href: "/dashboard", icon: LayoutDashboard },
  { name: "Library", href: "/documents", icon: Library },
  { name: "Review", href: "/review", icon: CalendarClock },
  { name: "Chat", href: "/chat", icon: MessageSquare },
  { name: "Progress", href: "/progress", icon: Activity },
  { name: "Game", href: "/gamehub", icon: Trophy },
];

export function DashboardShell({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");

  return (
    <div
      className="min-h-screen bg-background"
      style={{ ["--sidebar-w" as string]: `${collapsed ? COLLAPSED_WIDTH : EXPANDED_WIDTH}px` }}
    >
      <DashboardSidebar collapsed={collapsed} />
      <div className="transition-[padding] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] lg:pl-[var(--sidebar-w)]">
        <DashboardHeader collapsed={collapsed} onToggleCollapse={() => setCollapsed((c) => !c)} />
        <main className={`px-4 pb-24 lg:px-8 lg:pb-10 ${className ?? ""}`}>{children}</main>
      </div>

      {/* Mobile bottom nav */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/90 backdrop-blur-xl lg:hidden">
        <div className="mx-auto flex max-w-md items-center justify-around px-2 py-2">
          {MOBILE_NAV.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex flex-col items-center gap-1 rounded-lg px-3 py-1 text-[10px] font-medium transition-colors",
                  active ? "text-primary" : "text-muted-foreground"
                )}
              >
                <span className={cn("inline-flex h-8 w-8 items-center justify-center rounded-lg", active ? "bg-primary/10 text-primary" : "text-muted-foreground")}>
                  <item.icon className="h-4 w-4" />
                </span>
                {item.name}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
