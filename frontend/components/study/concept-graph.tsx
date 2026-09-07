"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  getConceptGraph,
  type ConceptGraph,
  type ConceptGraphNode,
} from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";
import {
  Network,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Info,
} from "lucide-react";

interface ConceptGraphProps {
  documentId: string;
}

interface Position {
  x: number;
  y: number;
}

const WIDTH = 820;
const HEIGHT = 520;

function useForceSimulation(graph: ConceptGraph | null) {
  const [positions, setPositions] = useState<Record<string, Position>>({});
  const [maxX, setMaxX] = useState(WIDTH);
  const [maxY, setMaxY] = useState(HEIGHT);

  useEffect(() => {
    if (!graph || graph.nodes.length === 0) return;

    const nodes = graph.nodes;
    const edges = graph.edges;
    const idToIdx = new Map(nodes.map((n, i) => [n.id, i]));

    // Seed positions on a circle
    const pos = nodes.map((_, i) => {
      const angle = (2 * Math.PI * i) / Math.max(1, nodes.length) - Math.PI / 2;
      const radius = Math.min(WIDTH, HEIGHT) * 0.35;
      return {
        x: WIDTH / 2 + radius * Math.cos(angle),
        y: HEIGHT / 2 + radius * Math.sin(angle),
      };
    });

    const vx = nodes.map(() => 0);
    const vy = nodes.map(() => 0);

    const simulate = () => {
      // Repulsion
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = pos[i].x - pos[j].x;
          const dy = pos[i].y - pos[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          const force = (2500 / (dist * dist)) * 0.02;
          const fx = (dx / dist) * force;
          const fy = (dy / dist) * force;
          vx[i] += fx;
          vy[i] += fy;
          vx[j] -= fx;
          vy[j] -= fy;
        }
      }

      // Attraction along edges
      edges.forEach((e) => {
        const a = idToIdx.get(e.source);
        const b = idToIdx.get(e.target);
        if (a === undefined || b === undefined || a === b) return;
        const dx = pos[b].x - pos[a].x;
        const dy = pos[b].y - pos[a].y;
        const dist = Math.sqrt(dx * dx + dy * dy) || 1;
        const force = (dist - 90) * 0.02;
        const fx = (dx / dist) * force;
        const fy = (dy / dist) * force;
        vx[a] += fx;
        vy[a] += fy;
        vx[b] -= fx;
        vy[b] -= fy;
      });

      // Centering + damping
      for (let i = 0; i < nodes.length; i++) {
        pos[i].x += (WIDTH / 2 - pos[i].x) * 0.01 + vx[i];
        pos[i].y += (HEIGHT / 2 - pos[i].y) * 0.01 + vy[i];
        vx[i] *= 0.7;
        vy[i] *= 0.7;
      }
    };

    for (let step = 0; step < 150; step++) simulate();

    // Normalize to a tighter viewport with padding
    const xs = pos.map((p) => p.x);
    const ys = pos.map((p) => p.y);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);
    const pad = 70;
    const scaleX = (WIDTH - pad * 2) / Math.max(1, maxX - minX);
    const scaleY = (HEIGHT - pad * 2) / Math.max(1, maxY - minY);
    const scale = Math.min(scaleX, scaleY, 1.6);

    const finalPos: Record<string, Position> = {};
    nodes.forEach((n, i) => {
      const cx = WIDTH / 2 + (pos[i].x - (minX + maxX) / 2) * scale;
      const cy = HEIGHT / 2 + (pos[i].y - (minY + maxY) / 2) * scale;
      finalPos[n.id] = { x: cx, y: cy };
    });

    queueMicrotask(() => {
      setPositions(finalPos);
      setMaxX(WIDTH);
      setMaxY(HEIGHT);
    });
  }, [graph]);

  return { positions, maxX, maxY };
}

