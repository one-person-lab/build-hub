import type { Metadata } from "next";
import type { ReactNode } from "react";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import ProtoRoot from "@/components/proto/ProtoRoot";
import "@/components/proto/proto.css";
import { routing } from "@/i18n/routing";

export const metadata: Metadata = {
  title: "无人机 Copilot · 交互原型",
  description: "无人机 Copilot 前后台高保真交互原型（模拟数据，不连接真实设备）。",
  robots: { index: false, follow: false },
  /* 子域 uav.buildhub.cn 上的独立标识：不跟主站的金色 B 混用 */
  icons: { icon: "/uav-icon.svg", apple: "/uav-icon-180.png" },
};

// 原型仅中文，不对外提供英文版
export default async function ProtoLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!hasLocale(routing.locales, lang) || lang !== "zh") notFound();
  setRequestLocale(lang);
  return <ProtoRoot>{children}</ProtoRoot>;
}
