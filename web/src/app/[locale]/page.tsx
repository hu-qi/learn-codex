"use client";

import Link from "next/link";
import { useTranslations, useLocale } from "@/lib/i18n";
import { LAYERS, VERSION_META, VERSION_ORDER } from "@/lib/constants";
import { USE_CATEGORIES, USE_VERSION_META, USE_VERSION_ORDER } from "@/lib/use-constants";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

const LAYER_COLORS: Record<string, string> = {
  tools: "bg-blue-500", planning: "bg-emerald-500", memory: "bg-purple-500",
  interface: "bg-amber-500", architecture: "bg-red-500", security: "bg-pink-500", advanced: "bg-cyan-500",
};

const USE_CAT_COLORS: Record<string, string> = {
  setup: "bg-blue-500", workflow: "bg-emerald-500", security: "bg-red-500",
  integration: "bg-purple-500", collaboration: "bg-amber-500", advanced: "bg-cyan-500",
};

export default function HomePage() {
  const t = useTranslations();
  const tSession = useTranslations("sessions");
  const tLayer = useTranslations("layer_labels");
  const tUseSession = useTranslations("use_sessions");
  const tUseHero = useTranslations("use_hero");
  const locale = useLocale();

  return (
    <div>
      {/* Hero */}
      <div className="mb-16 text-center">
        <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-5xl font-bold tracking-tight">
          {t("hero")?.title || "Learn Codex"}
        </motion.h1>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="mt-4 text-lg text-[var(--color-muted)]">
          {t("hero")?.subtitle || "Build an AI coding agent from scratch"}
        </motion.p>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="mt-2 text-sm text-[var(--color-muted)]">
          {t("hero")?.codex_ref || "Based on OpenAI Codex source code"}
        </motion.p>
      </div>

      {/* Learning Path */}
      <div className="mb-12">
        <h2 className="mb-6 text-2xl font-bold">Learning Path</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {VERSION_ORDER.map((vId, i) => {
            const meta = VERSION_META[vId];
            return (
              <motion.div key={vId} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <Link href={`/${locale}/${vId}`} className="group block rounded-lg border border-[var(--color-border)] p-4 transition-all hover:border-[var(--color-accent)] hover:shadow-md">
                  <div className="flex items-center gap-2">
                    <span className={cn("h-2 w-2 rounded-full", LAYER_COLORS[meta.layer])} />
                    <span className="font-mono text-sm text-[var(--color-muted)]">{vId}</span>
                  </div>
                  <h3 className="mt-2 font-semibold group-hover:text-[var(--color-accent)]">{tSession(vId) || meta.title}</h3>
                  <p className="mt-1 text-sm text-[var(--color-muted)]">{meta.subtitle}</p>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Layers Overview */}
      <div className="mb-12">
        <h2 className="mb-6 text-2xl font-bold">Architecture Layers</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {LAYERS.map((layer) => (
            <div key={layer.id} className="rounded-lg border border-[var(--color-border)] p-4">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full" style={{ backgroundColor: layer.color }} />
                <h3 className="font-semibold">{tLayer(layer.id)}</h3>
              </div>
              <div className="mt-2 flex flex-wrap gap-1">
                {layer.versions.map((v) => (
                  <Link key={v} href={`/${locale}/${v}`} className="rounded-md bg-[var(--color-border)] px-2 py-0.5 text-xs font-mono transition-colors hover:bg-[var(--color-accent)] hover:text-white">
                    {v}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Use Codex Section */}
      <div className="mb-12">
        <h2 className="mb-2 text-2xl font-bold">{tUseHero("title")}</h2>
        <p className="mb-6 text-[var(--color-muted)]">{tUseHero("description")}</p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {USE_VERSION_ORDER.map((vId, i) => {
            const meta = USE_VERSION_META[vId];
            return (
              <motion.div key={vId} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <Link href={`/${locale}/use/${vId}`} className="group block rounded-lg border border-[var(--color-border)] p-4 transition-all hover:border-[var(--color-accent)] hover:shadow-md">
                  <div className="flex items-center gap-2">
                    <span className={cn("h-2 w-2 rounded-full", USE_CAT_COLORS[meta.category])} />
                    <span className="font-mono text-sm text-[var(--color-muted)]">{vId}</span>
                  </div>
                  <h3 className="mt-2 font-semibold group-hover:text-[var(--color-accent)]">{tUseSession(vId) || meta.title}</h3>
                  <p className="mt-1 text-sm text-[var(--color-muted)]">{meta.subtitle}</p>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Use Categories Overview */}
      <div>
        <h2 className="mb-6 text-2xl font-bold">Usage Categories</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {USE_CATEGORIES.map((cat) => (
            <div key={cat.id} className="rounded-lg border border-[var(--color-border)] p-4">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full" style={{ backgroundColor: cat.color }} />
                <h3 className="font-semibold">{cat.label}</h3>
              </div>
              <div className="mt-2 flex flex-wrap gap-1">
                {cat.versions.map((v) => (
                  <Link key={v} href={`/${locale}/use/${v}`} className="rounded-md bg-[var(--color-border)] px-2 py-0.5 text-xs font-mono transition-colors hover:bg-[var(--color-accent)] hover:text-white">
                    {v}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
