"use client";

import { Maximize, Minimize, Plus, RotateCcw, Minus } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface CameraActions {
  reset: () => void;
  zoomIn: () => void;
  zoomOut: () => void;
}

/**
 * Floating control buttons overlaid on the 3D canvas. Includes reset, zoom
 * and fullscreen toggles. Receives camera actions as callbacks so it stays
 * decoupled from the Three.js scene.
 */
export function ModelControls({
  actions,
  isFullscreen,
  onToggleFullscreen,
}: {
  actions: CameraActions;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
}) {
  return (
    <div className="pointer-events-none absolute right-3 top-3 z-10 flex flex-col gap-1.5">
      <div className="pointer-events-auto glass flex flex-col gap-1 rounded-2xl p-1">
        <button
          type="button"
          onClick={actions.zoomIn}
          aria-label="Zoom in"
          className="inline-flex h-8 w-8 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-white/10 hover:text-foreground dark:hover:bg-white/10 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={actions.reset}
          aria-label="Reset view"
          className="inline-flex h-8 w-8 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-white/10 hover:text-foreground dark:hover:bg-white/10 cursor-pointer"
        >
          <RotateCcw className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={actions.zoomOut}
          aria-label="Zoom out"
          className="inline-flex h-8 w-8 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-white/10 hover:text-foreground dark:hover:bg-white/10 cursor-pointer"
        >
          <Minus className="h-4 w-4" />
        </button>
      </div>

      <div className="pointer-events-auto glass rounded-2xl p-1">
        <button
          type="button"
          onClick={onToggleFullscreen}
          aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
          className="inline-flex h-8 w-8 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-white/10 hover:text-foreground dark:hover:bg-white/10 cursor-pointer"
        >
          {isFullscreen ? <Minimize className="h-4 w-4" /> : <Maximize className="h-4 w-4" />}
        </button>
      </div>
    </div>
  );
}
