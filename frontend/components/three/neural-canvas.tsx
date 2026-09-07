"use client";

import { useRef, useMemo, useEffect, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Float, Stars } from "@react-three/drei";
import * as THREE from "three";

/* ── Hidden shared hook for reduced-motion gating ── */
function useReducedMotion() {
  const [noMotion, setNoMotion] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setNoMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setNoMotion(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);
  return noMotion;
}

/* ── Knowledge graph backdrop (kept, but anchored to "learning") ── */
function KnowledgeGraph() {
  const groupRef = useRef<THREE.Group>(null);
  const noMotion = useReducedMotion();

  const nodes = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i < 60; i++) {
      pts.push(
        new THREE.Vector3(
          (Math.random() - 0.5) * 12,
          (Math.random() - 0.5) * 8,
          (Math.random() - 0.5) * 6
        )
      );
    }
    return pts;
  }, []);

  const edges = useMemo(() => {
    const lines: THREE.Line[] = [];
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        if (nodes[i].distanceTo(nodes[j]) < 2.5) {
          const geo = new THREE.BufferGeometry().setFromPoints([nodes[i], nodes[j]]);
          const mat = new THREE.LineBasicMaterial({
            color: "#7C3AED",
            transparent: true,
            opacity: 0.15,
          });
          lines.push(new THREE.Line(geo, mat));
        }
      }
    }
    return lines;
  }, [nodes]);

  useFrame((state) => {
    if (noMotion || !groupRef.current) return;
    groupRef.current.rotation.y = state.clock.elapsedTime * 0.02;
    groupRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.016) * 0.08;
  });

  return (
    <group ref={groupRef}>
      {nodes.map((pos, i) => (
        <Float key={i} speed={noMotion ? 0 : 1.2} rotationIntensity={0} floatIntensity={noMotion ? 0 : 0.2}>
          <mesh position={pos}>
            <sphereGeometry args={[0.05 + Math.random() * 0.03, 12, 12]} />
            <meshStandardMaterial
              color={i % 3 === 0 ? "#7C3AED" : i % 3 === 1 ? "#0891B2" : "#A78BFA"}
              emissive={i % 3 === 0 ? "#7C3AED" : "#0891B2"}
              emissiveIntensity={0.4}
              transparent
              opacity={0.7}
            />
          </mesh>
        </Float>
      ))}
      {edges.map((line, i) => (
        <primitive key={i} object={line} />
      ))}
    </group>
  );
}

/* ── Open book — pages slowly turn ── */
function OpenBook({ position }: { position: [number, number, number] }) {
  const coverRef = useRef<THREE.Group>(null);
  const leftPage = useRef<THREE.Mesh>(null);
  const rightPage = useRef<THREE.Mesh>(null);
  const noMotion = useReducedMotion();

  useFrame((state) => {
    if (noMotion) return;
    const t = state.clock.elapsedTime;
    if (coverRef.current) coverRef.current.rotation.x = Math.sin(t * 0.4) * 0.08;
    if (leftPage.current) leftPage.current.rotation.y = Math.PI * 0.4 + Math.sin(t * 0.6) * 0.15;
    if (rightPage.current) rightPage.current.rotation.y = -Math.PI * 0.4 - Math.sin(t * 0.6) * 0.15;
  });

  return (
    <group ref={coverRef} position={position}>
      {/* cover */}
      <mesh>
        <boxGeometry args={[0.8, 0.06, 0.5]} />
        <meshStandardMaterial color="#7C3AED" emissive="#7C3AED" emissiveIntensity={0.4} opacity={0.85} transparent />
      </mesh>
      {/* back cover */}
      <mesh position={[0, -0.28, 0]}>
        <boxGeometry args={[0.8, 0.03, 0.5]} />
        <meshStandardMaterial color="#1E1B4B" opacity={0.6} transparent />
      </mesh>
      {/* left page */}
      <mesh ref={leftPage} position={[-0.2, -0.11, 0]}>
        <boxGeometry args={[0.38, 0.02, 0.46]} />
        <meshStandardMaterial color="#F8FAFC" emissive="#0891B2" emissiveIntensity={0.08} opacity={0.9} transparent />
      </mesh>
      {/* right page */}
      <mesh ref={rightPage} position={[0.2, -0.11, 0]}>
        <boxGeometry args={[0.38, 0.02, 0.46]} />
        <meshStandardMaterial color="#F8FAFC" emissive="#0891B2" emissiveIntensity={0.08} opacity={0.9} transparent />
      </mesh>
    </group>
  );
}

/* ── Pencil — bobs and tilts like writing ── */
function Pencil({ position }: { position: [number, number, number] }) {
  const groupRef = useRef<THREE.Group>(null);
  const noMotion = useReducedMotion();

  useFrame((state) => {
    if (noMotion || !groupRef.current) return;
    const t = state.clock.elapsedTime;
    groupRef.current.position.y = position[1] + Math.sin(t * 0.8) * 0.08;
    groupRef.current.rotation.z = Math.sin(t * 0.5) * 0.12;
  });

  const bodyMat = new THREE.MeshStandardMaterial({ color: "#F59E0B", emissive: "#F59E0B", emissiveIntensity: 0.2 });

  return (
    <group ref={groupRef} position={position} rotation={[0.2, 0.3, -0.3]}>
      <mesh material={bodyMat}>
        <cylinderGeometry args={[0.05, 0.05, 0.5, 12]} />
      </mesh>
      {/* tip (wood) */}
      <mesh position={[0, 0.3, 0]} rotation={[0, 0, 0]}>
        <coneGeometry args={[0.05, 0.14, 12]} />
        <meshStandardMaterial color="#D97706" />
      </mesh>
      {/* graphite */}
      <mesh position={[0, 0.4, 0]}>
        <coneGeometry args={[0.02, 0.05, 8]} />
        <meshStandardMaterial color="#333333" />
      </mesh>
      {/* eraser */}
      <mesh position={[0, -0.3, 0]}>
        <cylinderGeometry args={[0.045, 0.045, 0.06, 12]} />
        <meshStandardMaterial color="#EC4899" emissive="#EC4899" emissiveIntensity={0.3} />
      </mesh>
      {/* ferrule */}
      <mesh position={[0, -0.28, 0]}>
        <cylinderGeometry args={[0.05, 0.05, 0.03, 12]} />
        <meshStandardMaterial color="#CBD5E1" />
      </mesh>
    </group>
  );
}

