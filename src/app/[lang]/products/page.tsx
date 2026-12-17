import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import ProductLibraryView from "@/components/ProductLibraryView";
import { routing } from "@/i18n/routing";

const META = {
  zh: {
    title: "产品图鉴｜BuildHub · 优秀网站与 App 的收藏",
    description: "AI 工具、设计创意、效率工具、灵感网站：好在哪、适合谁。",
    openGraph: {
      title: "产品图鉴｜BuildHub",
      description: "优秀网站与 App 的收藏，只说它们好在哪、适合谁。",
    },
  },
  en: {
    title: "Showcase｜BuildHub · A collection of great products",
    description:
      "AI tools, design, productivity and inspiration sites: why they are good and who they fit.",
    openGraph: {
      title: "Showcase｜BuildHub",
      description: "A collection of great websites and apps, and why they stand out.",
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

export default async function ProductsPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!hasLocale(routing.locales, lang)) notFound();
  setRequestLocale(lang);
  return <ProductLibraryView locale={lang} />;
}
