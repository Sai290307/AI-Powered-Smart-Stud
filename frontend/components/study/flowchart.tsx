"use client";

import { useMemo } from "react";
import { Workflow } from "lucide-react";

export type FlowNodeType = "start" | "step" | "decision" | "end";

export interface FlowNode {
  id: string;
  label: string;
  type?: FlowNodeType;
}

export interface FlowEdge {
  source: string;
  target: string;
  label?: string;
}

export interface FlowchartData {
  nodes: FlowNode[];
  edges: FlowEdge[];
}

const NODE_W = 200;
const NODE_H = 52;
const DECISION_W = 180;
const DECISION_H = 76;
const ROW_H = 132;
const COLS_GAP = 64;
const PAD = 24;

function parseFlowchart(raw: string): FlowchartData | null {
  try {
    const cleaned = raw
      .replace(/```flowchart|```/g, "")
      .trim();
    const firstBrace = cleaned.indexOf("{");
    const json = firstBrace >= 0 ? cleaned.slice(firstBrace) : cleaned;
    const parsed = JSON.parse(json);
    const nodes = Array.isArray(parsed?.nodes) ? parsed.nodes : [];
    const edges = Array.isArray(parsed?.edges) ? parsed.edges : [];
    const validNodes = nodes.filter(
      (n: FlowNode) => n && typeof n.id === "string" && typeof n.label === "string",
    );
    if (validNodes.length < 2) return null;
    const ids = new Set(validNodes.map((n: FlowNode) => n.id));
    const validEdges = edges.filter(
      (e: FlowEdge) =>
        e &&
        ids.has(e.source) &&
        ids.has(e.target) &&
        e.source !== e.target,
    );
    if (validEdges.length === 0 && validNodes.length < 2) return null;
    return {
      nodes: validNodes.map((n: FlowNode, i: number) => ({
        id: n.id,
        label: String(n.label),
        type: (["start", "step", "decision", "end"] as FlowNodeType[]).includes(
          n.type as FlowNodeType,
        )
          ? (n.type as FlowNodeType)
          : i === 0
            ? "start"
            : i === validNodes.length - 1
              ? "end"
              : "step",
      })),
      edges: validEdges,
    };
  } catch {
    return null;
  }
}

function wrapLabel(label: string, maxChars: number, maxLines: number) {
  const words = label.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    if ((line + " " + w).trim().length > maxChars && line) {
      lines.push(line.trim());
      line = w;
    } else {
      line = (line + " " + w).trim();
    }
    if (lines.length === maxLines) break;
  }
  if (lines.length < maxLines && line) lines.push(line.trim());
  return lines.slice(0, maxLines);
}

interface Position {
  x: number;
  y: number;
}

function layout(data: FlowchartData) {
  const nodeMap = new Map(data.nodes.map((n) => [n.id, n]));

  const rank = new Map<string, number>();
  let frontier = new Set(data.nodes.map((n) => n.id));
  let round = 0;
  const assigned: string[] = [];
  while (frontier.size > 0 && round < data.nodes.length + 2) {
    const next = new Set<string>();
    for (const id of frontier) {
      if (rank.has(id)) continue;
      const preds = data.edges.filter((e) => e.target === id);
      const allPlaced = preds.every((e) => rank.has(e.source));
      if (!allPlaced) continue;
      rank.set(
        id,
        preds.length === 0
          ? 0
          : Math.max(...preds.map((e) => rank.get(e.source) || 0)) + 1,
      );
      assigned.push(id);
      data.edges
        .filter((e) => e.source === id)
        .forEach((e) => next.add(e.target));
    }
    round++;
    if (next.size === 0) {
      const unassigned = data.nodes.filter((n) => !rank.has(n.id));
      unassigned.forEach((n) => {
        rank.set(n.id, round);
        assigned.push(n.id);
      });
      break;
    }
    frontier = next;
  }

  if (assigned.length !== data.nodes.length) {
    data.nodes.forEach((n) => {
      if (!rank.has(n.id)) {
        rank.set(n.id, round);
        assigned.push(n.id);
      }
    });
  }

  const byRank = new Map<number, string[]>();
  assigned.forEach((id) => {
    const r = rank.get(id) ?? 0;
    if (!byRank.has(r)) byRank.set(r, []);
    byRank.get(r)!.push(id);
  });

  const maxCols = Math.max(1, ...Array.from(byRank.values()).map((r) => r.length));
  const columnW = NODE_W + COLS_GAP;
  const width = Math.max(320, maxCols * columnW + PAD * 2);
  const maxRow = Math.max(0, ...Array.from(rank.values()));
  const height = (maxRow + 1) * ROW_H + PAD * 2;

  const positions = new Map<string, Position>();
  assigned.forEach((id) => {
    const r = rank.get(id) ?? 0;
    const list = byRank.get(r)!;
    const col = list.indexOf(id);
    const cols = Math.max(1, list.length);
    const x = PAD + (width - PAD * 2) * (cols === 1 ? 0.5 : (col + 0.5) / cols) - NODE_W / 2;
    const y = PAD + r * ROW_H;
    positions.set(id, { x, y });
  });

  return { positions, width, height, nodeMap };
}

function nodeGeometry(type: FlowNodeType) {
  if (type === "decision") return { w: DECISION_W, h: DECISION_H, diamond: true };
  return { w: NODE_W, h: NODE_H, diamond: false };
}

