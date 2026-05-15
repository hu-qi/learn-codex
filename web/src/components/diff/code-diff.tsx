"use client";

import { diffLines } from "diff";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface CodeDiffProps {
  oldCode: string;
  newCode: string;
  oldTitle?: string;
  newTitle?: string;
}

export function CodeDiff({ oldCode, newCode, oldTitle = "Before", newTitle = "After" }: CodeDiffProps) {
  const [mode, setMode] = useState<"unified" | "split">("unified");
  const changes = diffLines(oldCode, newCode);

  return (
    <div>
      <div className="mb-2 flex gap-2">
        <button onClick={() => setMode("unified")} className={cn("px-3 py-1 text-xs rounded", mode === "unified" ? "bg-[var(--color-accent)] text-white" : "border border-[var(--color-border)]")}>Unified</button>
        <button onClick={() => setMode("split")} className={cn("px-3 py-1 text-xs rounded", mode === "split" ? "bg-[var(--color-accent)] text-white" : "border border-[var(--color-border)]")}>Split</button>
      </div>
      {mode === "unified" ? (
        <div className="overflow-x-auto rounded-lg border border-[var(--color-border)] p-4 font-mono text-sm">
          {changes.map((change, i) => (
            <pre key={i} className={cn(change.added ? "bg-green-50 text-green-800 dark:bg-green-900/20 dark:text-green-300" : change.removed ? "bg-red-50 text-red-800 dark:bg-red-900/20 dark:text-red-300" : "")}>
              {change.value.split("\n").map((line, j) => (
                <div key={j}>{change.added ? "+" : change.removed ? "-" : " "}{line}</div>
              ))}
            </pre>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-lg border border-[var(--color-border)] p-4 font-mono text-sm">
            <div className="mb-2 text-xs text-[var(--color-muted)]">{oldTitle}</div>
            <pre>{oldCode}</pre>
          </div>
          <div className="rounded-lg border border-[var(--color-border)] p-4 font-mono text-sm">
            <div className="mb-2 text-xs text-[var(--color-muted)]">{newTitle}</div>
            <pre>{newCode}</pre>
          </div>
        </div>
      )}
    </div>
  );
}
