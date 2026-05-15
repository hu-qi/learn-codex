"use client";

import { useMemo } from "react";
import { cn } from "@/lib/utils";
import versionsData from "@/data/generated/versions.json";

interface VersionInfo {
  id: string;
  filename: string;
  source: string;
}

const PYTHON_KEYWORDS = /\b(def|class|import|from|return|if|elif|else|while|for|try|except|finally|with|async|await|yield|lambda|pass|break|continue|raise|is|in|not|and|or|True|False|None)\b/g;
const PYTHON_STRINGS = /("""[\s\S]*?"""|'''[\s\S]*?'''|"[^"]*"|'[^']*')/g;
const PYTHON_COMMENTS = /(#.*$)/gm;
const PYTHON_DECORATORS = /(@\w+)/g;
const PYTHON_SELF = /\bself\b/g;
const PYTHON_NUMBERS = /\b(\d+\.?\d*)\b/g;

function highlightPython(code: string): string {
  return code
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(PYTHON_COMMENTS, '<span class="text-zinc-400 italic">$1</span>')
    .replace(PYTHON_DECORATORS, '<span class="text-amber-400">$1</span>')
    .replace(PYTHON_STRINGS, '<span class="text-emerald-500">$1</span>')
    .replace(PYTHON_KEYWORDS, '<span class="text-blue-400 font-medium">$1</span>')
    .replace(PYTHON_SELF, '<span class="text-purple-400">$1</span>')
    .replace(PYTHON_NUMBERS, '<span class="text-orange-400">$1</span>');
}

interface SourceViewerProps {
  version: string;
}

export function SourceViewer({ version }: SourceViewerProps) {
  const versionInfo = useMemo(() => {
    return (versionsData as VersionInfo[]).find((v) => v.id === version);
  }, [version]);

  if (!versionInfo || !versionInfo.source) {
    return <p className="text-[var(--color-muted)]">Source code for {version} not available.</p>;
  }

  const lines = versionInfo.source.split("\n");
  const filename = versionInfo.filename || `${version}.py`;

  return (
    <div className="overflow-hidden rounded-lg border border-[var(--color-border)]">
      <div className="flex items-center gap-2 border-b border-[var(--color-border)] bg-zinc-100 px-4 py-2 dark:bg-zinc-800">
        <div className="h-3 w-3 rounded-full bg-red-400" />
        <div className="h-3 w-3 rounded-full bg-yellow-400" />
        <div className="h-3 w-3 rounded-full bg-green-400" />
        <span className="ml-2 text-xs text-[var(--color-muted)]">{filename}</span>
      </div>
      <div className="max-h-[600px] overflow-auto bg-zinc-950">
        <table className="w-full border-collapse font-mono text-[10px] leading-[1.6] sm:text-xs sm:leading-[1.7]">
          <tbody>
            {lines.map((line, i) => (
              <tr key={i} className="hover:bg-zinc-800/50">
                <td className="select-none border-r border-zinc-800 px-3 py-0.5 text-right text-zinc-500">{i + 1}</td>
                <td className="px-4 py-0.5 whitespace-pre" dangerouslySetInnerHTML={{ __html: highlightPython(line) || "&nbsp;" }} />
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
