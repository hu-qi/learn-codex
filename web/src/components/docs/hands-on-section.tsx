"use client";

import { useMemo } from "react";
import { useLocale } from "@/lib/i18n";
import useDocsData from "@/data/generated/use-docs.json";
import { USE_VERSION_META } from "@/lib/use-constants";

interface DocEntry {
  version: string;
  locale: string;
  content: string;
}

interface HandsOnSectionProps {
  version: string;
}

export function HandsOnSection({ version }: HandsOnSectionProps) {
  const locale = useLocale();
  const meta = USE_VERSION_META[version];

  const doc = useMemo(() => {
    const data = useDocsData as DocEntry[];
    const match = data.find((d) => d.version === version && d.locale === locale);
    if (match) return match;
    return data.find((d) => d.version === version && d.locale === "en");
  }, [version, locale]);

  const practicalSteps = useMemo(() => {
    if (!doc) return null;
    const content = doc.content;
    const stepsMatch = content.match(/## (?:实操步骤|Practical Steps|実践手順)\s*\n([\s\S]*?)(?=\n## (?:交叉引用|Cross References|相互参照)|$)/);
    if (!stepsMatch) return null;
    return stepsMatch[1].trim();
  }, [doc]);

  const codeBlocks = useMemo(() => {
    if (!practicalSteps) return [];
    const blocks: { lang: string; code: string }[] = [];
    const regex = /```(\w+)?\s*\n([\s\S]*?)```/g;
    let match;
    while ((match = regex.exec(practicalSteps)) !== null) {
      blocks.push({ lang: match[1] || "text", code: match[2].trim() });
    }
    return blocks;
  }, [practicalSteps]);

  const stepHeadings = useMemo(() => {
    if (!practicalSteps) return [];
    return practicalSteps.split("\n").filter((line) => line.startsWith("### ")).map((line) => line.replace("### ", ""));
  }, [practicalSteps]);

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold">Hands-On Guide</h2>

      {meta && (
        <div className="rounded-lg border border-[var(--color-accent)]/20 bg-[var(--color-accent)]/5 p-4">
          <p className="text-sm font-medium">{meta.keyInsight}</p>
        </div>
      )}

      {stepHeadings.length > 0 && (
        <div>
          <h3 className="mb-2 text-sm font-semibold text-[var(--color-muted)]">STEPS</h3>
          <div className="flex flex-wrap gap-2">
            {stepHeadings.map((heading, i) => (
              <span key={i} className="rounded-full bg-[var(--color-border)] px-3 py-1 text-xs font-medium">
                {i + 1}. {heading}
              </span>
            ))}
          </div>
        </div>
      )}

      {codeBlocks.length > 0 && (
        <div>
          <h3 className="mb-2 text-sm font-semibold text-[var(--color-muted)]">COMMANDS</h3>
          <div className="space-y-3">
            {codeBlocks.map((block, i) => (
              <div key={i} className="overflow-hidden rounded-lg border border-[var(--color-border)]">
                <div className="flex items-center justify-between border-b border-[var(--color-border)] bg-zinc-100 px-3 py-1.5 dark:bg-zinc-800">
                  <span className="text-xs text-[var(--color-muted)]">{block.lang}</span>
                </div>
                <pre className="overflow-x-auto bg-zinc-950 p-3 font-mono text-xs text-zinc-200">
                  <code>{block.code}</code>
                </pre>
              </div>
            ))}
          </div>
        </div>
      )}

      {!practicalSteps && (
        <div className="rounded-lg border border-dashed border-[var(--color-border)] p-6 text-center text-[var(--color-muted)]">
          <p>Follow the guide tab for detailed instructions.</p>
          <p className="mt-2">Run: <code className="rounded bg-[var(--color-border)] px-1">codex &lt;your-prompt&gt;</code></p>
        </div>
      )}
    </div>
  );
}
