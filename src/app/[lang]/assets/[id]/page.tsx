import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import AssetDetailView, { type AssetStyle } from "@/components/AssetDetailView";
import assetsData from "@/data/assets.json";
import enAssetsData from "@/data/en-assets.json";
import { routing, type Locale } from "@/i18n/routing";

type Category = { key: string; label: string; styles: AssetStyle[] };
type Lib = { title: string; subtitle: string; categories: Category[] };

const LIBS: Record<Locale, Lib> = {
  zh: assetsData as unknown as Lib,
  en: enAssetsData as unknown as Lib,
};

const BY_ID: Record<Locale, Map<string, { style: AssetStyle; cat: Category }>> = {
  zh: new Map(),
  en: new Map(),
};
for (const locale of routing.locales) {
  for (const c of LIBS[locale].categories) {
    for (const s of c.styles) BY_ID[locale].set(s.id, { style: s, cat: c });
  }
}

export async function generateStaticParams({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const locale = hasLocale(routing.locales, lang) ? lang : "zh";
  return LIBS[locale].categories.flatMap((c) => c.styles.map((s) => ({ id: s.id })));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; id: string }>;
}): Promise<Metadata> {
  const { lang, id } = await params;
  const locale = hasLocale(routing.locales, lang) ? lang : "zh";
  const hit = BY_ID[locale].get(id);
  if (!hit) return {};
  const { style, cat } = hit;
  const section = locale === "en" ? "Design" : "设计";
  return {
    title: `${style.name} ${cat.label}｜${section} · BuildHub`,
    description: style.tagline,
    openGraph: {
      title: `${style.name} ${cat.label}｜${section}`,
      description: style.tagline,
    },
  };
}

export default async function AssetDetailPage({
  params,
}: {
  params: Promise<{ lang: string; id: string }>;
}) {
  const { lang, id } = await params;
  if (!hasLocale(routing.locales, lang)) notFound();
  setRequestLocale(lang);
  const hit = BY_ID[lang].get(id);
  if (!hit) notFound();
  const related = hit.cat.styles
    .filter((s) => s.id !== id)
    .map((s) => ({ id: s.id, name: s.name }));
  const prefix = lang === "en" ? "/en" : "";
  return (
    <AssetDetailView
      style={hit.style}
      locale={lang}
      backHref={`${prefix}/design`}
      related={related}
      kind={hit.cat.key === "app-icon-style" ? "app-icon" : "logo"}
    />
  );
}
