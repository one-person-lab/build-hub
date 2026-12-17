import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { PracticeDetail } from "@/components/EngineeringView";
import { ENGINEERING_PRACTICES, getPractice } from "@/data/engineering-practices";
import { routing } from "@/i18n/routing";

export async function generateStaticParams({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (lang !== "zh") return [];
  return ENGINEERING_PRACTICES.map((p) => ({ slug: p.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const p = getPractice(slug);
  if (!p) return {};
  return {
    title: `${p.name} · 工程实践｜BuildHub`,
    description: p.tagline,
    openGraph: { title: `${p.name} · 工程实践｜BuildHub`, description: p.tagline },
  };
}

export default async function PracticePage({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}) {
  const { lang, slug } = await params;
  if (!hasLocale(routing.locales, lang) || lang !== "zh") notFound();
  setRequestLocale(lang);
  const p = getPractice(slug);
  if (!p) notFound();
  return <PracticeDetail practice={p} />;
}
