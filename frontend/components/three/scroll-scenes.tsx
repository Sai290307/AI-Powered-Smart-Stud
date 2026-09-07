"use client";

/* Scroll-driven Three.js scenes for the landing page.
 * - HeroScrollScene:   a "knowledge field" of points that ripples and tilts as you scroll.
 * - ConstellationScene: a growing network whose nodes connect as the tagline section scrolls.
 * Each sits absolutely behind its section (pointer-events none) and is hidden under
 * prefers-reduced-motion via the .three-canvas-container rule.
 */
import { useEffect, useMemo, useRef, type MutableRefObject, type RefObject } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { useScroll } from "framer-motion";

/* ── Hero: ripple point field ── */
function HeroField({ progress }: { progress: MutableRefObject<number> }) {
  const pointsRef = useRef<THREE.Points>(null);
  const geoRef = useRef<THREE.BufferGeometry>(null);

  const rows = 24;
  const cols = 42;
  const spacing = 0.22;

  const positions = useMemo(() => {
    const arr = new Float32Array(rows * cols * 3);
    const offsetX = (cols - 1) * spacing * -0.5;
    const offsetZ = (rows - 1) * spacing * -0.5;
    let i = 0;
    for (let z = 0; z < rows; z++) {
      for (let x = 0; x < cols; x++) {
        arr[i++] = offsetX + x * spacing;
        arr[i++] = 0;
        arr[i++] = offsetZ + z * spacing;
      }
    }
    return arr;
  }, []);

  useFrame((state) => {
    const p = progress.current;
    const t = state.clock.elapsedTime;
    const amp = 0.05 + p * 0.22;
    const arr = geoRef.current?.attributes?.position?.array as Float32Array | undefined;
    if (arr) {
      const offsetX = (cols - 1) * spacing * -0.5;
      const offsetZ = (rows - 1) * spacing * -0.5;
      let i = 0;
      for (let z = 0; z < rows; z++) {
        for (let x = 0; x < cols; x++) {
          const wx = offsetX + x * spacing;
          const wz = offsetZ + z * spacing;
          const wave =
            Math.sin(wx * 1.4 + t * 0.8) * 0.5 + Math.cos(wz * 1.4 + t * 0.6) * 0.5;
          arr[i + 1] = wave * amp;
          i += 3;
        }
      }
      (geoRef.current!.attributes.position as THREE.BufferAttribute).needsUpdate = true;
    }
    if (pointsRef.current) {
      pointsRef.current.rotation.y = t * (0.02 + p * 0.03);
      pointsRef.current.rotation.x = Math.sin(t * 0.1) * (0.05 + p * 0.1);
      pointsRef.current.position.y = -0.4 + p * 0.7;
    }
  });

  return (
    <points ref={pointsRef} position={[0, 0, -1.5]}>
      <bufferGeometry ref={geoRef}>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color={0x5e6ad2} size={0.045} sizeAttenuation transparent opacity={0.85} />
    </points>
  );
}

function HeroSceneInner({ progress }: { progress: MutableRefObject<number> }) {
  return (
    <>
      <ambientLight intensity={0.5} />
      <pointLight position={[4, 4, 6]} intensity={0.9} color="#5E6AD2" />
      <pointLight position={[-4, -2, 4]} intensity={0.5} color="#8B95F0" />
      <HeroField progress={progress} />
    </>
  );
}

export function HeroScrollScene({ targetRef }: { targetRef: RefObject<HTMLElement | null> }) {
  const scroll = useScroll({ target: targetRef, offset: ["start end", "end start"] });
  const progress = useRef(0);
  useEffect(() => {
    const unsub = scroll.scrollYProgress.on("change", (v) => {
      progress.current = v;
    });
    return () => unsub();
  }, [scroll]);

  return (
    <div className="three-canvas-container">
      <Canvas
        camera={{ position: [0, 0, 7], fov: 55 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true }}
        style={{ background: "transparent" }}
      >
        <HeroSceneInner progress={progress} />
      </Canvas>
    </div>
  );
}

