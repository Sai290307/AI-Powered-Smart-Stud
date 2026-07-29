"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Brain,
  LayoutDashboard,
  FileText,
  Settings,
  LogOut,
  BookOpen,
  PlusCircle,
  Zap,
  GraduationCap,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";

export function DashboardSidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const navItems = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "My Library", href: "/documents", icon: FileText },
    { name: "Progress", href: "/progress", icon: BookOpen },
    { name: "Game Hub", href: "/gamehub", icon: Zap },
    { name: "Settings", href: "/settings", icon: Settings },
  ];

  const handleLogout = () => {
    logout();
  };

  return (
    <Sidebar
      collapsible="icon"
      className="border-r border-border/30 bg-sidebar backdrop-blur-xl shadow-lg"
    >
      {/* Header */}
      <SidebarHeader className="h-20 flex items-center px-4 pt-5">
        <Link
          href="/dashboard"
          className="flex items-center gap-3 overflow-hidden group"
        >
          <div className="w-10 h-10 rounded-xl gradient-brand flex items-center justify-center shadow-lg shadow-blue-500/20 group-hover:scale-110 transition-all duration-500">
            <GraduationCap className="h-5 w-5 text-white" />
          </div>
          <span className="font-extrabold text-xl gradient-text group-data-[collapsible=icon]:hidden">
            AgentTube
          </span>
        </Link>
      </SidebarHeader>

      <SidebarContent className="px-3 pt-6">
        {/* Main Navigation */}
        <SidebarGroup>
          <SidebarGroupLabel className="group-data-[collapsible=icon]:hidden text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60 px-2 mb-3">
            Workspace
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-1.5">
              {navItems.map((item) => {
                const isActive =
                  pathname === item.href ||
                  pathname.startsWith(item.href + "/");
                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive}
                      tooltip={item.name}
                      className={cn(
                        "rounded-xl h-11 px-3 transition-all duration-300",
                        isActive
                          ? "bg-primary/10 text-primary shadow-sm border border-primary/10"
                          : "text-muted-foreground hover:bg-accent/10 hover:text-foreground",
                      )}
                    >
                      <Link
                        href={item.href}
                        className="flex items-center gap-3"
                      >
                        <item.icon
                          className={cn(
                            "h-5 w-5 shrink-0",
                            isActive ? "text-primary" : "text-muted-foreground",
                          )}
                        />
                        <span className="font-semibold text-sm">
                          {item.name}
                        </span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* User Info */}
        <SidebarGroup className="px-2 mt-4 group-data-[collapsible=icon]:hidden">
          <div className="glass rounded-xl p-3 border border-border/30">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg gradient-brand flex items-center justify-center text-white font-bold text-sm shrink-0">
                {user?.name?.charAt(0)?.toUpperCase() || "U"}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-foreground truncate">
                  {user?.name || "User"}
                </p>
                <p className="text-[10px] text-muted-foreground truncate">
                  {user?.email || ""}
                </p>
              </div>
            </div>
          </div>
        </SidebarGroup>

        {/* Go Pro Section */}
        <SidebarGroup className="mt-3 px-2 group-data-[collapsible=icon]:hidden">
          <div className="relative rounded-xl p-4 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-cyan-500/10" />
            <div className="relative z-10 space-y-3">
              <div className="flex items-center gap-2">
                <Zap className="h-4 w-4 text-primary" />
                <p className="text-xs font-bold text-primary uppercase tracking-widest">
                  Go Pro
                </p>
              </div>
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                Unlock unlimited documents and advanced AI insights.
              </p>
              <Button
                size="sm"
                className="w-full gradient-brand text-white rounded-lg font-bold text-xs uppercase shadow-lg shadow-blue-500/20"
              >
                Upgrade Now
              </Button>
            </div>
          </div>
        </SidebarGroup>
      </SidebarContent>

      {/* Footer */}
      <SidebarFooter className="p-3 group-data-[collapsible=icon]:p-2 border-t border-border/30 space-y-2">
        {/* Logout */}
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-xl h-11 px-3 transition-all flex items-center gap-3"
              tooltip="Sign Out"
              onClick={handleLogout}
            >
              <LogOut className="h-5 w-5 shrink-0" />
              <span className="font-semibold text-sm">Sign Out</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>

        {/* AI Chat Button */}
        <Link href="/chat">
          <Button className="w-full gradient-brand text-white gap-2 rounded-xl h-11 group-data-[collapsible=icon]:aspect-square group-data-[collapsible=icon]:p-0 shadow-lg shadow-blue-500/20">
            <PlusCircle className="h-5 w-5 shrink-0" />
            <span className="group-data-[collapsible=icon]:hidden font-bold uppercase tracking-widest text-xs">
              AI Chat
            </span>
          </Button>
        </Link>
        <Link href="/gamehub">
          <Button className="w-full bg-gradient-to-r from-orange-500 to-amber-500 text-white gap-2 rounded-xl h-11 group-data-[collapsible=icon]:aspect-square group-data-[collapsible=icon]:p-0 shadow-lg shadow-orange-500/20">
            <Zap className="h-5 w-5 shrink-0" />
            <span className="group-data-[collapsible=icon]:hidden font-bold uppercase tracking-widest text-xs">
              Game Hub
            </span>
          </Button>
        </Link>
      </SidebarFooter>
    </Sidebar>
  );
}
