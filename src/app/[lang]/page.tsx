import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import HomeView from "@/components/HomeView";
import { routing } from "@/i18n/routing";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  if (lang !== "en") return {};
  return {
    title: "BuildHub | AI-Powered Software Creation Asset Platform",
    description:
      "BuildHub is an AI-powered software creation asset platform. It gathers the knowledge, skills and creative resources a software build needs, and uses AI agents to help you find, understand, combine and apply them — so building software products takes less effort.",
  };
}

export default async function Home({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!hasLocale(routing.locales, lang)) notFound();
  setRequestLocale(lang);
  return <HomeView locale={lang} />;
}
