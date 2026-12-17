import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import CatalogView from "@/components/CatalogView";
import { routing } from "@/i18n/routing";

const META = {
  zh: {
    title: "动效｜BuildHub · 161 个轮播与交互动效",
    description:
      "161 个轮播与交互动效：157 个收录自 21st.dev，卡片上直接播放原版演示，另有 4 个能在站内上手操作。按 3D 透视、堆叠扇形、弧形轮盘等 9 类交互形态整理，点开卡片看原链与可复制的提示词。",
    openGraph: {
      title: "动效｜BuildHub",
      description: "161 个轮播与交互动效，按交互形态分类，点开任意卡片看预览与原链。",
    },
  },
  en: {
    title: "Motion｜BuildHub · 161 carousels & motion components",
    description:
      "161 carousel and motion components: 157 carousels curated from 21st.dev that play their original demo videos on the cards, plus 4 you can operate in place — grouped into 9 interaction types. Open any card for the original link and a copyable prompt.",
    openGraph: {
      title: "Motion｜BuildHub",
      description: "161 carousels and motion components, grouped by interaction type.",
    },
  },
} as const;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  return META[hasLocale(routing.locales, lang) ? lang : "zh"];
}

export default async function DistillIndexPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!hasLocale(routing.locales, lang)) notFound();
  setRequestLocale(lang);
  return <CatalogView catalogKey="motion" locale={lang} />;
}
