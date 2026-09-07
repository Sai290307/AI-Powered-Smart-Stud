"use client";

import { useEffect, useMemo, useRef, useImperativeHandle, forwardRef } from "react";
import * as THREE from "three";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { useGLTF, OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import type { Model3D, ModelPart } from "@/lib/3d/type";
import { matchPartByName, logAvailableMeshNames } from "@/lib/3d/meshUtils";

export interface SceneHandle {
  zoomIn: () => void;
  zoomOut: () => void;
  reset: () => void;
}

interface ModelSceneProps {
  model: Model3D;
  selected: ModelPart | null;
  onSelect: (part: ModelPart | null, hitName?: string) => void;
}

/* Track original materials so highlighting never permanently damages them. */
const originalMaterials = new Map<THREE.Object3D, THREE.Material | THREE.Material[]>();

function highlightMesh(mesh: THREE.Mesh) {
  const current = mesh.material as THREE.Material;
  if (Array.isArray(current)) return;
  if (!originalMaterials.has(mesh)) {
    originalMaterials.set(mesh, current);
  }
  const clone = current.clone();
  if ((clone as THREE.MeshStandardMaterial).emissive) {
    const std = clone as THREE.MeshStandardMaterial;
    const originalEmissive = (current as THREE.MeshStandardMaterial).emissive?.clone() || new THREE.Color();
    std.emissive.copy(originalEmissive).lerp(new THREE.Color("#7C3AED"), 0.55);
    std.emissiveIntensity = 0.6;
  }
  (clone as THREE.MeshStandardMaterial).color?.multiplyScalar(1.1);
  mesh.material = clone;
}

function clearHighlight(mesh: THREE.Mesh) {
  const original = originalMaterials.get(mesh);
  if (original && !Array.isArray(original)) {
    mesh.material = original;
  }
  originalMaterials.delete(mesh);
}

const ModelScene = forwardRef<SceneHandle, ModelSceneProps>(function ModelScene(
  { model, selected, onSelect },
  ref,
) {
  const { camera } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const controlsRef = useRef<OrbitControlsImpl | null>(null);

  const gltf = useGLTF(model.modelPath);

  // Log + dispose anything when the model changes.
  useEffect(() => {
    logAvailableMeshNames(model.title, gltf.scene);
    return () => {
      originalMaterials.clear();
    };
  }, [gltf, model.title]);

  const maxDistance = useMemo(() => model.defaultScale * 4 + 2, [model.defaultScale]);

  // Collect meshes once so selection lookup and highlight restoration are cheap.
  const meshList = useMemo(() => {
    const list: THREE.Mesh[] = [];
    gltf.scene.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) list.push(child as THREE.Mesh);
    });
    return list;
  }, [gltf]);

  // Handle selected-part changes from outside (e.g. highlight on mount).
  useEffect(() => {
    meshList.forEach((mesh) => clearHighlight(mesh));
    if (selected) {
      meshList.forEach((mesh) => {
        if (matchPartByName(mesh.name, model)) highlightMesh(mesh);
      });
    }
    return () => {
      meshList.forEach((mesh) => clearHighlight(mesh));
    };
  }, [selected, meshList, model]);

  // Smooth auto-rotate until the user interacts, then stop.
  const interacted = useRef(false);
  useFrame(() => {
    if (interacted.current || !controlsRef.current) return;
    controlsRef.current.autoRotate = true;
    controlsRef.current.autoRotateSpeed = 1.2;
  });

  useImperativeHandle(ref, () => ({
    zoomIn() {
      controlsRef.current?.dollyIn(1.2);
    },
    zoomOut() {
      controlsRef.current?.dollyOut(1.2);
    },
    reset() {
      const controls = controlsRef.current;
      if (!controls) return;
      controls.target.set(0, 0, 0);
      camera.position.set(...model.cameraPosition);
      camera.near = 0.1;
      camera.far = 100;
      camera.updateProjectionMatrix();
      controls.update();
    },
  }));

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    if (!e.object) return;
    const mesh = e.object as THREE.Mesh;
    const part = matchPartByName(mesh.name, model);
    onSelect(part, mesh.name || "(unnamed)");
  };

  return (
    <>
      <ambientLight intensity={0.7} />
      <directionalLight position={[6, 8, 6]} intensity={1.2} color="#ffffff" />
      <directionalLight position={[-6, -4, -6]} intensity={0.5} color="#7C3AED" />
      <pointLight position={[0, 3, 4]} intensity={0.6} color="#0891B2" />

      <group ref={groupRef} position={[0, -0.3, 0]}>
        <primitive
          object={gltf.scene}
          scale={model.defaultScale}
          rotation={model.defaultRotation}
          onClick={handleClick}
        />
      </group>

      <OrbitControls
        ref={controlsRef}
        makeDefault
        enablePan={false}
        minDistance={model.defaultScale}
        maxDistance={maxDistance}
        onStart={() => {
          interacted.current = true;
          if (controlsRef.current) controlsRef.current.autoRotate = false;
        }}
      />
    </>
  );
});

export { ModelScene };
