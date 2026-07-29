"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { Sparkles, Zap } from "lucide-react";

interface LevelBadgeProps {
  level: number;
  xp: number;
  xpProgress: {
    currentXP: number;
    requiredXP: number;
    progress: number;
  };
  className?: string;
  compact?: boolean;
}

export function LevelBadge({
  level,
  xp,
  xpProgress,
  className,
  compact,
}: LevelBadgeProps) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className="relative">
        <div className="w-8 h-8 rounded-lg gradient-brand flex items-center justify-center shadow-sm">
          <span className="text-white font-bold text-xs">{level}</span>
        </div>
        <div className="absolute -top-1 -right-1">
          <Sparkles className="w-3 h-3 text-yellow-400" />
        </div>
      </div>
      {!compact && (
        <div className="min-w-0">
          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
            Level {level}
          </p>
          <div className="flex items-center gap-1.5">
            <div className="w-16 h-1.5 rounded-full bg-muted overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${xpProgress.progress * 100}%` }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-400"
              />
            </div>
            <span className="text-[10px] text-muted-foreground">
              {xpProgress.currentXP}/{xpProgress.requiredXP}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

export function StreakDisplay({
  streak,
  className,
}: {
  streak: number;
  className?: string;
}) {
  return (
    <div className={cn("flex items-center gap-1.5", className)}>
      <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-orange-50 dark:bg-orange-950/30 border border-orange-200 dark:border-orange-800/30">
        <Zap className="w-3.5 h-3.5 text-orange-500" />
        <span className="text-xs font-bold text-orange-600 dark:text-orange-400">
          {streak} day{streak !== 1 ? "s" : ""}
        </span>
      </div>
    </div>
  );
}
