import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { PathsIndex } from "@/components/PathsView";
import { routing } from "@/i18n/routing";

export const metadata: Metadata = {
  title: "项目路径｜BuildHub",
  description: "按步骤完成第一个产品官网或 AI 应用。每一步都附参考材料和完成标准。",
};

export default async function PathsPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!hasLocale(routing.locales, lang) || lang !== "zh") notFound();
  setRequestLocale(lang);
  return <PathsIndex />;
}
