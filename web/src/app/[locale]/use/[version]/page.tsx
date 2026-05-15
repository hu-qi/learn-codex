import { USE_VERSION_ORDER, USE_VERSION_META } from "@/lib/use-constants";
import { UseVersionClient } from "./client";
import { notFound } from "next/navigation";

export function generateStaticParams() {
  return USE_VERSION_ORDER.map((version) => ({ version }));
}

export default async function UseVersionPage({ params }: { params: Promise<{ version: string; locale: string }> }) {
  const { version, locale } = await params;
  const meta = USE_VERSION_META[version];
  if (!meta) notFound();

  return <UseVersionClient version={version} locale={locale} meta={meta} />;
}
