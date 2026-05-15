"use client";

import { useMemo } from "react";
import { useLocale } from "@/lib/i18n";
import docsData from "@/data/generated/docs.json";
import useDocsData from "@/data/generated/use-docs.json";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import remarkRehype from "remark-rehype";
import rehypeRaw from "rehype-raw";
import rehypeHighlight from "rehype-highlight";
import rehypeStringify from "rehype-stringify";

interface DocEntry {
  version: string;
  locale: string;
  content: string;
}

interface DocRendererProps {
  version: string;
  docType?: "learn" | "use";
}

function renderMarkdown(md: string): string {
  const result = unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkRehype, { allowDangerousHtml: true })
    .use(rehypeRaw)
    .use(rehypeHighlight, { detect: false, ignoreMissing: true })
    .use(rehypeStringify)
    .processSync(md);
  return String(result);
}

function postProcessHtml(html: string): string {
  html = html.replace(
    /<pre><code class="hljs language-(\w+)">/g,
    '<pre class="code-block" data-language="$1"><code class="hljs language-$1">'
  );
  html = html.replace(
    /<pre><code(?! class="hljs)([^>]*)>/g,
    '<pre class="ascii-diagram"><code$1>'
  );
  html = html.replace(/<blockquote>/, '<blockquote class="hero-callout">');
  html = html.replace(/<h1>.*?<\/h1>\n?/, "");
  html = html.replace(
    /<ol start="(\d+)">/g,
    (_, start) => `<ol style="counter-reset:step-counter ${parseInt(start) - 1}">`
  );
  return html;
}

export function DocRenderer({ version, docType = "learn" }: DocRendererProps) {
  const locale = useLocale();
  const data: DocEntry[] = docType === "use" ? useDocsData : docsData;

  const doc = useMemo(() => {
    const match = data.find((d) => d.version === version && d.locale === locale);
    if (match) return match;
    return data.find((d) => d.version === version && d.locale === "en");
  }, [version, locale, data]);

  if (!doc) {
    return <p className="text-[var(--color-muted)]">Documentation for {version} ({locale}) not found.</p>;
  }

  const html = useMemo(() => {
    const raw = renderMarkdown(doc.content);
    return postProcessHtml(raw);
  }, [doc.content]);

  return (
    <div className="py-4">
      <div className="prose-custom" dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  );
}
