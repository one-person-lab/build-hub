import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import FavoritesView from "@/components/FavoritesView";
import { PLANS } from "@/lib/plans";
import { routing } from "@/i18n/routing";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  return {
    title: lang === "en" ? "My favorites · BuildHub" : "我的收藏 · BuildHub",
    robots: { index: false, follow: false },
  };
}

export default async function FavoritesPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!hasLocale(routing.locales, lang)) notFound();
  setRequestLocale(lang);
  return (
    <FavoritesView
      locale={lang}
      plans={PLANS.map((p) => ({ key: p.key, name: p.name, money: p.money, days: p.days }))}
    />
  );
}
