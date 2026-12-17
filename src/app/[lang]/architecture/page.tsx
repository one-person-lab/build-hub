import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArchitectureIndex } from "@/components/ArchitectureView";
import explainers from "@/data/explainers.json";
import { BOOKS, DRONE_BOOK_ID } from "@/lib/drone-book";
import { routing } from "@/i18n/routing";

export const metadata: Metadata = {
  title: "架构与案例｜BuildHub",
  description: "查看平台架构图、关键请求链路和实现取舍。",
};

export default async function ArchitecturePage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!hasLocale(routing.locales, lang) || lang !== "zh") notFound();
  setRequestLocale(lang);
  const droneBook = BOOKS[DRONE_BOOK_ID];

  return (
    <ArchitectureIndex>
      <section className="cat-section arc-case-section" id="case-studies">
        <h2 className="cat-title">项目案例</h2>
        <ul className="arc-case-list">
          <li>
            <h3>{droneBook.title}</h3>
            <p>同一个系列，从资料问答到 Copilot。手册按专题解释实现。</p>
            <ul>
              <li><Link href="/explains/drone-qa-assistant">资料问答助手</Link></li>
              <li><Link href="/explains/drone-copilot">Copilot 架构与请求链路</Link></li>
              <li><Link href={`/explains/${DRONE_BOOK_ID}`}>实现手册</Link></li>
            </ul>
          </li>
          <li>
            <h3><Link href="/explains/qiankun-data-platform">乾坤数据平台</Link></h3>
            <p>{explainers["qiankun-data-platform"].oneLiner}</p>
          </li>
        </ul>
      </section>
    </ArchitectureIndex>
  );
}