/* ── Constellation: growing network ── */
type LineArr = { a: THREE.Vector3; b: THREE.Vector3 };

/* Deterministic PRNG so node placement is stable and render-pure. */
function seeded(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function Constellation({ progress }: { progress: MutableRefObject<number> }) {
  const group = useRef<THREE.Group>(null);
  const nodesRef = useRef<THREE.Points>(null);
  const matRefs = useRef<(THREE.LineBasicMaterial | null)[]>([]);

  const { positions, lines } = useMemo(() => {
    const rand = seeded(1337);
    const raw: THREE.Vector3[] = [];
    for (let i = 0; i < 26; i++) {
      raw.push(
        new THREE.Vector3(
          (rand() - 0.5) * 10,
          (rand() - 0.5) * 6,
          (rand() - 0.5) * 3,
        ),
      );
    }
    const positions = new Float32Array(raw.length * 3);
    raw.forEach((v, i) => {
      positions[i * 3] = v.x;
      positions[i * 3 + 1] = v.y;
      positions[i * 3 + 2] = v.z;
    });
    const pairs: LineArr[] = [];
    for (let i = 0; i < raw.length; i++) {
      for (let j = i + 1; j < raw.length; j++) {
        if (raw[i].distanceTo(raw[j]) < 3.2) pairs.push({ a: raw[i], b: raw[j] });
      }
    }
    return { positions, lines: pairs };
  }, []);

  useFrame((state) => {
    const p = progress.current;
    if (group.current) {
      group.current.rotation.y = -0.25 + p * 0.9;
      group.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.2) * 0.06;
    }
    matRefs.current.forEach((mat, i) => {
      if (!mat) return;
      const step = i / Math.max(1, matRefs.current.length);
      const op = Math.max(0, Math.min(0.32, p * 1.4 - step * 0.6));
      mat.opacity = op;
    });
    const nodeMat = nodesRef.current?.material as THREE.PointsMaterial | undefined;
    if (nodeMat) {
      nodeMat.opacity =
        0.4 + Math.sin(state.clock.elapsedTime * 1.4) * 0.12 + Math.min(0.4, p * 0.4);
    }
  });

  return (
    <group ref={group}>
      <points ref={nodesRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        </bufferGeometry>
        <pointsMaterial color={0x8b95f0} size={0.07} transparent opacity={0.6} />
      </points>
      {lines.map((ln, i) => (
        <line key={i}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[new Float32Array([ln.a.x, ln.a.y, ln.a.z, ln.b.x, ln.b.y, ln.b.z]), 3]} />
          </bufferGeometry>
          <lineBasicMaterial
            ref={(mat) => {
              matRefs.current[i] = mat;
            }}
            color={0x5e6ad2}
            transparent
            opacity={0}
          />
        </line>
      ))}
    </group>
  );
}

function ConstellationInner({ progress }: { progress: MutableRefObject<number> }) {
  return (
    <>
      <ambientLight intensity={0.5} />
      <pointLight position={[0, 4, 6]} intensity={0.9} color="#5E6AD2" />
      <pointLight position={[0, -3, 4]} intensity={0.4} color="#8B95F0" />
      <Constellation progress={progress} />
    </>
  );
}

export function ConstellationScene({ targetRef }: { targetRef: RefObject<HTMLElement | null> }) {
  const scroll = useScroll({ target: targetRef, offset: ["start end", "start center"] });
  const progress = useRef(0);
  useEffect(() => {
    const unsub = scroll.scrollYProgress.on("change", (v) => {
      progress.current = v;
    });
    return () => unsub();
  }, [scroll]);

  return (
    <div className="three-canvas-container">
      <Canvas
        camera={{ position: [0, 0, 7], fov: 55 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true }}
        style={{ background: "transparent" }}
      >
        <ConstellationInner progress={progress} />
      </Canvas>
    </div>
  );
}