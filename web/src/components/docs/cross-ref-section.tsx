"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useLocale } from "@/lib/i18n";
import useDocsData from "@/data/generated/use-docs.json";

interface DocEntry {
  version: string;
  locale: string;
  content: string;
}

interface CrossRef {
  learn_course: string;
  reason: string;
}

interface MappingEntry {
  title: string;
  refs: CrossRef[];
}

interface CrossRefSectionProps {
  version: string;
}

export function CrossRefSection({ version }: CrossRefSectionProps) {
  const locale = useLocale();

  const doc = useMemo(() => {
    const data = useDocsData as DocEntry[];
    const match = data.find((d) => d.version === version && d.locale === locale);
    if (match) return match;
    return data.find((d) => d.version === version && d.locale === "en");
  }, [version, locale]);

  const crossRefSection = useMemo(() => {
    if (!doc) return null;
    const content = doc.content;
    const crossRefMatch = content.match(/## (?:交叉引用|Cross References|相互参照)\s*\n([\s\S]*?)$/);
    if (!crossRefMatch) return null;
    return crossRefMatch[1].trim();
  }, [doc]);

  if (!crossRefSection) {
    return <p className="text-[var(--color-muted)]">No cross-references available for {version}.</p>;
  }

  const refs = crossRefSection.split("\n").filter((line) => line.startsWith("- →")).map((line) => {
    const match = line.match(/→ \[(.*?)\]\(.*?\):?\s*(.*)/);
    if (!match) return null;
    const courseId = match[1].match(/(s\d+)/)?.[1] || "";
    return { label: match[1], reason: match[2], courseId };
  }).filter(Boolean) as { label: string; reason: string; courseId: string }[];

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">Cross References → Learn Codex</h2>
      <p className="text-sm text-[var(--color-muted)]">
        Understanding the internals helps you use Codex more effectively. These references connect usage patterns to their underlying implementation.
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        {refs.map((ref, i) => (
          <Link key={i} href={`/${locale}/${ref.courseId}`} className="group rounded-lg border border-[var(--color-border)] p-4 transition-all hover:border-[var(--color-accent)] hover:shadow-sm">
            <div className="flex items-center gap-2">
              <span className="font-mono text-sm text-[var(--color-accent)]">{ref.courseId}</span>
              <span className="text-sm font-medium group-hover:text-[var(--color-accent)]">{ref.label.replace(ref.courseId, "").replace(" - ", "")}</span>
            </div>
            {ref.reason && <p className="mt-2 text-sm text-[var(--color-muted)]">{ref.reason}</p>}
          </Link>
        ))}
      </div>
    </div>
  );
}
