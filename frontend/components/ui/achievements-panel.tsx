"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { Award, Lock } from "lucide-react";
import { AchievementDef } from "@/lib/gamification";

interface AchievementsPanelProps {
  achievements: AchievementDef[];
  className?: string;
  compact?: boolean;
}

export function AchievementsPanel({
  achievements,
  className,
  compact,
}: AchievementsPanelProps) {
  if (!achievements || achievements.length === 0) return null;

  const unlocked = achievements.filter((a) => a.unlocked).length;
  const total = achievements.length;

  return (
    <div className={cn("space-y-3", className)}>
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-sm flex items-center gap-1.5">
          <Award className="w-4 h-4 text-primary" />
          Achievements
        </h3>
        <span className="text-xs text-muted-foreground">
          {unlocked}/{total}
        </span>
      </div>

      <div className="w-full h-1.5 rounded-full bg-muted overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${(unlocked / total) * 100}%` }}
          transition={{ duration: 0.5 }}
          className="h-full rounded-full bg-gradient-to-r from-yellow-400 to-orange-500"
        />
      </div>

      <div
        className={cn(
          "grid gap-2",
          compact ? "grid-cols-2" : "grid-cols-1 sm:grid-cols-2",
        )}
      >
        {(compact ? achievements.slice(0, 4) : achievements).map(
          (achievement, i) => (
            <motion.div
              key={achievement.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className={cn(
                "flex items-center gap-3 p-3 rounded-xl border transition-all",
                achievement.unlocked
                  ? "bg-gradient-to-br from-yellow-50 to-orange-50 dark:from-yellow-950/20 dark:to-orange-950/20 border-yellow-200 dark:border-yellow-800/30"
                  : "bg-muted/30 border-border/30 opacity-60",
              )}
            >
              <div className="text-xl">{achievement.icon}</div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-foreground truncate">
                  {achievement.title}
                </p>
                <p className="text-[10px] text-muted-foreground truncate">
                  {achievement.description}
                </p>
              </div>
              {!achievement.unlocked && (
                <Lock className="w-3 h-3 text-muted-foreground/50 shrink-0" />
              )}
            </motion.div>
          ),
        )}
      </div>
    </div>
  );
}
