import { useTranslations } from "next-intl";
import CopyButton from "./CopyButton";
import PronunciationButton from "./PronunciationButton";
import type { Locale } from "./CatalogView";
import "./AssetDetailView.css";

export type AssetCase = {
  brand: string;
  note: string;
  image: string;
  source: string;
  sourceLabel: string;
  bg?: string;
};

export type AssetStyle = {
  id: string;
  name: string;
  en: string;
  tagline: string;
  intro: string;
  why: string[];
  fits: string[];
  cases: AssetCase[];
  prompt: string;
  promptHint: string;
};

export default function AssetDetailView({
  style,
  locale = "zh",
  backHref,
  related,
  kind = "logo",
}: {
  style: AssetStyle;
  locale?: Locale;
  backHref: string;
  related: { id: string; name: string }[];
  kind?: "logo" | "app-icon";
}) {
  const t = useTranslations("assetDetail");
  const detailBase = locale === "en" ? "/en/assets/" : "/assets/";
  const isIcon = kind === "app-icon";

  return (
    <main>
      <div className="catalog-page">
        <div className="grid-wrap asset-detail">
          <a className="asset-detail-back" href={backHref}>
            ← {t("back")}
          </a>

          <header className="asset-detail-hero">
            <span className="asset-detail-cat rd-kicker">{isIcon ? t("catIcon") : t("catLogo")}</span>
            <div className="asset-detail-name detail-name-line">
              <h1>
                {style.name}
                <span>{style.en}</span>
              </h1>
              <PronunciationButton
                text={style.en || style.name}
                locale={locale}
              />
            </div>
            <p className="asset-detail-tagline">{style.tagline}</p>
            <p className="asset-detail-intro">{style.intro}</p>
          </header>

          <section className="asset-detail-section">
            <h2>{t("cases")}</h2>
            <div className="asset-cases">
              {style.cases.map((cs) => (
                <figure className="asset-case" key={cs.brand}>
                  <span
                    className={isIcon ? "asset-case-tile asset-case-tile-lg asset-case-icon-lg" : "asset-case-tile asset-case-tile-lg"}
                    style={!isIcon && cs.bg ? { background: cs.bg } : undefined}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={cs.image} alt={cs.brand} loading="lazy" />
                  </span>
                  <figcaption>
                    <strong>{cs.brand}</strong>
                    <p>{cs.note}</p>
                    <a href={cs.source} target="_blank" rel="noreferrer">
                      {t("source")}: {cs.sourceLabel} ↗
                    </a>
                  </figcaption>
                </figure>
              ))}
            </div>
            <p className="asset-cases-hint">{isIcon ? t("casesHintIcon") : t("casesHint")}</p>
          </section>

          <section className="asset-detail-section">
            <h2>{t("why")}</h2>
            <ul className="asset-detail-highlights">
              {style.why.map((w, i) => (
                <li key={i}>
                  <span className="asset-detail-check" aria-hidden="true">
                    ✓
                  </span>
                  {w}
                </li>
              ))}
            </ul>
          </section>

          <section className="asset-detail-section">
            <h2>{isIcon ? t("fitsIcon") : t("fits")}</h2>
            <ul className="asset-fits">
              {style.fits.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          </section>

          <section className="asset-detail-section asset-prompt-section">
            <h2>{t("prompt")}</h2>
            <p className="asset-prompt-hint">{style.promptHint}</p>
            <pre className="asset-prompt" dir="auto">
              {style.prompt}
            </pre>
            <CopyButton
              text={style.prompt}
              source={`asset:${style.id}`}
              label={t("copy")}
              copiedLabel={t("copied")}
              failLabel={t("copyFail")}
            />
          </section>

          {related.length > 0 ? (
            <section className="asset-detail-section">
              <h2>{t("related")}</h2>
              <div className="asset-detail-related">
                {related.map((r) => (
                  <a key={r.id} className="asset-detail-related-item" href={`${detailBase}${r.id}`}>
                    {r.name}
                  </a>
                ))}
              </div>
            </section>
          ) : null}
        </div>
      </div>
    </main>
  );
}
