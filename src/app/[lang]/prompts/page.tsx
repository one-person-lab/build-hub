import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import PromptLibraryView from "@/components/PromptLibraryView";
import { routing } from "@/i18n/routing";

const META = {
  zh: {
    title: "提示词库｜BuildHub · Vibe Coding 全流程提示词",
    description:
      "按做产品的流程分类的提示词合集：说清需求、生成代码、调试报错、优化重构、加功能、部署上线，外加知识库整理。每条都给可复制全文，并讲清楚为什么这么写。",
    openGraph: {
      title: "提示词库｜BuildHub",
      description: "Vibe Coding 全流程提示词，每条可一键复制，附原理拆解与避坑指南。",
    },
  },
  en: {
    title: "Prompt Library｜BuildHub · Prompts for the whole vibe coding loop",
    description:
      "Prompts organized by the build loop: define the ask, generate code, fix errors, clean up, add features, ship it - plus sorting your knowledge base. Copy-ready, each with a breakdown of why it works.",
    openGraph: {
      title: "Prompt Library｜BuildHub",
      description:
        "Prompts for the whole vibe coding loop. One-click copy, plus why it works and where it bites.",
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

export default async function PromptsPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!hasLocale(routing.locales, lang)) notFound();
  setRequestLocale(lang);
  return <PromptLibraryView locale={lang} />;
}
