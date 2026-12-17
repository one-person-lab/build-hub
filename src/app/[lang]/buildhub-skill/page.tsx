import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import BuildHubSkillView from "@/components/BuildHubSkillView";
import { routing } from "@/i18n/routing";

const META = {
  zh: {
    title: "BuildHub Skill｜为 Agent 补全准确的前端术语",
    description:
      "安装到 Claude Code、Cursor 等 Agent 的术语 Skill：将模糊描述改写为规范需求，主动提示相关术语并链接到带示例的 BuildHub 词条页。一条指令即可安装。",
  },
  en: {
    title: "BuildHub Skill | Accurate frontend terminology for your agent",
    description:
      "A terminology skill for Claude Code, Cursor and any agent: rewrites vague descriptions into precise requirements, surfaces relevant terms, and links to BuildHub entries with live demos. One prompt to install.",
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

export default async function BuildHubSkillPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!hasLocale(routing.locales, lang)) notFound();
  setRequestLocale(lang);
  return <BuildHubSkillView locale={lang} />;
}
