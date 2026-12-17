import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import SkillLibraryView from "@/components/SkillLibraryView";
import { routing } from "@/i18n/routing";

const META = {
  zh: {
    title: "技能库｜BuildHub · 主流 Agent Skills 精选",
    description:
      "精选市面主流、真正好用的 Agent Skills：元技能、工程工作流、设计与前端、图像生成、文档处理、浏览器自动化。每个技能附一键复制的安装命令。",
    openGraph: {
      title: "技能库｜BuildHub",
      description: "主流 Agent Skills 精选，每个技能都带验证过的安装命令。",
    },
  },
  en: {
    title: "Skill Library｜BuildHub · Curated Agent Skills",
    description:
      "Mainstream Agent Skills that earn their place — meta, workflow, design, image generation, documents, browser automation. Every entry ships a one-click install command.",
    openGraph: {
      title: "Skill Library｜BuildHub",
      description:
        "Curated Agent Skills with verified install commands, grouped by purpose.",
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

export default async function SkillsPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!hasLocale(routing.locales, lang)) notFound();
  setRequestLocale(lang);
  return <SkillLibraryView locale={lang} />;
}
