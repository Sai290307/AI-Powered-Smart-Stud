/* Utilities for mesh traversal, part-matching and developer diagnostics. */
import * as THREE from "three";
import type { Model3D, ModelPart } from "./type";

/** Name used when a mesh has no name (fallback). */
const UNNAMED = "(unnamed)";

function normalize(value: string): string {
  return value.toLowerCase().replace(/[\s_-]+/g, "");
}

/**
 * Walk a loaded object and collect every mesh name (deduped, in order).
 * Used to surface the available mesh names to developers so they can
 * configure `ModelPart.meshNames` for a given GLB.
 */
export function collectMeshNames(root: THREE.Object3D): string[] {
  const names = new Set<string>();
  root.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      names.add(child.name?.trim() || UNNAMED);
    }
  });
  return Array.from(names);
}

/**
 * Match a mesh/group name against a model's parts. Matching is a
 * case-insensitive substring test on both the raw and normalized names so
 * that "Frontal_Lobe" and "frontal lobe" both map to "frontal-lobe".
 */
export function matchPartByName(
  name: string | undefined,
  model: Model3D,
): ModelPart | null {
  if (!name) return null;
  const raw = name.trim();
  const norm = normalize(raw);
  if (!raw || raw === UNNAMED) return null;
  for (const part of model.parts) {
    for (const meshName of part.meshNames) {
      const target = normalize(meshName);
      if (norm.includes(target) || raw.toLowerCase().includes(meshName.toLowerCase())) {
        return part;
      }
    }
  }
  return null;
}

/**
 * Log the mesh names present in a loaded model to the console so developers
 * can configure part mappings. Produces no UI output.
 */
export function logAvailableMeshNames(modelTitle: string, root: THREE.Object3D): void {
  const names = collectMeshNames(root);
  console.info(
    `[3D Learning] Model "${modelTitle}" exposes ${names.length} mesh name(s):`,
    names,
  );
}

/** Whether WebGL is available in this browser. */
export function isWebGLAvailable(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext("webgl2") || canvas.getContext("webgl"))
    );
  } catch {
    return false;
  }
}