function GraphCanvas({ graph, activeId, onSelect }: {
  graph: ConceptGraph;
  activeId: string | null;
  onSelect: (id: string | null) => void;
}) {
  const { positions } = useForceSimulation(graph);
  const svgRef = useRef<SVGSVGElement>(null);
  const [zoom, setZoom] = useState(1);

  const handleZoom = (factor: number) => {
    setZoom((z) => Math.min(2.5, Math.max(0.6, z + factor)));
  };

  const reset = () => setZoom(1);

  return (
    <div className="relative rounded-2xl overflow-hidden border border-border/30 bg-background/40">
      {/* Controls */}
      <div className="absolute top-3 right-3 z-10 flex flex-col gap-1.5">
        <button
          onClick={() => handleZoom(0.25)}
          className="w-8 h-8 rounded-lg bg-background/90 border border-border/40 flex items-center justify-center hover:bg-accent/10 shadow-sm"
          aria-label="Zoom in"
        >
          <ZoomIn className="h-4 w-4 text-muted-foreground" />
        </button>
        <button
          onClick={() => handleZoom(-0.25)}
          className="w-8 h-8 rounded-lg bg-background/90 border border-border/40 flex items-center justify-center hover:bg-accent/10 shadow-sm"
          aria-label="Zoom out"
        >
          <ZoomOut className="h-4 w-4 text-muted-foreground" />
        </button>
        <button
          onClick={reset}
          className="w-8 h-8 rounded-lg bg-background/90 border border-border/40 flex items-center justify-center hover:bg-accent/10 shadow-sm"
          aria-label="Reset view"
        >
          <Maximize2 className="h-4 w-4 text-muted-foreground" />
        </button>
      </div>

      <svg
        ref={svgRef}
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="w-full h-auto select-none"
        style={{ minHeight: 360 }}
      >
        <defs>
          <filter id="node-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <radialGradient id="conceptGrad" cx="30%" cy="30%">
            <stop offset="0%" stopColor="#818cf8" />
            <stop offset="100%" stopColor="#6366f1" />
          </radialGradient>
          <radialGradient id="flashcardGrad" cx="30%" cy="30%">
            <stop offset="0%" stopColor="#22d3ee" />
            <stop offset="100%" stopColor="#0ea5e9" />
          </radialGradient>
        </defs>

        <g transform={`scale(${zoom}) translate(${(WIDTH * (1 - zoom)) / 2}, ${(HEIGHT * (1 - zoom)) / 2})`}>
          {/* Edges */}
          {graph.edges.map((e, i) => {
            const a = positions[e.source];
            const b = positions[e.target];
            if (!a || !b) return null;
            const isActive =
              activeId === e.source || activeId === e.target;
            return (
              <line
                key={i}
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke={isActive ? "#818cf8" : "#94a3b8"}
                strokeOpacity={isActive ? 0.9 : 0.25}
                strokeWidth={isActive ? 2 : 1}
                className="transition-all duration-300"
              />
            );
          })}

          {/* Nodes */}
          {graph.nodes.map((n) => {
            const p = positions[n.id];
            if (!p) return null;
            const r = (n.type === "concept" ? 16 : 11) * Math.min(1 + n.size * 0.1, 1.5);
            const isActive = activeId === n.id;
            const fill = n.type === "concept" ? "url(#conceptGrad)" : "url(#flashcardGrad)";
            const fontSize = n.type === "concept" ? 12 : 10;

            return (
              <g
                key={n.id}
                transform={`translate(${p.x}, ${p.y})`}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelect(isActive ? null : n.id);
                }}
                className="cursor-pointer"
                filter={isActive ? "url(#node-glow)" : undefined}
              >
                <circle r={r + (isActive ? 3 : 0)} fill={fill} stroke="#fff" strokeOpacity={0.6} strokeWidth={1.5} />
                <text
                  y={r + 14}
                  textAnchor="middle"
                  fontSize={fontSize}
                  fontWeight={isActive ? 700 : 500}
                  fill={isActive ? "#818cf8" : "#64748b"}
                  style={{ pointerEvents: "none" }}
                >
                  {n.label.length > 22 ? n.label.slice(0, 21) + "…" : n.label}
                </text>
              </g>
            );
          })}
        </g>
      </svg>

      {/* Legend */}
      <div className="absolute bottom-3 left-3 flex gap-3 px-3 py-2 rounded-lg bg-background/90 border border-border/40 text-[11px] font-medium text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-gradient-to-br from-indigo-400 to-indigo-600" />
          Concept
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-gradient-to-br from-cyan-400 to-sky-500" />
          Flashcard
        </span>
        <span className="flex items-center gap-1.5">
          <Info className="h-3 w-3" /> Click a node to inspect it
        </span>
      </div>
    </div>
  );
}

