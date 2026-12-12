import Link from "next/link";
import "./PathsView.css";
import PathPay from "./PathPay";
import {
  allPaths,
  courseList,
  resolvePath,
  type PathEntry,
} from "@/lib/paths";

export function PathsIndex() {
  const paths = allPaths().map(resolvePath);

  return (
    <main className="pth-main">
      <header className="pth-hero">
        <h1>项目路径</h1>
        <p className="pth-hero-lead">
          选一个要上线的项目。每一步都附参考材料和完成标准。
        </p>
      </header>

      <div className="pth-list">
        {paths.map((path) => (
          <Link className="pth-card" href={`/paths/${path.id}`} key={path.id}>
            <div className="pth-card-num" aria-hidden>
              {String(path.order).padStart(2, "0")}
            </div>
            <div>
              <p className="pth-card-kicker">{path.kicker}</p>
              <h2>{path.name}</h2>
              <p className="pth-card-tagline">{path.tagline}</p>
              <p className="pth-card-meta">
                {path.steps.length} 步 · {path.duration} · {path.assets.length} 份材料
              </p>
            </div>
            <div className="pth-card-side">
              <span className="pth-card-out">
                <b>走完你会拿到</b>
                {path.outcomeShort}
              </span>
              <span className="pth-card-go">开始这条路径</span>
            </div>
          </Link>
        ))}
      </div>

      <section className="pth-textbooks" id="references" aria-labelledby="path-references-title">
        <h2 id="path-references-title">参考资料</h2>
        <p className="pth-textbooks-lead">
          课程可按章节阅读。开发时遇到具体问题，可以查实践指南。
        </p>
        <div className="pth-textbooks-grid">
          {courseList().map((c) => (
            <Link className="pth-textbook-card" href={c.href} key={c.href}>
              <b>{c.title}</b>
              <span>{c.chapters} 章</span>
              <em>从第一章开始 →</em>
            </Link>
          ))}
          <Link className="pth-textbook-card" href="/playbooks/ai-coding-guide">
            <b>AI 编程最佳实践</b>
            <span>项目约定、任务拆分与交付检查</span>
          </Link>
          <Link className="pth-textbook-card" href="/playbooks/agent-engineering-guide">
            <b>Agent 应用工程实践</b>
            <span>工具调用、任务状态与评测</span>
          </Link>
        </div>
      </section>
    </main>
  );
}

export function PathDetail({
  path,
  forSale = false,
}: {
  path: PathEntry;
  /** 这个路径有对应的付费 SKU（目前只有 first-ai-app）时挂付费卡与价格对比区 */
  forSale?: boolean;
}) {
  const resolved = resolvePath(path);

  return (
    <main className="pth-detail-main">
      <nav className="pth-crumb" aria-label="面包屑">
        <Link href="/paths">路径</Link>
        <span aria-hidden>/</span>
        <span>{path.name}</span>
      </nav>

      <header className="pth-detail-hero">
        <p className="pth-eyebrow">
          路径 {String(path.order).padStart(2, "0")} · {path.kicker}
        </p>
        <h1>{path.name}</h1>
        <p className="pth-detail-lead">{path.tagline}</p>

        <div className="pth-facts">
          <div className="pth-fact">
            <span>适合谁</span>
            <p>{path.audience}</p>
          </div>
          <div className="pth-fact">
            <span>开始前要有</span>
            <p>{path.prereq}</p>
          </div>
          <div className="pth-fact">
            <span>走完你会拿到</span>
            <p>{path.outcome}</p>
          </div>
        </div>

        <a className="pth-start" href="#step-1">
          从第 1 步开始 <span aria-hidden>↓</span>
        </a>
      </header>

      <section className="pth-steps" aria-label="步骤">
        {resolved.steps.map((step, index) => (
          <article className="pth-step" id={`step-${index + 1}`} key={step.title}>
            <div className="pth-step-num" aria-hidden>
              {String(index + 1).padStart(2, "0")}
            </div>
            <div className="pth-step-body">
              <h2>{step.title}</h2>
              <p className="pth-step-why">{step.why}</p>

              <div className="pth-assets">
                {step.assets.map((asset) => (
                  <Link className="pth-asset" href={asset.href} key={asset.key}>
                    <span className="pth-asset-type">{asset.typeLabel}</span>
                    <span className="pth-asset-title">{asset.title}</span>
                    {asset.note ? <span className="pth-asset-note">{asset.note}</span> : null}
                  </Link>
                ))}
              </div>

              <p className="pth-done">
                <b>完成标志</b>
                <span>{step.done}</span>
              </p>
            </div>
          </article>
        ))}
      </section>

      <section className="pth-finish" aria-label="完成标志清单">
        <h2>这条路径走完，你应该能拿出这些</h2>
        <p className="pth-finish-lead">
          逐条核对。有一项做不到，就回到对应的那一步，不用从头再来。
        </p>
        <ul>
          {path.finish.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      {forSale ? (
        <>
          <PathPay
            locale="zh"
            pathId={path.id}
            pathName={path.name}
            steps={resolved.steps.map((s) => ({
              title: s.title,
              assets: s.assets.map((a) => ({ typeLabel: a.typeLabel, title: a.title })),
            }))}
          />
          <section className="pth-compare" aria-label="价格对比">
            <h2>单项买断，还是整个站？</h2>
            <div className="pth-compare-grid">
              <div>
                <b>单项路径包</b>
                <span>¥29 一次买断</span>
                <p>只有这一条路径的完整离线包：8 步 + 32 份材料 + 上线清单。</p>
              </div>
              <div>
                <b>PRO 终身</b>
                <span>¥168 一次买断</span>
                <p>全库离线包、SKILL.md、无限复制与收藏；已购单项补 ¥139 即可升级，合计仍 ¥168。</p>
              </div>
            </div>
            <p className="pth-compare-note">
              先买单项，之后补 ¥139 升 PRO 终身，合计 ¥168。PRO 也可按月 ¥9.9 / 按年 ¥58 开通，到期不续费即停；想一次买断全库选终身。
            </p>
          </section>
        </>
      ) : null}
    </main>
  );
}
