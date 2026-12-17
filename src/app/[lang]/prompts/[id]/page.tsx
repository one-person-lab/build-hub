import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import PromptDetailView, {
  type PromptDetail,
} from "@/components/PromptDetailView";
import promptsData from "@/data/prompts.json";
import enPromptsData from "@/data/en-prompts.json";
import { routing, type Locale } from "@/i18n/routing";

type RawPrompt = {
  id: string;
  category: string;
  name: string;
  tagline: string;
  prompt: string;
  why: string[];
  example: string;
  pitfalls: string[];
  bestFor: string;
  models: string;
  tags?: string[];
};
type RawCategory = { key: string; label: string; prompts: RawPrompt[] };
type RawLib = { title: string; subtitle: string; categories: RawCategory[] };

const LIBS: Record<Locale, RawLib> = {
  zh: promptsData as unknown as RawLib,
  en: enPromptsData as unknown as RawLib,
};

const BY_ID: Record<Locale, Map<string, { prompt: RawPrompt; label: string }>> = {
  zh: new Map(),
  en: new Map(),
};
for (const locale of routing.locales) {
  for (const c of LIBS[locale].categories) {
    for (const p of c.prompts) BY_ID[locale].set(p.id, { prompt: p, label: c.label });
  }
}

export async function generateStaticParams({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const locale = hasLocale(routing.locales, lang) ? lang : "zh";
  return LIBS[locale].categories.flatMap((c) =>
    c.prompts.map((p) => ({ id: p.id })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; id: string }>;
}): Promise<Metadata> {
  const { lang, id } = await params;
  const locale = hasLocale(routing.locales, lang) ? lang : "zh";
  const entry = BY_ID[locale].get(id);
  if (!entry) return {};
  const libName = locale === "en" ? "Prompt Library" : "提示词库";
  return {
    title: `${entry.prompt.name}｜${libName} · BuildHub`,
    description: entry.prompt.tagline,
    openGraph: {
      title: `${entry.prompt.name}｜${libName}`,
      description: entry.prompt.tagline,
    },
  };
}

export default async function PromptDetailPage({
  params,
}: {
  params: Promise<{ lang: string; id: string }>;
}) {
  const { lang, id } = await params;
  if (!hasLocale(routing.locales, lang)) notFound();
  setRequestLocale(lang);
  const entry = BY_ID[lang].get(id);
  if (!entry) notFound();
  const { prompt, label } = entry;
  const lib = LIBS[lang];
  const categories = lib.categories.map((c) => ({ key: c.key, label: c.label }));
  const prefix = lang === "en" ? "/en" : "";
  return (
    <PromptDetailView
      prompt={prompt as PromptDetail}
      locale={lang}
      categoryLabel={label}
      backHref={`${prefix}/prompts`}
      categories={categories}
      currentCategory={prompt.category}
    />
  );
}