function NodeDetails({ node }: { node: ConceptGraphNode }) {
  return (
    <Card className="rounded-2xl border border-border bg-card border-border/30">
      <div
        className={`h-1 w-full ${
          node.type === "concept"
            ? "bg-gradient-to-r from-indigo-500 to-violet-500"
            : "bg-gradient-to-r from-cyan-500 to-sky-500"
        }`}
      />
      <CardContent className="p-5 space-y-3">
        <div className="flex items-center gap-2">
          <div
            className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${
              node.type === "concept"
                ? "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400"
                : "bg-cyan-50 dark:bg-cyan-950/40 text-cyan-600 dark:text-cyan-400"
            }`}
          >
            {node.type === "concept" ? "C" : "F"}
          </div>
          <div>
            <p className="font-bold text-foreground text-sm">{node.label}</p>
            <p className="text-[10px] uppercase tracking-widest text-muted-foreground/60">
              {node.type === "concept" ? "Concept" : "Flashcard"}
            </p>
          </div>
        </div>
        <p className="text-sm text-foreground/70 leading-relaxed">{node.definition}</p>
        {node.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {node.tags.slice(0, 5).map((tag, i) => (
              <span
                key={i}
                className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-muted/50 text-muted-foreground border border-border/40"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function ConceptGraphView({ documentId }: ConceptGraphProps) {
  const { user } = useAuth();
  const [graph, setGraph] = useState<ConceptGraph | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    (async () => {
      try {
        const g = await getConceptGraph(documentId, user.token);
        setGraph(g);
      } catch {
        setError("Could not build the concept map for this document.");
      } finally {
        setLoading(false);
      }
    })();
  }, [documentId, user]);

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-64 rounded-2xl" />
        <div className="grid sm:grid-cols-3 gap-4">
          <Skeleton className="h-20 rounded-2xl" />
          <Skeleton className="h-20 rounded-2xl" />
          <Skeleton className="h-20 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (error || !graph || graph.nodes.length === 0) {
    return (
      <Card className="rounded-2xl border border-border bg-card border-border/30">
        <CardContent className="flex flex-col items-center justify-center py-16">
          <div className="w-14 h-14 rounded-xl bg-muted/50 flex items-center justify-center mb-4">
            <Network className="h-7 w-7 text-muted-foreground/50" />
          </div>
          <p className="text-muted-foreground font-medium">
            {error || "No concept map available yet"}
          </p>
          <p className="text-muted-foreground/60 text-xs mt-1">
            Generate flashcards or concept cards to build a knowledge map.
          </p>
        </CardContent>
      </Card>
    );
  }

  const activeNode = activeId
    ? graph.nodes.find((n) => n.id === activeId) || null
    : null;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800/30 flex items-center justify-center">
            <Network className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          </div>
          <div>
            <p className="text-sm font-bold text-foreground">Concept Map</p>
            <p className="text-xs text-muted-foreground">
              {graph.stats.nodes} nodes · {graph.stats.edges} connections
            </p>
          </div>
        </div>
      </div>

      <GraphCanvas graph={graph} activeId={activeId} onSelect={setActiveId} />

      {activeNode && (
        <motion.div
          key={activeNode.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <NodeDetails node={activeNode} />
        </motion.div>
      )}
    </div>
  );
}
