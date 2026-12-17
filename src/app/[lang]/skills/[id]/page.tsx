import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import SkillDetailView, { type SkillDetail } from "@/components/SkillDetailView";
import { resolveRelated } from "@/lib/related";
import skillsData from "@/data/skills.json";
import enSkillsData from "@/data/en-skills.json";
import { routing, type Locale } from "@/i18n/routing";

type RawSkill = {
  id: string;
  category: string;
  name: string;
  tagline: string;
  overview: string;
  features: string[];
  useCases: string[];
  bestFor: string;
  pricing: string;
  platform: string;
  author?: string;
  official?: string;
  repo?: string;
  install?: string;
  installs?: string;
  logo?: string;
  tags?: string[];
  related?: string[];
};
type RawCategory = { key: string; label: string; skills: RawSkill[] };
type RawLib = { title: string; subtitle: string; categories: RawCategory[] };

const LIBS: Record<Locale, RawLib> = {
  zh: skillsData as unknown as RawLib,
  en: enSkillsData as unknown as RawLib,
};

const BY_ID: Record<Locale, Map<string, { skill: RawSkill; label: string }>> = {
  zh: new Map(),
  en: new Map(),
};
for (const locale of routing.locales) {
  for (const c of LIBS[locale].categories) {
    for (const s of c.skills) BY_ID[locale].set(s.id, { skill: s, label: c.label });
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
    c.skills.map((s) => ({ id: s.id })),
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
  const libName = isEn ? "Skill Library" : "技能库";
  return {
    title: isEn
      ? `${entry.skill.name}｜${libName} · BuildHub`
      : `${entry.skill.name} 是什么｜${libName} · BuildHub`,
    description: entry.skill.tagline,
    openGraph: {
      title: `${entry.skill.name}｜${libName}`,
      description: entry.skill.tagline,
    },
  };
}

export default async function SkillDetailPage({
  params,
}: {
  params: Promise<{ lang: string; id: string }>;
}) {
  const { lang, id } = await params;
  if (!hasLocale(routing.locales, lang)) notFound();
  setRequestLocale(lang);
  const entry = BY_ID[lang].get(id);
  if (!entry) notFound();
  const { skill, label } = entry;
  const lib = LIBS[lang];
  const categories = lib.categories.map((c) => ({ key: c.key, label: c.label }));
  const prefix = lang === "en" ? "/en" : "";
  return (
    <SkillDetailView
      skill={skill as SkillDetail}
      locale={lang}
      categoryLabel={label}
      backHref={`${prefix}/skills`}
      categories={categories}
      currentCategory={skill.category}
      related={resolveRelated(skill.related, lang, skill.id)}
    />
  );
}
