"use client";

import { useProgress } from "@react-three/drei";
import { Loader2 } from "lucide-react";

/**
 * Spinner overlay shown while the GLB is being fetched/parsed. Uses drei's
 * global progress store so it works even as a sibling of the Canvas.
 */
export function ModelLoaderOverlay() {
  const { active, progress } = useProgress();
  if (!active || progress >= 100) return null;
  return (
    <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-background/50 backdrop-blur-sm">
      <Loader2 className="h-7 w-7 animate-spin text-primary" />
      <p className="mono text-xs font-bold uppercase tracking-widest text-muted-foreground">
        Loading 3D model{progress > 0 ? ` · ${Math.round(progress)}%` : "…"}
      </p>
    </div>
  );
}