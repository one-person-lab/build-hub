import { useTranslations } from "next-intl";
import SkillAvatar from "./SkillAvatar";
import type { RelatedItem } from "@/lib/related";
import "./RelatedSection.css";

export default function RelatedSection({
  items,
}: {
  items: RelatedItem[];
}) {
  const t = useTranslations("related");
  if (items.length === 0) return null;

  return (
    <section className="related-section">
      <h2>{t("title")}</h2>
      <div className="related-grid">
        {items.map((r) => (
          <a className="related-card" href={r.href} key={`${r.kind}-${r.id}`}>
            <SkillAvatar name={r.name} logo={r.logo} className="related-avatar" />
            <div className="related-card-main">
              <h3 className="related-card-name">{r.name}</h3>
              <p className="related-card-tagline">{r.tagline}</p>
              <span className="related-card-meta">
                {t(r.kind)} · {r.categoryLabel}
              </span>
            </div>
            <span className="related-card-arrow" aria-hidden="true">
              →
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}
