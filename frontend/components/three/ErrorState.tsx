"use client";

import { AlertTriangle, Box, MonitorX } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ReactNode } from "react";

export function ErrorState({
  title,
  message,
  action,
  icon = "alert",
}: {
  title: string;
  message: string;
  action?: ReactNode;
  icon?: "alert" | "box" | "webgl";
}) {
  const Icon = icon === "box" ? Box : icon === "webgl" ? MonitorX : AlertTriangle;
  return (
    <div className="flex h-full min-h-[320px] flex-col items-center justify-center gap-3 px-6 text-center">
      <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/5 dark:border-white/10 dark:bg-white/5">
        <Icon className="h-6 w-6 text-muted-foreground" />
      </div>
      <p className="text-sm font-semibold">{title}</p>
      <p className="max-w-sm text-xs text-muted-foreground">{message}</p>
      {action}
    </div>
  );
}

/** Reusable reload button for the viewer. */
export function RetryButton({ onClick }: { onClick: () => void }) {
  return (
    <Button variant="outline" size="sm" className="rounded-full" onClick={onClick}>
      Try again
    </Button>
  );
}