function renderNode(
  id: string,
  node: FlowNode,
  pos: Position,
  colors: { box: string; stroke: string; text: string; mono: string },
) {
  const geo = nodeGeometry(node.type || "step");
  const cx = pos.x + geo.w / 2;
  const cy = pos.y + geo.h / 2;
  const label = wrapLabel(node.label, 26, node.type === "decision" ? 3 : 2);

  const getShape = () => {
    if (geo.diamond) {
      return (
        <polygon
          points={`${cx},${pos.y} ${pos.x + geo.w},${cy} ${cx},${pos.y + geo.h} ${pos.x},${cy}`}
          fill={colors.box}
          stroke={colors.stroke}
          strokeWidth={1.5}
        />
      );
    }
    return (
      <rect
        x={pos.x}
        y={pos.y}
        width={geo.w}
        height={geo.h}
        rx={node.type === "start" || node.type === "end" ? geo.h / 2 : 12}
        fill={colors.box}
        stroke={colors.stroke}
        strokeWidth={1.5}
      />
    );
  };

  const typeTag =
    node.type === "start" || node.type === "end"
      ? node.type.toUpperCase()
      : node.type === "decision"
        ? "DECISION"
        : null;

  return (
    <g key={id}>
      {getShape()}
      {label.map((line, i) => {
        const lineCount = label.length;
        const totalLines = lineCount + (typeTag ? 0.9 : 0);
        const top = cy - (totalLines * 16) / 2 + (typeTag ? 3 : 0);
        return (
          <text
            key={i}
            x={cx}
            y={top + i * 16}
            textAnchor="middle"
            fontSize={12.5}
            fontWeight={600}
            fill={colors.text}
            style={{ pointerEvents: "none" }}
          >
            {line}
          </text>
        );
      })}
      {typeTag && (
        <text
          x={cx}
          y={pos.y + geo.h - (node.type === "end" ? 8 : 26)}
          textAnchor="middle"
          fontSize={7.5}
          fontWeight={700}
          letterSpacing={1.2}
          fill={colors.mono}
          style={{ pointerEvents: "none" }}
        >
          {typeTag}
        </text>
      )}
    </g>
  );
}

function renderEdge(
  edge: FlowEdge,
  positions: Map<string, Position>,
  nodeData: Map<string, FlowNode>,
  color: string,
  outIndex: number,
  outCount: number,
) {
  const a = positions.get(edge.source);
  const b = positions.get(edge.target);
  if (!a || !b) return null;
  const sourceNode = nodeData.get(edge.source);
  const sourceGeo = nodeGeometry(sourceNode?.type || "step");
  const targetGeo = nodeGeometry(("step") as FlowNodeType);
  const sx = a.x + sourceGeo.w / 2;
  const sy = a.y + sourceGeo.h;
  const midX = b.x + targetGeo.w / 2;
  const midY = (sy + b.y) / 2;
  const stagger = outCount <= 1 ? 0 : (outIndex - (outCount - 1) / 2) * 26;
  const cornerX = midX + stagger;
  const path = `M ${sx} ${sy} L ${cornerX} ${sy + 14} L ${cornerX} ${midY} L ${midX} ${b.y - 4}`;
  const branch = edge.label;
  return (
    <g key={`${edge.source}->${edge.target}`}>
      <path
        d={path}
        fill="none"
        stroke={color}
        strokeWidth={1.5}
        markerEnd="url(#flow-arrow)"
      />
      {branch && (
        <text
          x={cornerX + 6}
          y={midY}
          fontSize={10}
          fontWeight={600}
          fill="currentColor"
          style={{ pointerEvents: "none" }}
        >
          {branch}
        </text>
      )}
      <line x1={sx} y1={sy} x2={cornerX} y2={sy + 14} stroke={color} strokeWidth={1.5} opacity={0.4} />
    </g>
  );
}

export function FlowchartDiagram({ data }: { data: FlowchartData }) {
  const colors = useMemo(
    () => ({
      box: "var(--card)",
      stroke: "var(--border)",
      text: "var(--foreground)",
      mono: "var(--muted-foreground)",
    }),
    [],
  );

  const layoutResult = useMemo(() => layout(data), [data]);

  return (
    <div className="not-prose my-6 overflow-hidden rounded-2xl border border-border bg-muted">
      <div className="flex items-center gap-2 border-b border-border/40 bg-muted/20 px-4 py-2.5">
        <Workflow className="h-4 w-4 text-primary" />
        <span className="mono text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
          Flow · how it works
        </span>
      </div>
      <div className="overflow-x-auto">
        <svg
          viewBox={`0 0 ${layoutResult.width} ${layoutResult.height}`}
          className="h-auto w-full min-w-[420px] select-none"
          role="img"
          aria-label="Process flowchart"
        >
          <defs>
            <marker
              id="flow-arrow"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="7"
              markerHeight="7"
              orient="auto-start-reverse"
            >
              <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--primary)" />
            </marker>
          </defs>
          {(() => {
            const outIdx = new Map<string, number>();
            const outCount = new Map<string, number>();
            data.edges.forEach((e) => {
              outCount.set(e.source, (outCount.get(e.source) || 0) + 1);
            });
            return data.edges.map((e) => {
              const idx = outIdx.get(e.source) || 0;
              outIdx.set(e.source, idx + 1);
              return renderEdge(
                e,
                layoutResult.positions,
                layoutResult.nodeMap,
                "var(--primary)",
                idx,
                outCount.get(e.source) || 1,
              );
            });
          })()}
          {data.nodes.map((n) =>
            renderNode(
              n.id,
              n,
              layoutResult.positions.get(n.id)!,
              colors,
            ),
          )}
        </svg>
      </div>
    </div>
  );
}

export function parseFlowchartBlock(code: string): FlowchartData | null {
  return parseFlowchart(code);
}