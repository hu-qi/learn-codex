"use client";

import { getExecutionFlow, FlowNode, FlowEdge } from "@/data/execution-flows";
import { motion } from "framer-motion";

interface ExecutionFlowProps {
  version: string;
}

const NODE_COLORS: Record<string, { fill: string; stroke: string; text: string }> = {
  start: { fill: "#3B82F6", stroke: "#2563EB", text: "white" },
  end: { fill: "#EF4444", stroke: "#DC2626", text: "white" },
  process: { fill: "#10B981", stroke: "#059669", text: "white" },
  decision: { fill: "#F59E0B", stroke: "#D97706", text: "white" },
  subprocess: { fill: "#8B5CF6", stroke: "#7C3AED", text: "white" },
};

function renderNode(node: FlowNode) {
  const colors = NODE_COLORS[node.type];
  const w = node.type === "decision" ? 100 : 160;
  const h = node.type === "decision" ? 60 : 40;

  if (node.type === "decision") {
    const cx = node.x;
    const cy = node.y;
    const rx = 50;
    const ry = 30;
    return (
      <g key={node.id}>
        <motion.ellipse
          cx={cx} cy={cy} rx={rx} ry={ry}
          fill={colors.fill} stroke={colors.stroke} strokeWidth={2}
          initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ duration: 0.3 }}
        />
        <text x={cx} y={cy + 4} textAnchor="middle" fill={colors.text} fontSize={11} fontWeight="bold">
          {node.label}
        </text>
      </g>
    );
  }

  const x = node.x - w / 2;
  const y = node.y - h / 2;
  const rx = node.type === "start" || node.type === "end" ? 12 : 4;

  return (
    <g key={node.id}>
      <motion.rect
        x={x} y={y} width={w} height={h} rx={rx}
        fill={colors.fill} stroke={colors.stroke} strokeWidth={2}
        strokeDasharray={node.type === "subprocess" ? "6 3" : undefined}
        initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ duration: 0.3 }}
      />
      <text x={node.x} y={node.y + 4} textAnchor="middle" fill={colors.text} fontSize={11} fontWeight="bold">
        {node.label}
      </text>
    </g>
  );
}

function renderEdge(edge: FlowEdge, nodes: FlowNode[], index: number) {
  const fromNode = nodes.find((n) => n.id === edge.from);
  const toNode = nodes.find((n) => n.id === edge.to);
  if (!fromNode || !toNode) return null;

  const x1 = fromNode.x;
  const y1 = fromNode.y + (fromNode.type === "decision" ? 30 : 20);
  const x2 = toNode.x;
  const y2 = toNode.y - (toNode.type === "decision" ? 30 : 20);

  const midX = (x1 + x2) / 2 + (edge.label ? (x1 > x2 ? -30 : 30) : 0);
  const midY = (y1 + y2) / 2;

  return (
    <g key={`${edge.from}-${edge.to}`}>
      <motion.path
        d={`M ${x1} ${y1} Q ${midX} ${midY} ${x2} ${y2}`}
        fill="none" stroke="currentColor" strokeWidth={1.5} className="text-zinc-400 dark:text-zinc-500"
        initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.5, delay: index * 0.1 }}
      />
      <polygon
        points={`${x2},${y2} ${x2 - 6},${y2 - 8} ${x2 + 6},${y2 - 8}`}
        fill="currentColor" className="text-zinc-400 dark:text-zinc-500"
        transform={`rotate(${x2 > x1 ? 0 : x2 < x1 ? 180 : 0}, ${x2}, ${y2})`}
      />
      {edge.label && (
        <text x={midX} y={midY - 8} textAnchor="middle" fontSize={10} className="fill-zinc-500 dark:fill-zinc-400">
          {edge.label}
        </text>
      )}
    </g>
  );
}

export function ExecutionFlow({ version }: ExecutionFlowProps) {
  const flow = getExecutionFlow(version);
  const width = 420;
  const height = 580;

  return (
    <div className="flex justify-center">
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="overflow-visible">
        <defs>
          <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="10" refY="3.5" orient="auto">
            <polygon points="0 0, 10 3.5, 0 7" fill="currentColor" />
          </marker>
        </defs>
        {flow.edges.map((edge, i) => renderEdge(edge, flow.nodes, i))}
        {flow.nodes.map((node) => renderNode(node))}
      </svg>
    </div>
  );
}
