import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import TermDetail from "@/components/TermDetail";
import termsData from "@/data/terms.json";
import enTermsData from "@/data/en-terms.json";
import type { Term } from "@/lib/types";
import { routing, type Locale } from "@/i18n/routing";

const TERMS: Record<Locale, Term[]> = {
  zh: termsData as unknown as Term[],
  en: enTermsData as unknown as Term[],
};

const BY_SLUG: Record<Locale, Map<string, Term>> = { zh: new Map(), en: new Map() };
for (const locale of routing.locales) {
  for (const t of TERMS[locale]) BY_SLUG[locale].set(t.slug, t);
}

export async function generateStaticParams({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const locale = hasLocale(routing.locales, lang) ? lang : "zh";
  return TERMS[locale].map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}): Promise<Metadata> {
  const { lang, slug } = await params;
  const locale = hasLocale(routing.locales, lang) ? lang : "zh";
  const term = BY_SLUG[locale].get(slug);
  if (!term) return {};
  const isEn = locale === "en";
  return {
    title: isEn
      ? `${term.name}${term.en ? ` (${term.en})` : ""} | BuildHub`
      : `${term.name}${term.en ? `（${term.en}）` : ""}是什么｜BuildHub`,
    description: term.summaryLead || term.quote,
  };
}

export default async function TermPage({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}) {
  const { lang, slug } = await params;
  if (!hasLocale(routing.locales, lang)) notFound();
  setRequestLocale(lang);
  const term = BY_SLUG[lang].get(slug);
  if (!term) notFound();
  return <TermDetail term={term} locale={lang} />;
}
