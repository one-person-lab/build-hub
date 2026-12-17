import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import ProductDetailView, { type ProductDetail } from "@/components/ProductDetailView";
import { resolveRelated } from "@/lib/related";
import productsData from "@/data/products.json";
import enProductsData from "@/data/en-products.json";
import { routing, type Locale } from "@/i18n/routing";

type RawProduct = ProductDetail;
type RawCategory = { key: string; label: string; products: RawProduct[] };
type RawLib = { title: string; subtitle: string; categories: RawCategory[] };

const LIBS: Record<Locale, RawLib> = {
  zh: productsData as unknown as RawLib,
  en: enProductsData as unknown as RawLib,
};

const BY_ID: Record<Locale, Map<string, { product: RawProduct; label: string }>> = {
  zh: new Map(),
  en: new Map(),
};
for (const locale of routing.locales) {
  for (const c of LIBS[locale].categories) {
    for (const p of c.products) BY_ID[locale].set(p.id, { product: p, label: c.label });
  }
}

export async function generateStaticParams({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const locale = hasLocale(routing.locales, lang) ? lang : "zh";
  return LIBS[locale].categories.flatMap((c) =>
    c.products.map((p) => ({ id: p.id })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; id: string }>;
}): Promise<Metadata> {
  const { lang, id } = await params;
  const locale = hasLocale(routing.locales, lang) ? lang : "zh";
  const entry = BY_ID[locale].get(id);
  if (!entry) return {};
  const isEn = locale === "en";
  return {
    title: isEn
      ? `${entry.product.name}｜Showcase · BuildHub`
      : `${entry.product.name} 好在哪｜产品图鉴 · BuildHub`,
    description: entry.product.tagline,
    openGraph: {
      title: isEn
        ? `${entry.product.name}｜Showcase`
        : `${entry.product.name}｜产品图鉴`,
      description: entry.product.tagline,
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ lang: string; id: string }>;
}) {
  const { lang, id } = await params;
  if (!hasLocale(routing.locales, lang)) notFound();
  setRequestLocale(lang);
  const entry = BY_ID[lang].get(id);
  if (!entry) notFound();
  const { product, label } = entry;
  const lib = LIBS[lang];
  const categories = lib.categories.map((c) => ({ key: c.key, label: c.label }));
  const prefix = lang === "en" ? "/en" : "";
  return (
    <ProductDetailView
      product={product}
      locale={lang}
      categoryLabel={label}
      backHref={`${prefix}/products`}
      categories={categories}
      currentCategory={product.category}
      related={resolveRelated(product.related, lang, product.id)}
    />
  );
}
