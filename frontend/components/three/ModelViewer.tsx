"use client";

import { useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import type { ModelPart } from "@/lib/3d/type";
import { getModel } from "@/lib/3d/modelMetadata";
import { isWebGLAvailable } from "@/lib/3d/meshUtils";
import { ModelScene, type SceneHandle } from "./ModelScene";
import { ModelControls, type CameraActions } from "./ModelControls";
import { PartInfoPanel } from "./PartInfoPanel";
import { ErrorState } from "./ErrorState";
import { LoadingState } from "./LoadingState";
import { ErrorBoundary } from "./ErrorBoundary";
import { ModelLoaderOverlay } from "./ModelLoaderOverlay";

/**
 * Interactive 3D learning viewer for one educational model.
 *
 * Loads a GLB/GLTF, renders it with orbit controls, supports click-based part
 * selection + highlight, reset/zoom/fullscreen, and shows a part info panel.
 * Intended to be mounted lazily (next/dynamic, ssr:false).
 */
export function ModelViewer({
  modelId,
  className = "",
}: {
  modelId: string;
  className?: string;
}) {
  const model = getModel(modelId);
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<SceneHandle>(null);
  const [webglOk, setWebglOk] = useState<boolean | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [selected, setSelected] = useState<ModelPart | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    setWebglOk(isWebGLAvailable());
  }, []);

  useEffect(() => {
    setSelected(null);
    setLoadError(false);
  }, [modelId]);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else {
      void containerRef.current.requestFullscreen?.();
    }
  };

  if (!model) {
    return (
      <ErrorState
        title="Unknown model"
        message={`No educational model registered with id "${modelId}".`}
        icon="box"
      />
    );
  }

  if (webglOk === false) {
    return (
      <ErrorState
        title="3D not supported"
        message="WebGL is unavailable in this browser, so 3D models can't be rendered."
        icon="webgl"
      />
    );
  }

  const cameraActions: CameraActions = {
    reset: () => sceneRef.current?.reset(),
    zoomIn: () => sceneRef.current?.zoomIn(),
    zoomOut: () => sceneRef.current?.zoomOut(),
  };

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden rounded-3xl border border-white/10 bg-black/20 dark:border-white/10 dark:bg-black/40 ${className}`}
      style={{ aspectRatio: "4 / 3", minHeight: 360 }}
    >
      {webglOk === null && <LoadingState />}

      {webglOk === true && !loadError && (
        <ErrorBoundary onError={() => setLoadError(true)}>
          <Canvas
            onPointerMissed={() => setSelected(null)}
            onCreated={({ camera }) => {
              camera.position.set(...model.cameraPosition);
              camera.lookAt(0, 0, 0);
            }}
            dpr={[1, Math.min(2, typeof window !== "undefined" ? window.devicePixelRatio : 2)]}
            gl={{ antialias: true, alpha: true }}
            style={{ background: "transparent" }}
            camera={{ fov: 50 }}
          >
            <ModelScene
              ref={sceneRef}
              model={model}
              selected={selected}
              onSelect={(part) => setSelected(part)}
            />
          </Canvas>
          <ModelLoaderOverlay />
        </ErrorBoundary>
      )}

      {loadError && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-background/80">
          <ErrorState
            title="Couldn't load the model"
            message="The 3D file is missing or invalid. Check /public/models and the model path."
            icon="box"
            action={
              <button
                type="button"
                onClick={() => setLoadError(false)}
                className="mt-1 rounded-full border border-border/50 bg-background/50 px-3 py-1.5 text-xs font-semibold hover:bg-accent/10"
              >
                Reload
              </button>
            }
          />
        </div>
      )}

      <ModelControls
        actions={cameraActions}
        isFullscreen={isFullscreen}
        onToggleFullscreen={toggleFullscreen}
      />

      {/* Info panel overlay — docked to the bottom, never blocking the model fully. */}
      <div className="absolute inset-x-3 bottom-3">
        <PartInfoPanel part={selected} onClear={() => setSelected(null)} />
      </div>
    </div>
  );
}
