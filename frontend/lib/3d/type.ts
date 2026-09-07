/* Shared types for the interactive 3D learning feature. */
import type { ReactNode } from "react";

/** One selectable educational part of a model, mapped from a mesh/node name. */
export interface ModelPart {
  /** Stable id (partId). Should map to meaningful educational parts. */
  id: string;
  /** One or more mesh / node names (case-insensitive substrings) that identify this part. */
  meshNames: string[];
  /** Human-readable name shown in the info panel. */
  displayName: string;
  /** Short educational explanation shown in the info panel. */
  description: string;
  /** Optional accent color used for the selection highlight. */
  color?: string;
}

/** Configuration for one educational 3D model. */
export interface Model3D {
  /** Stable model id. */
  id: string;
  /** Title shown in the UI. */
  title: string;
  /** One-line description. */
  description: string;
  /** Path (relative to public/, e.g. "/models/brain.glb") or absolute URL. */
  modelPath: string;
  /** Initial camera position. */
  cameraPosition: [number, number, number];
  /** Uniform scale applied to the loaded model. */
  defaultScale: number;
  /** Optional rotation applied to the model on load. */
  defaultRotation?: [number, number, number];
  /** Optional material tint applied to the whole model. */
  tint?: string;
  /** Optional subject keywords used to match this model to a document's topic. */
  keywords?: string[];
  /** Selectable parts. May be empty to indicate a non-interactive model. */
  parts: ModelPart[];
}

/** Resolved selection state handed to the info panel. */
export interface PartSelection {
  part: ModelPart | null;
  /** Raw mesh name that was hit (useful for developer logging / future AI mapping). */
  hitName?: string;
}

/** Renders children only on the client (avoids R3F SSR issues). */
export interface ClientOnlyProps {
  children: ReactNode;
}
