import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound, permanentRedirect } from "next/navigation";
import { routing } from "@/i18n/routing";

export const metadata: Metadata = {
  title: "原理｜BuildHub",
  robots: { index: false, follow: false },
};

// 原理词条已并入「概念 → AI」，旧地址永久跳转，避免外链失效
export default async function PrinciplesPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!hasLocale(routing.locales, lang) || lang !== "zh") notFound();
  setRequestLocale(lang);
  permanentRedirect("/topics/ai");
}
