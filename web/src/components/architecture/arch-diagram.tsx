"use client";

import { VERSION_META } from "@/lib/constants";
import { motion } from "framer-motion";

interface ArchDiagramProps {
  version: string;
}

export function ArchDiagram({ version }: ArchDiagramProps) {
  const meta = VERSION_META[version];
  if (!meta) return null;

  const layers = [
    { name: "Agent Loop", desc: "while True + messages[]", color: "#3B82F6" },
    { name: "Tool Dispatch", desc: "name → handler map", color: "#10B981" },
    { name: "Todo Manager", desc: "list + nag reminder", color: "#F59E0B" },
    { name: "Skill Loader", desc: "on-demand injection", color: "#8B5CF6" },
    { name: "Context Compact", desc: "3-layer compression", color: "#06B6D4" },
    { name: "Config System", desc: "multi-layer merge", color: "#EF4444" },
    { name: "Execution Policy", desc: "allow/deny + approval", color: "#EC4899" },
  ];

  return (
    <div className="space-y-2">
      {layers.map((layer, i) => (
        <motion.div
          key={layer.name}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.05 }}
          className="flex items-center gap-3 rounded-lg border border-[var(--color-border)] p-3"
        >
          <div className="h-3 w-3 rounded-full" style={{ backgroundColor: layer.color }} />
          <div className="min-w-0 flex-1">
            <span className="font-semibold">{layer.name}</span>
            <span className="ml-2 text-sm text-[var(--color-muted)]">{layer.desc}</span>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
