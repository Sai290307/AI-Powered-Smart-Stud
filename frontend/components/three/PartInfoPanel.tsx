"use client";

import { MousePointer2, X } from "lucide-react";
import type { ModelPart } from "@/lib/3d/type";

/**
 * Floating info card showing the currently selected part (or a hint when
 * nothing is selected). Placed over the model canvas on desktop and docked
 * below it on mobile (not blocking the model).
 */
export function PartInfoPanel({
  part,
  onClear,
}: {
  part: ModelPart | null;
  onClear: () => void;
}) {
  if (!part) {
    return (
      <div className="glass rounded-2xl px-4 py-3">
        <p className="flex items-center gap-2 text-xs text-muted-foreground">
          <MousePointer2 className="h-3.5 w-3.5 shrink-0 text-primary" />
          Click a region of the model to explore it
        </p>
        <p className="mono mt-1 text-[11px] text-muted-foreground/70">
          Drag to rotate · Scroll / pinch to zoom
        </p>
      </div>
    );
  }

  return (
    <div
      key={part.id}
      className="glass-heavy animate-fade-in rounded-2xl p-4 shadow-[0_12px_40px_-16px_oklch(0.2_0.1_285/0.6)]"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className="inline-flex h-2.5 w-2.5 shrink-0 rounded-full"
            style={{ backgroundColor: part.color || "var(--primary)" }}
          />
          <h3 className="text-sm font-bold leading-tight" style={{ fontFamily: "var(--font-display)" }}>
            {part.displayName}
          </h3>
        </div>
        <button
          type="button"
          onClick={onClear}
          aria-label="Clear selection"
          className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-white/10 hover:text-foreground dark:hover:bg-white/10 cursor-pointer"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
      <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{part.description}</p>
    </div>
  );
}
