"use client";

import { useState, ReactNode } from "react";
import { cn } from "@/lib/utils";

interface TabsProps {
  tabs: { key: string; label: string }[];
  children: (activeKey: string) => ReactNode;
}

export function Tabs({ tabs, children }: TabsProps) {
  const [active, setActive] = useState(tabs[0]?.key || "");

  return (
    <div>
      <div className="mb-4 flex gap-1 border-b border-[var(--color-border)]">
        {tabs.map((tab) => (
          <button key={tab.key} onClick={() => setActive(tab.key)} className={cn("px-4 py-2 text-sm font-medium transition-colors", active === tab.key ? "border-b-2 border-[var(--color-accent)] text-[var(--color-accent)]" : "text-[var(--color-muted)] hover:text-[var(--color-text)]")}>
            {tab.label}
          </button>
        ))}
      </div>
      {children(active)}
    </div>
  );
}
