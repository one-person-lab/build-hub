import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import RawPageView, { getRawTitle } from "@/components/RawPageView";
import { routing } from "@/i18n/routing";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const locale = hasLocale(routing.locales, lang) ? lang : "zh";
  return {
    title:
      getRawTitle("anti-ai-flavor", locale) ??
      (locale === "en" ? "Avoid AI Slop" : "防止 AI 味儿"),
  };
}

export default async function AntiAiFlavorPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!hasLocale(routing.locales, lang)) notFound();
  setRequestLocale(lang);
  return <RawPageView pageKey="anti-ai-flavor" locale={lang} />;
}
