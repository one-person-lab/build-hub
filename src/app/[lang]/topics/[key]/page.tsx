import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import CatalogView from "@/components/CatalogView";
import catalogsData from "@/data/catalogs.json";
import enCatalogsData from "@/data/en-catalogs.json";
import type { Catalog } from "@/lib/types";
import { routing, type Locale } from "@/i18n/routing";

const CATALOGS: Record<Locale, Catalog[]> = {
  zh: catalogsData as Catalog[],
  en: enCatalogsData as Catalog[],
};

// 设计、动效（中文另有选型）已独立为顶级路由，不再走 /topics
const STANDALONE: Record<Locale, Set<string>> = {
  zh: new Set(["design", "motion", "stack"]),
  en: new Set(["design", "motion"]),
};

export async function generateStaticParams({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const locale = hasLocale(routing.locales, lang) ? lang : "zh";
  return CATALOGS[locale]
    .filter((c) => !STANDALONE[locale].has(c.key))
    .map((c) => ({ key: c.key }));
}

export default async function TopicPage({
  params,
}: {
  params: Promise<{ lang: string; key: string }>;
}) {
  const { lang, key } = await params;
  if (!hasLocale(routing.locales, lang)) notFound();
  setRequestLocale(lang);
  const catalog = CATALOGS[lang].find(
    (c) => c.key === key && !STANDALONE[lang].has(c.key),
  );
  if (!catalog) notFound();
  return <CatalogView catalogKey={key} locale={lang} />;
}
