"use client";

import { useTranslations } from "next-intl";
import SkillAvatar from "./SkillAvatar";
import SkillCover from "./SkillCover";
import RepoStars from "./RepoStars";
import { parseGitHubRepo } from "@/lib/github-repo";
import CopyButton from "./CopyButton";
import PronunciationButton from "./PronunciationButton";
import RelatedSection from "./RelatedSection";
import { useEffect } from "react";
import { useFavorites } from "@/lib/favorites";
import { openProModal } from "@/lib/pro-modal";
import type { RelatedItem } from "@/lib/related";
import "./SkillDetailView.css";

export type SkillDetail = {
  id: string;
  name: string;
  category: string;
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
  cover?: string;
  tags?: string[];
  related?: string[];
};

export type SkillDetailLocale = "zh" | "en";

export default function SkillDetailView({
  skill,
  locale = "zh",
  categoryLabel,
  backHref,
  categories,
  currentCategory,
  related = [],
}: {
  skill: SkillDetail;
  locale?: SkillDetailLocale;
  categoryLabel: string;
  backHref: string;
  categories: { key: string; label: string }[];
  currentCategory: string;
  related?: RelatedItem[];
}) {
  const t = useTranslations("skillDetail");
  const primary = skill.official || skill.repo;
  const secondary = skill.repo && skill.repo !== primary ? skill.repo : null;
  const { favorites, toggle, limitHit, dismissLimit } = useFavorites();
  const isFav = favorites.has(skill.id);
  useEffect(() => {
    if (!limitHit) return;
    dismissLimit();
    openProModal({ reason: "favorite" });
  }, [limitHit, dismissLimit]);

  return (
    <main>
      <div className="catalog-page">
        <div className="grid-wrap skill-detail">
          <SkillCover
            name={skill.name}
            categoryLabel={categoryLabel}
            cover={skill.cover}
          />
          <a className="skill-detail-back" href={backHref}>
            ← {t("back")}
          </a>

          <header className="skill-detail-hero">
            <SkillAvatar
              name={skill.name}
              logo={skill.logo}
              className="skill-detail-avatar"
            />
            <div className="skill-detail-hero-main">
              <span className="skill-detail-cat">{categoryLabel}</span>
              <div className="skill-detail-name detail-name-line">
                <h1>{skill.name}</h1>
                <PronunciationButton text={skill.name} locale={locale} />
                <button
                  type="button"
                  className={`favorite-button skill-fav${isFav ? " is-saved" : ""}`}
                  aria-label={t("addFavorite")}
                  aria-pressed={isFav}
                  title={t("addFavorite")}
                  onClick={() => toggle(skill.id)}
                >
                  <svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">
                    <path d="M23.9986 5L17.8856 17.4776L4 19.4911L14.0589 29.3251L11.6544 43L23.9986 36.4192L36.3454 43L33.9586 29.3251L44 19.4911L30.1913 17.4776L23.9986 5Z" />
                  </svg>
                </button>
              </div>
              <p className="skill-detail-tagline">{skill.tagline}</p>
              {skill.tags && skill.tags.length > 0 ? (
                <ul className="skill-detail-tags">
                  {skill.tags.map((tg) => (
                    <li key={tg}>{tg}</li>
                  ))}
                </ul>
              ) : null}
            </div>
            <div className="skill-detail-cta">
              {primary ? (
                <a
                  className="skill-cta skill-cta-primary"
                  href={primary}
                  target="_blank"
                  rel="noreferrer"
                >
                  {skill.official ? t("official") : t("repo")} ↗
                </a>
              ) : null}
              {secondary ? (
                <a
                  className="skill-cta skill-cta-secondary"
                  href={secondary}
                  target="_blank"
                  rel="noreferrer"
                >
                  {t("repo")} ↗
                </a>
              ) : null}
            </div>
          </header>

          <dl className="skill-detail-meta">
            <div>
              <dt>{t("platform")}</dt>
              <dd>{skill.platform}</dd>
            </div>
            <div>
              <dt>{t("pricing")}</dt>
              <dd>{skill.pricing}</dd>
            </div>
            {skill.author ? (
              <div>
                <dt>{t("author")}</dt>
                <dd>{skill.author}</dd>
              </div>
            ) : null}
            {parseGitHubRepo(skill.repo) ? (
              <div>
                <dt>{t("stars")}</dt>
                <dd>
                  <RepoStars repo={skill.repo} locale={locale} variant="inline" />
                </dd>
              </div>
            ) : null}
          </dl>

          {skill.install ? (
            <section className="skill-detail-section">
              <h2>{t("install")}</h2>
              <div className="skill-install-row">
                <pre className="skill-install-cmd">
                  <code>{skill.install}</code>
                </pre>
                <CopyButton
                  text={skill.install}
                  label={t("copy")}
                  copiedLabel={t("copied")}
                  failLabel={t("copyFail")}
                  className="copy-btn-primary"
                />
              </div>
            </section>
          ) : null}

          <section className="skill-detail-section">
            <h2>{t("overview")}</h2>
            <p className="skill-detail-overview">{skill.overview}</p>
          </section>

          <section className="skill-detail-section">
            <h2>{t("features")}</h2>
            <ul className="skill-detail-features">
              {skill.features.map((f, i) => (
                <li key={i}>
                  <span className="skill-detail-check" aria-hidden="true">
                    ✓
                  </span>
                  {f}
                </li>
              ))}
            </ul>
          </section>

          <section className="skill-detail-section">
            <h2>{t("useCases")}</h2>
            <ul className="skill-detail-usecases">
              {skill.useCases.map((u, i) => (
                <li key={i}>{u}</li>
              ))}
            </ul>
          </section>

          <section className="skill-detail-best">
            <span className="skill-detail-best-label">{t("bestFor")}</span>
            <p>{skill.bestFor}</p>
          </section>

          <RelatedSection items={related} />

          {categories.length > 0 ? (
            <section className="skill-detail-section">
              <h2>{t("categories")}</h2>
              <div className="skill-detail-related">
                {categories.map((c) => (
                  <a
                    key={c.key}
                    className={
                      "skill-detail-related-item" +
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

          <section className="skill-detail-links">
            {primary ? (
              <a
                className="skill-cta skill-cta-primary"
                href={primary}
                target="_blank"
                rel="noreferrer"
              >
                {skill.official ? t("official") : t("repo")} ↗
              </a>
            ) : null}
            {secondary ? (
              <a
                className="skill-cta skill-cta-secondary"
                href={secondary}
                target="_blank"
                rel="noreferrer"
              >
                {t("repo")} ↗
              </a>
            ) : null}
          </section>
        </div>
      </div>
    </main>
  );
}
