"use client";

import { useState } from "react";
import Link from "next/link";
import { useTranslations, useLocale } from "@/lib/i18n";
import { USE_VERSION_ORDER, USE_VERSION_META } from "@/lib/use-constants";
import { cn } from "@/lib/utils";
import { DocRenderer } from "@/components/docs/doc-renderer";
import { CrossRefSection } from "@/components/docs/cross-ref-section";
import { HandsOnSection } from "@/components/docs/hands-on-section";

const TABS = ["guide", "handsOn", "crossRef"] as const;

export function UseVersionClient({ version, meta }: { version: string; locale: string; meta: any }) {
  const [activeTab, setActiveTab] = useState<string>("guide");
  const t = useTranslations("use_tabs");
  const tSession = useTranslations("use_sessions");
  const locale = useLocale();

  const idx = USE_VERSION_ORDER.indexOf(version as any);
  const prevVersion = idx > 0 ? USE_VERSION_ORDER[idx - 1] : null;
  const nextVersion = idx < USE_VERSION_ORDER.length - 1 ? USE_VERSION_ORDER[idx + 1] : null;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold">
          <span className="font-mono text-[var(--color-accent)]">{version}</span>{" "}
          {tSession(version) || meta.title}
        </h1>
        <p className="mt-1 text-[var(--color-muted)]">{meta.subtitle}</p>
        <p className="mt-2 text-sm text-[var(--color-muted)]">
          {t("keyInsight")}: <em>{meta.keyInsight}</em>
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
        {activeTab === "guide" && <DocRenderer version={version} docType="use" />}
        {activeTab === "handsOn" && <HandsOnSection version={version} />}
        {activeTab === "crossRef" && <CrossRefSection version={version} />}
      </div>

      <div className="mt-8 flex justify-between">
        {prevVersion ? (
          <Link href={`/${locale}/use/${prevVersion}`} className="text-sm text-[var(--color-muted)] hover:text-[var(--color-accent)]">
            ← {prevVersion}: {USE_VERSION_META[prevVersion]?.title}
          </Link>
        ) : <div />}
        {nextVersion ? (
          <Link href={`/${locale}/use/${nextVersion}`} className="text-sm text-[var(--color-muted)] hover:text-[var(--color-accent)]">
            {nextVersion}: {USE_VERSION_META[nextVersion]?.title} →
          </Link>
        ) : <div />}
      </div>
    </div>
  );
}
