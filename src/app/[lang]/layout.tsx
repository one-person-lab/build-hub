import type { Metadata, Viewport } from "next";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import "../globals.css";
import SiteNav from "@/components/SiteNav";
import SiteFooter from "@/components/SiteFooter";
import { AuthModalHost } from "@/components/AuthModal";
import { CopyLimitHost } from "@/components/CopyLimitHost";
import { ProModalHost } from "@/components/ProModalHost";
import { THEME_INIT_SCRIPT } from "@/lib/theme";
import { routing } from "@/i18n/routing";

/* 手机浏览器地址栏配色：站内默认深色，取 --ground 深色档 */
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#14151a",
};

const META = {
  zh: {
    title: "BuildHub｜软件构建知识库",
    description:
      "概念、界面参考、提示词、技能和动手路径。站内阅读免费；PRO 解锁无限复制与收藏。",
    ogTitle: "BuildHub｜把会的东西，变成可用的材料。",
    ogImage: "/assets/social-card-zh-v2.png",
    htmlLang: "zh-CN",
  },
  en: {
    title: "BuildHub | AI-Powered Software Creation Asset Platform",
    description:
      "BuildHub is an AI-powered software creation asset platform. It gathers the knowledge, skills and creative resources a software build needs, and uses AI agents to help you find, understand, combine and apply them — so building software products takes less effort.",
    ogTitle: "BuildHub",
    ogImage: "/assets/social-card-zh-v2.png",
    htmlLang: "en",
  },
} as const;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const m = META[hasLocale(routing.locales, lang) ? lang : "zh"];
  return {
    metadataBase: new URL(
      process.env.NEXT_PUBLIC_SITE_URL || process.env.APP_URL || "http://localhost:3000",
    ),
    title: m.title,
    description: m.description,
    icons: {
      icon: [{ url: "/favicon.ico", type: "image/x-icon" }, "/icon.svg"],
      apple: "/assets/buildhub-mark-180.png",
    },
    openGraph: {
      siteName: "BuildHub",
      title: m.ogTitle,
      description: m.description,
      images: [m.ogImage],
    },
  };
}

export function generateStaticParams() {
  return routing.locales.map((lang) => ({ lang }));
}

export default async function RootLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}>) {
  const { lang } = await params;
  if (!hasLocale(routing.locales, lang)) notFound();
  setRequestLocale(lang);
  const m = META[lang];

  return (
    <html lang={m.htmlLang} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <script
          async
          defer
          src="https://stat.buildhub.cn/script.js"
          data-website-id="cc7d51ce-8cc5-476b-aef7-9e2e0c3a5cd5"
        />
      </head>
      <body>
        <NextIntlClientProvider>
          <div className="site-shell">
            <SiteNav />
            {children}
            <SiteFooter />
            <AuthModalHost />
            <ProModalHost />
            <CopyLimitHost />
          </div>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
