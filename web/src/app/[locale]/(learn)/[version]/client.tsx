"use client";

import { useState } from "react";
import Link from "next/link";
import { useTranslations, useLocale } from "@/lib/i18n";
import { VERSION_ORDER, VERSION_META } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { DocRenderer } from "@/components/docs/doc-renderer";
import { SourceViewer } from "@/components/code/source-viewer";
import { ExecutionFlow } from "@/components/architecture/execution-flow";
import { ArchDiagram } from "@/components/architecture/arch-diagram";
import { WhatsNew } from "@/components/diff/whats-new";
import versionsData from "@/data/generated/versions.json";

const TABS = ["learn", "simulate", "code", "deepDive"] as const;

interface VersionInfo {
  id: string;
  diff?: {
    newClasses: string[];
    newFunctions: string[];
    newTools: string[];
    locDelta: number;
  };
}

export function VersionClient({ version, meta }: { version: string; locale: string; meta: any }) {
  const [activeTab, setActiveTab] = useState<string>("learn");
  const [simStep, setSimStep] = useState(0);
  const [simPlaying, setSimPlaying] = useState(false);
  const t = useTranslations("tabs");
  const tVersion = useTranslations("version");
  const tSession = useTranslations("sessions");
  const locale = useLocale();

  const idx = VERSION_ORDER.indexOf(version as any);
  const prevVersion = idx > 0 ? VERSION_ORDER[idx - 1] : null;
  const nextVersion = idx < VERSION_ORDER.length - 1 ? VERSION_ORDER[idx + 1] : null;
  const diff = (versionsData as VersionInfo[]).find((v) => v.id === version)?.diff;

  const SIM_STEPS = [
    { role: "user", content: "Create a hello.py file" },
    { role: "assistant", content: "I'll create the file for you.", tool: null },
    { role: "assistant", content: "write_file('hello.py', 'print(\"Hello\")')", tool: "write_file" },
    { role: "tool", content: "File created successfully" },
    { role: "assistant", content: "Done! Created hello.py with a simple print statement.", tool: null },
  ];

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold">
          <span className="font-mono text-[var(--color-accent)]">{version}</span>{" "}
          {tSession(version) || meta.title}
        </h1>
        <p className="mt-1 text-[var(--color-muted)]">{meta.subtitle}</p>
        <p className="mt-2 text-sm text-[var(--color-muted)]">
          {tVersion("codexModule")}: <code className="rounded bg-[var(--color-border)] px-1">{meta.coreAddition}</code>
        </p>
      </div>

      <div className="mb-6 flex gap-1 border-b border-[var(--color-border)]">
        {TABS.map((tab) => (
          <button key={tab} onClick={() => setActiveTab(tab)} className={cn("px-4 py-2 text-sm font-medium transition-colors", activeTab === tab ? "border-b-2 border-[var(--color-accent)] text-[var(--color-accent)]" : "text-[var(--color-muted)] hover:text-[var(--color-text)]")}>
            {t(tab)}
          </button>
        ))}
      </div>

      <div className="min-h-[400px]">
        {activeTab === "learn" && <DocRenderer version={version} />}

        {activeTab === "simulate" && (
          <div className="space-y-4">
            <div className="rounded-lg border border-[var(--color-border)] bg-zinc-50 p-4 dark:bg-zinc-900">
              <h3 className="mb-3 text-sm font-semibold">Agent Loop Simulation</h3>
              <div className="space-y-2 font-mono text-sm">
                {SIM_STEPS.slice(0, simStep + 1).map((step, i) => (
                  <div key={i} className={cn("rounded-md px-3 py-2", step.role === "user" ? "bg-blue-100 dark:bg-blue-900/30" : step.role === "tool" ? "bg-green-100 dark:bg-green-900/30" : step.tool ? "bg-amber-100 dark:bg-amber-900/30" : "bg-zinc-100 dark:bg-zinc-800")}>
                    <span className="text-xs font-bold text-[var(--color-muted)]">{step.role}{step.tool ? ` (${step.tool})` : ""}</span>
                    <p className="mt-0.5">{step.content}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex gap-2">
              <button onClick={() => { setSimPlaying(false); setSimStep(Math.max(0, simStep - 1)); }} className="rounded-md border border-[var(--color-border)] px-3 py-1.5 text-sm hover:bg-[var(--color-border)]">← Step</button>
              <button onClick={() => { setSimPlaying(!simPlaying); }} className="rounded-md bg-[var(--color-accent)] px-3 py-1.5 text-sm text-white">{simPlaying ? "⏸ Pause" : "▶ Play"}</button>
              <button onClick={() => { setSimPlaying(false); setSimStep(Math.min(SIM_STEPS.length - 1, simStep + 1)); }} className="rounded-md border border-[var(--color-border)] px-3 py-1.5 text-sm hover:bg-[var(--color-border)]">Step →</button>
              <button onClick={() => { setSimPlaying(false); setSimStep(0); }} className="rounded-md border border-[var(--color-border)] px-3 py-1.5 text-sm hover:bg-[var(--color-border)]">↺ Reset</button>
            </div>
          </div>
        )}

        {activeTab === "code" && <SourceViewer version={version} />}

        {activeTab === "deepDive" && (
          <div className="space-y-8">
            <section>
              <h2 className="mb-4 text-xl font-semibold">{tVersion("executionFlow") || "Execution Flow"}</h2>
              <ExecutionFlow version={version} />
            </section>
            <section>
              <h2 className="mb-4 text-xl font-semibold">{tVersion("architecture") || "Architecture"}</h2>
              <ArchDiagram version={version} />
            </section>
            {diff && (
              <section>
                <h2 className="mb-4 text-xl font-semibold">{tVersion("whatsNew") || "What's New"}</h2>
                <WhatsNew diff={diff} />
              </section>
            )}
            <section>
              <h2 className="mb-4 text-xl font-semibold">{tVersion("keyInsight") || "Key Insight"}</h2>
              <div className="rounded-lg border border-[var(--color-border)] p-4">
                <p className="text-[var(--color-muted)]">{meta.keyInsight}</p>
              </div>
            </section>
          </div>
        )}
      </div>

      <div className="mt-8 flex justify-between">
        {prevVersion ? (
          <Link href={`/${locale}/${prevVersion}`} className="text-sm text-[var(--color-muted)] hover:text-[var(--color-accent)]">
            ← {tVersion("prev")}: {VERSION_META[prevVersion]?.title}
          </Link>
        ) : <div />}
        {nextVersion ? (
          <Link href={`/${locale}/${nextVersion}`} className="text-sm text-[var(--color-muted)] hover:text-[var(--color-accent)]">
            {tVersion("next")}: {VERSION_META[nextVersion]?.title} →
          </Link>
        ) : <div />}
      </div>
    </div>
  );
}
