import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { PlatformDetail } from "@/components/ArchitectureView";
import { ARCHITECTURE_PLATFORMS } from "@/data/architecture-diagrams";
import { routing } from "@/i18n/routing";

export async function generateStaticParams({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (lang !== "zh") return [];
  return ARCHITECTURE_PLATFORMS.map((p) => ({ platform: p.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; platform: string }>;
}): Promise<Metadata> {
  const { platform: id } = await params;
  const p = ARCHITECTURE_PLATFORMS.find((x) => x.id === id);
  if (!p) return {};
  return {
    title: `${p.name} · 架构｜BuildHub`,
    description: p.tagline,
    openGraph: { title: `${p.name} · 架构｜BuildHub`, description: p.tagline },
  };
}

export default async function PlatformPage({
  params,
}: {
  params: Promise<{ lang: string; platform: string }>;
}) {
  const { lang, platform: id } = await params;
  if (!hasLocale(routing.locales, lang) || lang !== "zh") notFound();
  setRequestLocale(lang);
  const p = ARCHITECTURE_PLATFORMS.find((x) => x.id === id);
  if (!p) notFound();
  return <PlatformDetail platform={p} />;
}
