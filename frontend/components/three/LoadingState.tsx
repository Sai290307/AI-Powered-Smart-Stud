"use client";

import { Loader2 } from "lucide-react";

export function LoadingState({ label = "Loading 3D model…" }: { label?: string }) {
  return (
    <div className="flex h-full min-h-[320px] flex-col items-center justify-center gap-3 text-center">
      <Loader2 className="h-7 w-7 animate-spin text-primary" />
      <p className="mono text-xs font-bold uppercase tracking-widest text-muted-foreground">{label}</p>
    </div>
  );
}