/* ── Graduation cap — floats and gently rocks ── */
function GradCap({ position }: { position: [number, number, number] }) {
  const groupRef = useRef<THREE.Group>(null);
  const noMotion = useReducedMotion();

  useFrame((state) => {
    if (noMotion || !groupRef.current) return;
    const t = state.clock.elapsedTime;
    groupRef.current.position.y = position[1] + Math.sin(t * 0.6) * 0.1;
    groupRef.current.rotation.z = Math.sin(t * 0.4) * 0.15;
    groupRef.current.rotation.x = Math.sin(t * 0.5) * 0.1;
  });

  return (
    <group ref={groupRef} position={position} rotation={[0.4, 0, -0.2]}>
      {/* board */}
      <mesh>
        <boxGeometry args={[0.55, 0.04, 0.55]} />
        <meshStandardMaterial color="#7C3AED" emissive="#7C3AED" emissiveIntensity={0.5} opacity={0.9} transparent />
      </mesh>
      {/* skull cap / base */}
      <mesh position={[0, -0.08, -0.06]}>
        <cylinderGeometry args={[0.14, 0.14, 0.1, 16]} />
        <meshStandardMaterial color="#5B21B6" emissive="#7C3AED" emissiveIntensity={0.3} />
      </mesh>
      {/* tassel */}
      <group position={[0.28, 0.02, 0.28]}>
        <mesh>
          <cylinderGeometry args={[0.01, 0.01, 0.2, 6]} />
          <meshStandardMaterial color="#F59E0B" />
        </mesh>
        <mesh position={[0, -0.1, 0]}>
          <boxGeometry args={[0.02, 0.04, 0.02]} />
          <meshStandardMaterial color="#F59E0B" />
        </mesh>
      </group>
    </group>
  );
}

/* ── Paper plane — glides on a loop ── */
function PaperPlane({ position }: { position: [number, number, number] }) {
  const groupRef = useRef<THREE.Group>(null);
  const noMotion = useReducedMotion();

  useFrame((state) => {
    if (noMotion || !groupRef.current) return;
    const t = state.clock.elapsedTime;
    groupRef.current.position.x = position[0] + Math.sin(t * 0.25) * 0.8;
    groupRef.current.position.y = position[1] + Math.cos(t * 0.25) * 0.4;
    groupRef.current.rotation.z = t * 0.4;
  });

  return (
    <group ref={groupRef} position={position} scale={0.6}>
      <mesh>
        <coneGeometry args={[0.15, 0.4, 3]} />
        <meshStandardMaterial
          color="#F8FAFC"
          emissive="#0891B2"
          emissiveIntensity={0.15}
          opacity={0.85}
          transparent
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}

/* ── Floating note / flashcard ── */
function Flashcard({ position, color }: { position: [number, number, number]; color: string }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const noMotion = useReducedMotion();

  useFrame((state) => {
    if (noMotion || !meshRef.current) return;
    meshRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.4) * 0.5;
    meshRef.current.rotation.x = Math.cos(state.clock.elapsedTime * 0.3) * 0.3;
  });

  return (
    <Float speed={noMotion ? 0 : 1.6} rotationIntensity={0} floatIntensity={noMotion ? 0 : 0.4}>
      <mesh ref={meshRef} position={position}>
        <boxGeometry args={[0.32, 0.22, 0.02]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.3} opacity={0.75} transparent />
      </mesh>
    </Float>
  );
}

function Scene() {
  const { camera } = useThree();

  useEffect(() => {
    camera.position.set(0, 0, 6);
  }, [camera]);

  return (
    <>
      <ambientLight intensity={0.35} />
      <pointLight position={[5, 5, 5]} intensity={0.8} color="#7C3AED" />
      <pointLight position={[-5, -3, 3]} intensity={0.5} color="#0891B2" />
      <KnowledgeGraph />
      {/* Study objects */}
      <OpenBook position={[-3, 1, -1]} />
      <OpenBook position={[3.5, -0.5, -2]} />
      <Pencil position={[-4, -1.2, -0.5]} />
      <Pencil position={[4, 1.4, -2]} />
      <GradCap position={[-1.5, 2.3, -1.5]} />
      <GradCap position={[2.2, -2, -0.5]} />
      <PaperPlane position={[0.5, 2.5, -2]} />
      <Flashcard position={[-1, -1.8, 0]} color="#7C3AED" />
      <Flashcard position={[1.6, 2, -1.5]} color="#0891B2" />
      <Flashcard position={[0, -2.4, -2]} color="#A78BFA" />
      <Stars radius={8} depth={30} count={800} factor={2} saturation={0.5} fade speed={0.5} />
    </>
  );
}

export function NeuralCanvas() {
  return (
    <div className="three-canvas-container">
      <Canvas
        camera={{ position: [0, 0, 6], fov: 60 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true }}
        style={{ background: "transparent" }}
      >
        <Scene />
      </Canvas>
    </div>
  );
}
