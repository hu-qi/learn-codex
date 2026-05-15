import { VERSION_ORDER, VERSION_META } from "@/lib/constants";
import { VersionClient } from "./client";
import { notFound } from "next/navigation";

export function generateStaticParams() {
  return VERSION_ORDER.map((version) => ({ version }));
}

export default async function VersionPage({ params }: { params: Promise<{ version: string; locale: string }> }) {
  const { version, locale } = await params;
  const meta = VERSION_META[version];
  if (!meta) notFound();

  return <VersionClient version={version} locale={locale} meta={meta} />;
}
