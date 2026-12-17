import { useTranslations } from "next-intl";
import SkillAvatar from "./SkillAvatar";
import PronunciationButton from "./PronunciationButton";
import RelatedSection from "./RelatedSection";
import type { RelatedItem } from "@/lib/related";
import type { ProductType } from "./ProductLibraryView";
import "./ProductDetailView.css";

export type ProductDetail = {
  id: string;
  name: string;
  category: string;
  type: ProductType;
  tagline: string;
  overview: string;
  highlights: string[];
  bestFor: string;
  pricing: string;
  platform: string;
  url?: string;
  logo?: string;
  tags?: string[];
  repo?: string;
  license?: string;
  related?: string[];
};

export type ProductDetailLocale = "zh" | "en";

export default function ProductDetailView({
  product,
  locale = "zh",
  categoryLabel,
  backHref,
  categories,
  currentCategory,
  related = [],
}: {
  product: ProductDetail;
  locale?: ProductDetailLocale;
  categoryLabel: string;
  backHref: string;
  categories: { key: string; label: string }[];
  currentCategory: string;
  related?: RelatedItem[];
}) {
  const t = useTranslations("productDetail");

  return (
    <main>
      <div className="catalog-page">
        <div className="grid-wrap product-detail">
          <div className="product-detail-cover" aria-hidden="true">
            <span className="product-detail-cover-cat">{categoryLabel}</span>
            <span className="product-detail-cover-type">{t(product.type)}</span>
          </div>
          <a className="product-detail-back" href={backHref}>
            ← {t("back")}
          </a>

          <header className="product-detail-hero">
            <SkillAvatar
              name={product.name}
              logo={product.logo}
              className="product-detail-avatar"
            />
            <div className="product-detail-hero-main">
              <span className="product-detail-cat">{categoryLabel}</span>
              <div className="product-detail-name detail-name-line">
                <h1>{product.name}</h1>
                <PronunciationButton text={product.name} locale={locale} />
              </div>
              <p className="product-detail-tagline">{product.tagline}</p>
              {product.tags && product.tags.length > 0 ? (
                <ul className="product-detail-tags">
                  {product.tags.map((tg) => (
                    <li key={tg}>{tg}</li>
                  ))}
                </ul>
              ) : null}
            </div>
            <div className="product-detail-cta">
              {product.url ? (
                <a
                  className="product-cta product-cta-primary"
                  href={product.url}
                  target="_blank"
                  rel="noreferrer"
                >
                  {t("visit")} ↗
                </a>
              ) : null}
            </div>
          </header>

          <dl className="product-detail-meta">
            <div>
              <dt>{t("type")}</dt>
              <dd>{t(product.type)}</dd>
            </div>
            <div>
              <dt>{t("platform")}</dt>
              <dd>{product.platform}</dd>
            </div>
            <div>
              <dt>{t("pricing")}</dt>
              <dd>{product.pricing}</dd>
            </div>
            {product.license ? (
              <div>
                <dt>{t("license")}</dt>
                <dd>{product.license}</dd>
              </div>
            ) : null}
          </dl>

          <section className="product-detail-section">
            <h2>{t("overview")}</h2>
            <p className="product-detail-overview">{product.overview}</p>
          </section>

          <section className="product-detail-section">
            <h2>{t("highlights")}</h2>
            <ul className="product-detail-highlights">
              {product.highlights.map((f, i) => (
                <li key={i}>
                  <span className="product-detail-check" aria-hidden="true">
                    ✓
                  </span>
                  {f}
                </li>
              ))}
            </ul>
          </section>

          <section className="product-detail-best">
            <span className="product-detail-best-label">{t("bestFor")}</span>
            <p>{product.bestFor}</p>
          </section>

          <RelatedSection items={related} />

          {categories.length > 0 ? (
            <section className="product-detail-section">
              <h2>{t("categories")}</h2>
              <div className="product-detail-related">
                {categories.map((c) => (
                  <a
                    key={c.key}
                    className={
                      "product-detail-related-item" +
                      (c.key === currentCategory ? " is-current" : "")
                    }
                    href={`${backHref}?cat=${c.key}`}
                    aria-current={c.key === currentCategory ? "true" : undefined}
                  >
                    {c.label}
                  </a>
                ))}
              </div>
            </section>
          ) : null}

          {product.url || product.repo ? (
            <section className="product-detail-links">
              {product.repo ? (
                <a
                  className="product-cta product-cta-ghost"
                  href={product.repo}
                  target="_blank"
                  rel="noreferrer"
                >
                  {t("source")} ↗
                </a>
              ) : null}
              {product.url ? (
                <a
                  className="product-cta product-cta-primary"
                  href={product.url}
                  target="_blank"
                  rel="noreferrer"
                >
                  {t("visit")} ↗
                </a>
              ) : null}
            </section>
          ) : null}
        </div>
      </div>
    </main>
  );
}
