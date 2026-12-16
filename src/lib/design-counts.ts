import zhAssets from "@/data/assets.json";
import enAssets from "@/data/en-assets.json";
import catalogs from "@/data/catalogs.json";
import enCatalogs from "@/data/en-catalogs.json";

type Locale = "zh" | "en";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyRecord = Record<string, any>;

const ASSETS: Record<Locale, AnyRecord[]> = {
  zh: (zhAssets as unknown as AnyRecord).categories.flatMap((c: AnyRecord) =>
    c.styles.map((s: AnyRecord) => ({ ...s, categoryLabel: c.name }))
  ),
  en: (enAssets as unknown as AnyRecord).categories.flatMap((c: AnyRecord) =>
    c.styles.map((s: AnyRecord) => ({ ...s, categoryLabel: c.name }))
  ),
};

const DESIGN_CATALOG: Record<Locale, AnyRecord | undefined> = {
  zh: (catalogs as unknown as AnyRecord[]).find((c) => c.key === "design"),
  en: (enCatalogs as unknown as AnyRecord[]).find((c) => c.key === "design"),
};

function designRefs(locale: Locale): { web: AnyRecord[]; libs: AnyRecord[] } {
  const c = DESIGN_CATALOG[locale] ?? DESIGN_CATALOG.zh;
  const groups = Array.isArray(c?.groups) ? c.groups : [];
  return {
    web: groups
      .filter((g: AnyRecord) => g.category === "web-style")
      .flatMap((g: AnyRecord) => (Array.isArray(g.terms) ? g.terms : [])),
    libs: groups
      .filter((g: AnyRecord) => g.category === "icon-lib")
      .flatMap((g: AnyRecord) => (Array.isArray(g.terms) ? g.terms : [])),
  };
}

function iconStyles(locale: Locale): AnyRecord[] {
  return ASSETS[locale] ?? ASSETS.zh;
}

export type DesignCounts = {
  webStyles: number;
  navStyles: number;
  authBlocks: number;
  footers: number;
  iconStyles: number;
  iconLibs: number;
};

/** /design 页 metadata 用：每个分类的条数都从数据里数出来 */
export function designCounts(locale: Locale = "zh"): DesignCounts {
  const c = DESIGN_CATALOG[locale] ?? DESIGN_CATALOG.zh;
  const groups = Array.isArray(c?.groups) ? c.groups : [];
  const byCategory = (category: string) =>
    groups
      .filter((g: AnyRecord) => g.category === category)
      .flatMap((g: AnyRecord) => (Array.isArray(g.terms) ? g.terms : [])).length;
  const { web, libs } = designRefs(locale);
  return {
    webStyles: web.length,
    navStyles: byCategory("navigation"),
    authBlocks: byCategory("auth"),
    footers: byCategory("footer"),
    iconStyles: iconStyles(locale).length,
    iconLibs: libs.length,
  };
}
