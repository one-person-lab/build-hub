import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import CatalogView from "@/components/CatalogView";
import { designCounts } from "@/lib/design-counts";
import { routing } from "@/i18n/routing";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const locale = hasLocale(routing.locales, lang) ? lang : "zh";
  if (locale === "en") {
    const D = designCounts("en");
    return {
      title: "Design｜BuildHub · UI & App Icon Style Library",
      description: `${D.webStyles} UI styles, ${D.navStyles} navigation patterns, ${D.authBlocks} auth pages and ${D.footers} footer layouts — open any one to see the real layout. Plus ${D.iconStyles} app-icon styles with real cases and copy-ready AI image prompts.`,
      openGraph: {
        title: "Design｜BuildHub",
        description:
          "UI styles, navigation patterns, auth pages, footers and app icons — each with a screen you can open.",
      },
    };
  }
  const D = designCounts("zh");
  return {
    title: "设计｜BuildHub · 设计风格与 App 图标图鉴",
    description: `${D.webStyles} 种 UI 风格、${D.navStyles} 种导航样式、${D.authBlocks} 个认证页、${D.footers} 种页脚，每条都能点开看真实排版；另有 ${D.iconStyles} 种 App 图标风格，附真实案例和 AI 生图提示词。`,
    openGraph: {
      title: "设计｜BuildHub",
      description: "UI 风格、导航样式、认证页、页脚与 App 图标，每条都配能点开的界面。",
    },
  };
}

export default async function DesignPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!hasLocale(routing.locales, lang)) notFound();
  setRequestLocale(lang);
  return <CatalogView catalogKey="design" locale={lang} />;
}
