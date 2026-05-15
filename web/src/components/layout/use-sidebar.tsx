"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { USE_CATEGORIES, USE_VERSION_META } from "@/lib/use-constants";
import { useTranslations } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const CATEGORY_DOT_BG: Record<string, string> = {
  setup: "bg-blue-500", workflow: "bg-emerald-500", security: "bg-red-500",
  integration: "bg-purple-500", collaboration: "bg-amber-500", advanced: "bg-cyan-500",
};

export function UseSidebar() {
  const pathname = usePathname();
  const locale = pathname.split("/")[1] || "en";
  const t = useTranslations("use_sessions");

  return (
    <nav className="hidden w-56 shrink-0 md:block">
      <div className="sticky top-[calc(3.5rem+2rem)] space-y-5">
        {USE_CATEGORIES.map((cat) => (
          <div key={cat.id}>
            <div className="flex items-center gap-1.5 pb-1.5">
              <span className={cn("h-2 w-2 rounded-full", CATEGORY_DOT_BG[cat.id])} />
              <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                {cat.label}
              </span>
            </div>
            <ul className="space-y-0.5">
              {cat.versions.map((vId) => {
                const meta = USE_VERSION_META[vId];
                const href = `/${locale}/use/${vId}`;
                const isActive = pathname === href || pathname === `${href}/`;
                return (
                  <li key={vId}>
                    <Link href={href} className={cn("block rounded-md px-2.5 py-1.5 text-sm transition-colors", isActive ? "bg-zinc-100 font-medium text-zinc-900 dark:bg-zinc-800 dark:text-white" : "text-zinc-500 hover:bg-zinc-50 hover:text-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800/50 dark:hover:text-zinc-300")}>
                      <span className="font-mono text-xs">{vId}</span>
                      <span className="ml-1.5">{t(vId) || meta?.title}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </nav>
  );
}
