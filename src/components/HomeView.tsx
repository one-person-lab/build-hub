"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Code2,
  Plus,
  Terminal,
} from "lucide-react";
import CardDemoThumb from "./CardDemoThumb";
import DotField from "./DotField";
import HomeNav from "./HomeNav";
import { getHomeData } from "@/lib/home-reactbits-data";
import { PLANS } from "@/lib/plans";
import { openProModal } from "@/lib/pro-modal";
import { track } from "@/lib/track";
import { COLOR_MODE_KEY } from "@/lib/theme";
import "./home-reactbits.css";

type Locale = "zh" | "en";

type Plan = {
  name: string;
  tagline: string;
  price: string;
  priceUnit?: string;
  priceNote?: string;
  features: string[];
  cta: string;
  href: string;
  featured?: boolean;
  openPro?: boolean;
};

const YEARLY = PLANS.find((p) => p.key === "yearly")!;
const MONTHLY = PLANS.find((p) => p.key === "monthly")!;
const LIFETIME = PLANS.find((p) => p.key === "lifetime")!;

function buildCopy(locale: Locale, counts: ReturnType<typeof getHomeData>["counts"]) {
  const zh = locale === "zh";
  const base = zh ? "" : "/en";
  return {
    h1a: zh ? "用 AI 做出" : "Build your first",
    h1b: zh ? "第一个产品官网" : " product website",
    lead: zh
      ? "从需求、页面设计到部署上线。按步骤查看参考资料和完成标准。"
      : "Go from requirements to launch with reference materials and a checklist for each step.",
    ctaMain: zh ? "查看建站步骤" : "View the website path (Chinese)",
    ctaBrowse: zh ? "先逛概念" : "Browse concepts",
    previewLabel: zh ? "界面示例" : "Interface examples",
    insideTitle: zh ? "构建资源" : "Build resources",
    insideSub: zh
      ? "按手头的任务查概念、选技术栈，或找一条实战路径。"
      : "Look up a concept, choose your stack, or follow a project path.",
    insideCta: zh ? "浏览概念库" : "Browse concepts",
    insideCells: [
      {
        count: `${counts.concepts}`,
        label: zh ? "个词条" : "entries",
        desc: zh
          ? "查 HTTP、React 等常见概念的定义、用法和示例。"
          : "Definitions, usage, and examples from HTTP to React.",
        href: `${base}/topics/frontend`,
      },
      {
        count: `${counts.styles}`,
        label: zh ? "界面参考" : "UI references",
        desc: zh
          ? "对照官网、导航、卡片和付费墙的布局。"
          : "Dark sites, directory navs, journal cards, paywalls — pick a direction.",
        href: `${base}/design`,
      },
      {
        count: `${counts.stack}`,
        label: zh ? "技术栈选型" : "Stack picks",
        desc: zh
          ? "建站、AI、数据库、部署，每一项都说清适合谁。"
          : "Sites, AI, databases, deploys. Each pick says who it's for.",
        href: zh ? "/stack" : "/en/topics/technology",
      },
      {
        count: `${counts.prompts}`,
        label: zh ? "提示词" : "Prompts",
        desc: zh
          ? "可直接粘贴到 Cursor、Copilot 或 v0 的完整提示词。"
          : "Complete prompts you can paste into Cursor, Copilot or v0.",
        href: `${base}/prompts`,
      },
      {
        count: `${counts.skills}`,
        label: zh ? "技能" : "Skills",
        desc: zh
          ? "让 AI 学会一套做法，从写文案到验收都有对应技能。"
          : "Teach your agent a workflow, from copy to acceptance checks.",
        href: `${base}/skills`,
      },
      {
        count: `${counts.paths}`,
        label: zh ? "条路径" : "Paths (Chinese)",
        desc: zh
          ? "从想法到上线，每一步写清做什么、怎么算做完。"
          : "Idea to live site. Every step says what to do and when it's done.",
        href: "/paths",
      },
    ],
    templatesTitle: zh ? "界面参考" : "Interface references",
    templatesSub: zh
      ? `${counts.styles} 个界面参考，可查看布局和示例。`
      : `${counts.styles} UI references with layouts and examples.`,
    templatesCta: zh ? "全部界面参考" : "View all references",
    showcaseTitle: zh ? "概念示例" : "Concept examples",
    showcaseSub: zh
      ? "按主题查看组件、HTTP、用户流程等概念的示例。"
      : "Explore examples of components, HTTP, user flows, and other concepts.",
    showcaseCta: zh ? "全部分区" : "Browse all zones",
    showcaseOpen: zh ? "打开这个示例" : "Open this sample",
    showcaseZone: zh ? "看整个分区" : "View the zone",
    showcaseCaption: (name: string) => (zh ? `${name} · 实时示例` : `${name} · live sample`),
    agentTitle: zh ? "免费术语 Skill，安装到你的 Agent。" : "A free terminology skill for your agent.",
    agentSub: zh
      ? "把需求描述发给 Agent，它会建议更准确的术语并附上对应词条。"
      : "Give your agent a rough brief and it suggests precise terms with links to the glossary.",
    agentCta: zh ? "查看安装说明" : "See how to install",
    agentCards: [
      {
        title: zh ? "术语补全" : "Term completion",
        desc: zh
          ? "把口语需求改写成带准确术语的说明，不替你选技术栈。"
          : "Rewrites casual requests into precise language without picking your stack.",
      },
      {
        title: zh ? "一条指令安装" : "One prompt to install",
        desc: zh
          ? "复制安装指令发给 Claude Code 或 Cursor 即可。"
          : "Paste the install prompt into Claude Code or Cursor.",
      },
      {
        title: zh ? "普通 Markdown 文件" : "Plain Markdown",
        desc: zh
          ? "仓库里的可读文件，可检查、可修改。"
          : "Readable files in the repo — inspect and edit freely.",
      },
    ],
    pricingTitleA: zh ? "定价" : "Pricing",
    pricingGrad: "",
    pricingTitleB: "",
    pricingSub: zh
      ? "面向个人用户的简单定价。站内阅读免费；需要下载离线包时再开通 PRO。"
      : "Simple pricing for individuals. Reading is free; upgrade to PRO when you need the offline pack.",
    plans: [
      {
        name: zh ? "免费" : "Free",
        tagline: zh ? "站内阅读与试用，无需付费。" : "Browse and try for free.",
        price: zh ? "¥0" : "$0",
        features: zh
          ? [
              "概念、提示词、路径全文可读",
              "无需登录即可浏览",
              "可安装免费术语 Skill",
              "收藏 20 条 · 提示词复制 10 次",
            ]
          : [
              "Full text for concepts, prompts, and paths",
              "No account needed to browse",
              "Free terminology skill to install",
              "20 favorites · 10 prompt copies",
            ],
        cta: zh ? "开始阅读" : "Start reading",
        href: `${base}/topics/frontend`,
      },
      {
        name: "PRO",
        tagline: zh
          ? "完整离线包 + Agent 入口，约 ¥4.8 / 月。"
          : "Full offline pack + agent entry — about ¥4.8 / month.",
        price: `¥${YEARLY.money}`,
        priceUnit: zh ? "/ 年" : "/ year",
        priceNote: zh
          ? `月付 ¥${MONTHLY.money} · 终身 ¥${LIFETIME.money}`
          : `¥${MONTHLY.money}/mo · ¥${LIFETIME.money} lifetime`,
        features: zh
          ? [
              "完整 Markdown 离线包",
              "全库 Agent 入口 SKILL.md",
              "无限收藏与跨设备同步",
              "提示词无限次复制与导出",
            ]
          : [
              "Full Markdown offline pack",
              "Library SKILL.md for your agent",
              "Unlimited favorites and sync",
              "Unlimited prompt copies and export",
            ],
        cta: zh ? "开通 PRO" : "Get PRO",
        href: `${base}/pro`,
        openPro: true,
        featured: true,
      },
    ] satisfies Plan[],
    pricingNote: zh
      ? "微信支付成功后即时开通，到期不自动扣费。免费术语 Skill 与 PRO 全库离线包是两份不同文件。"
      : "WeChat Pay activates instantly; no auto-renew. The free terminology skill and the PRO library pack are different files.",
    pricingFeatured: zh ? "推荐" : "Recommended",
    faqTitle: zh ? "常见问题" : "FAQ",
    faqSub: zh ? "还有问题，直接发邮件。" : "Still stuck? Email us.",
    faqContacts: [
      { title: zh ? "发邮件" : "Email", sub: zh ? "内容建议与问题反馈" : "Content requests and feedback", href: "mailto:hello@buildhub.cn", icon: "mail" as const },
      { title: zh ? "更新日志" : "Changelog", sub: zh ? "最近更新了什么" : "What shipped recently", href: `${base}/changelog`, icon: "log" as const },
    ],
    faq: zh
      ? [
          {
            q: "BuildHub 是什么？",
            a: "软件构建用的知识库：概念、界面参考、技术栈、提示词、技能和动手路径。每条都是完整正文，人和 Agent 都能直接用。",
          },
          {
            q: "需要会写代码吗？",
            a: "不需要。概念写清楚，并配可运行示例；动手时把提示词粘贴到 AI 工具即可。",
          },
          {
            q: "和普通教程站有什么区别？",
            a: "不是课程合集。一个概念一页：是什么、何时用、怎么验证；示例嵌在页面上。",
          },
          {
            q: "看内容要花钱吗？",
            a: "不用。站内阅读免费、无需登录。PRO 用于下载离线包与全库 Agent 入口 SKILL.md，并包含无限收藏、跨设备同步与导出。",
          },
          {
            q: "免费 Skill 和 PRO 的 SKILL.md 有什么区别？",
            a: "免费 Skill（/buildhub-skill）仅用于术语补全。PRO 的 SKILL.md 是全库离线包入口，覆盖概念、提示词、技能与路径等内容。",
          },
          {
            q: "内容会更新吗？",
            a: "会。更新会记录在更新日志中；PRO 用户重新下载离线包即可获取最新版本。",
          },
          {
            q: "英文内容一样多吗？",
            a: `英文站目前有 ${counts.dictEn} 个词条；中文站有 ${counts.dictZh} 个，覆盖更深。`,
          },
          {
            q: "可以把内容用在自己的项目里吗？",
            a: "可以。示例和提示词可自由用于个人与商用项目；注明来源更好。不要整站转载或转售离线包。",
          },
          {
            q: "找不到想要的概念怎么办？",
            a: "用顶部搜索（⌘K）；没有的话发邮件告诉我们。",
          },
        ]
      : [
          {
            q: "What is BuildHub?",
            a: "A library for building software: concepts, UI references, stack picks, prompts, skills and paths. Full text, ready for you and your agent.",
          },
          {
            q: "Do I need to know how to code?",
            a: "No. Concepts are clear and each page has a runnable demo. When you build, paste a prompt into any AI tool.",
          },
          {
            q: "How is this different from a tutorial site?",
            a: "Not a course pile. One page per concept: what it is, when to use it, how to check it. The demo stays on the page.",
          },
          {
            q: "Do I have to pay to read?",
            a: "No. Reading is free without an account. PRO is the offline pack plus the library SKILL.md for your agent, with unlimited favorites, sync and export.",
          },
          {
            q: "Free skill vs PRO SKILL.md?",
            a: "The free skill (/buildhub-skill) only helps with terminology. The PRO SKILL.md is the entry to the full offline library — concepts, prompts, skills and paths.",
          },
          {
            q: "Does the content get updated?",
            a: "Yes. Changes land in the changelog; PRO users re-download the pack for the latest version.",
          },
          {
            q: "Is the English site as complete?",
            a: `English has ${counts.dictEn} entries; Chinese has ${counts.dictZh} and goes deeper.`,
          },
          {
            q: "Can I use the content in my projects?",
            a: "Yes, for personal and commercial work. Crediting BuildHub is appreciated. Do not republish the site or resell the pack.",
          },
          {
            q: "What if I can't find a concept?",
            a: "Search with ⌘K. If it's missing, email us.",
          },
        ],
    finalTitleA: zh ? "从需求走到" : "From idea",
    finalGrad: zh ? "上线" : " to launch",
    finalSub: zh
      ? "按步骤整理需求、搭建页面并部署。"
      : "Define the requirements, build the pages, and deploy.",
    finalCta: zh ? "从第一个官网开始" : "View the website path (Chinese)",
    finalAlt: zh ? "浏览全部概念" : "Browse all concepts",
    faqAria: zh ? "常见问题" : "Frequently asked questions",
  };
}

export default function HomeView({ locale = "zh" }: { locale?: Locale }) {
  const data = getHomeData(locale);
  const C = buildCopy(locale, data.counts);
  const { counts, showcase, styles, heroShots, zoneChips, base } = data;

  const [isLight, setIsLight] = useState(false);
  const [activeBlock, setActiveBlock] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const rootRef = useRef<HTMLDivElement>(null);
  const carouselRef = useRef<HTMLDivElement>(null);

  const zones = zoneChips.slice(0, showcase.length);
  const activeZone = zones[activeBlock] ?? zones[0];
  const block = showcase[activeBlock] ?? showcase[0];
  const plans = C.plans;

  useEffect(() => {
    try {
      if (window.localStorage.getItem(COLOR_MODE_KEY) === "light") setIsLight(true);
    } catch {
      /* storage may be unavailable */
    }
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    root.classList.add("rb-ready");
    const els = Array.from(root.querySelectorAll<HTMLElement>(".rb-reveal"));
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("is-in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.1, rootMargin: "0px 0px -6% 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const el = carouselRef.current;
    if (!el) return;
    let down = false;
    let moved = false;
    let startX = 0;
    let startLeft = 0;

    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      down = true;
      moved = false;
      startX = e.clientX;
      startLeft = el.scrollLeft;
      el.classList.add("is-dragging");
    };
    const onMove = (e: PointerEvent) => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 4) moved = true;
      el.scrollLeft = startLeft - dx;
    };
    const onUp = () => {
      down = false;
      el.classList.remove("is-dragging");
    };
    const onClick = (e: MouseEvent) => {
      if (moved) {
        e.preventDefault();
        e.stopPropagation();
      }
    };

    el.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    el.addEventListener("click", onClick, true);
    return () => {
      el.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      el.removeEventListener("click", onClick, true);
    };
  }, []);

  const toggleMode = () => {
    const next = !isLight;
    setIsLight(next);
    document.documentElement.dataset.colorMode = next ? "light" : "dark";
    try {
      window.localStorage.setItem(COLOR_MODE_KEY, next ? "light" : "dark");
    } catch {
      /* storage may be unavailable */
    }
  };

  const agentIcons = [
    <Terminal key="a1" size={20} strokeWidth={1.6} />,
    <Check key="a2" size={20} strokeWidth={1.6} />,
    <Code2 key="a3" size={20} strokeWidth={1.6} />,
  ];

  return (
    <div ref={rootRef} className={`rb-home${isLight ? " is-light" : ""}`}>
      {/* 点阵光带当整页背景：钉在视口上不跟着滚，鼠标推着走、滚动时窜一下，没人碰也自己慢慢游。
          滚过一屏多就淡到只剩质感底：正文在下面读，光带不该跟着滚一路窜。 */}
      <div className="rb-field-bg" aria-hidden>
        <DotField
          baseColor={isLight ? "#cfc9da" : "#3a3446"}
          activeColor={isLight ? "#5227ff" : "#ffffff"}
          fade={0.5}
          opacity={isLight ? 0.6 : 0.9}
          ambient={isLight ? 0.3 : 0.42}
          scrollSway={0.5}
          scrollDim={1.15}
          dimFloor={isLight ? 0.45 : 0.38}
        />
      </div>

      <HomeNav locale={locale} isLight={isLight} onToggleMode={toggleMode} counts={counts} />

      <main className="rb-main">
        {/* ============ HERO ============ */}
        <section className="rb-hero">
          <div className="rb-hero-bg" aria-hidden>
            <span className="rb-hero-glow rb-hero-glow-a" />
            <span className="rb-hero-glow rb-hero-glow-b" />
          </div>

          <div className="rb-container rb-hero-inner">
            <div className="rb-hero-head">
              <h1 className="rb-hero-title">
                {C.h1a}<span className="rb-grad">{C.h1b}</span>
              </h1>

              <p className="rb-hero-lead">{C.lead}</p>
            </div>

            <div className="rb-hero-actions">
              <Link
                className="rb-btn rb-btn-solid"
                href="/paths/first-website"
              >
                {C.ctaMain}
              </Link>
              <Link
                className="rb-btn rb-btn-ghost"
                href={`${base}/topics/frontend`}
              >
                {C.ctaBrowse}
                <ArrowRight size={15} strokeWidth={1.9} aria-hidden />
              </Link>
            </div>
          </div>

          <div className="rb-browser-wrap rb-reveal">
            <div className="rb-browser">
              <div className="rb-browser-bar">
                <span className="rb-dots" aria-hidden>
                  <i />
                  <i />
                  <i />
                </span>
                <span className="rb-domain">{C.previewLabel}</span>
              </div>

              <div className="rb-showcase" aria-hidden>
                <span className="rb-showcase-glow" aria-hidden />
                <div className="rb-shot-row row-a">
                  {[...heroShots, ...heroShots].map((shot, i) => (
                    <span className="rb-shot" key={`a-${shot.slug}-${i}`}>
                      <CardDemoThumb demoHtml={shot.demoHtml} demoClass={shot.demoClass} />
                    </span>
                  ))}
                </div>
                <div className="rb-shot-row row-b">
                  {[...heroShots].reverse().concat(heroShots).map((shot, i) => (
                    <span className="rb-shot" key={`b-${shot.slug}-${i}`}>
                      <CardDemoThumb demoHtml={shot.demoHtml} demoClass={shot.demoClass} />
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ============ SIX CELLS ============ */}
        <section className="rb-section">
          <div className="rb-container">
            <div className="rb-section-head rb-reveal">
              <div>
                <h2>{C.insideTitle}</h2>
                <p>{C.insideSub}</p>
              </div>
              <Link className="rb-btn rb-btn-ghost rb-btn-sm" href={`${base}/topics/frontend`}>
                {C.insideCta}
                <ArrowRight size={14} strokeWidth={1.9} aria-hidden />
              </Link>
            </div>

            <div className="rb-cells rb-reveal">
              {C.insideCells.map((cell) => (
                <Link key={cell.label} className="rb-cell" href={cell.href}>
                  <div className="rb-cell-top">
                    <span>
                      <b>{cell.count}</b>
                      {cell.label}
                    </span>
                    <ArrowUpRight size={15} strokeWidth={1.8} aria-hidden />
                  </div>
                  <p className="rb-cell-copy">{cell.desc}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* ============ TEMPLATE CAROUSEL ============ */}
        <section className="rb-section">
          <div className="rb-container">
            <div className="rb-section-head rb-reveal">
              <div>
                <h2>{C.templatesTitle}</h2>
                <p>{C.templatesSub}</p>
              </div>
              <Link className="rb-btn rb-btn-ghost rb-btn-sm" href={`${base}/design`}>
                {C.templatesCta}
                <ArrowRight size={14} strokeWidth={1.9} aria-hidden />
              </Link>
            </div>

            <div className="rb-carousel rb-reveal" ref={carouselRef}>
              {styles.map((style) => (
                <Link className="rb-tpl" key={style.slug} href={style.href}>
                  <span className="rb-tpl-preview">
                    <CardDemoThumb demoHtml={style.demoHtml} demoClass={style.demoClass} />
                  </span>
                  <span className="rb-tpl-meta">
                    <span className="rb-tpl-text">
                      <b>{style.name}</b>
                      <small>{style.tagline}</small>
                    </span>
                    <ArrowRight className="rb-tpl-link" size={16} strokeWidth={1.9} aria-hidden />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* ============ TABBED SHOWCASE ============ */}
        <section className="rb-section">
          <div className="rb-container">
            <div className="rb-section-head rb-reveal">
              <div>
                <h2>{C.showcaseTitle}</h2>
                <p>{C.showcaseSub}</p>
              </div>
              <Link className="rb-btn rb-btn-ghost rb-btn-sm" href={`${base}/topics/frontend`}>
                {C.showcaseCta}
                <ArrowRight size={14} strokeWidth={1.9} aria-hidden />
              </Link>
            </div>

            <div className="rb-tabs" role="tablist" aria-label={C.showcaseCta}>
              {zones.map((zone, i) => (
                <button
                  key={zone.key}
                  type="button"
                  role="tab"
                  aria-selected={activeBlock === i}
                  className={`rb-tab${activeBlock === i ? " is-active" : ""}`}
                  onClick={() => setActiveBlock(i)}
                >
                  {zone.label}
                </button>
              ))}
              <span className="rb-tabs-count">
                {String(activeBlock + 1).padStart(2, "0")} / {String(zones.length).padStart(2, "0")}
              </span>
            </div>

            <div className="rb-tabs-page rb-reveal">
              <div className="rb-block">
                <div className="rb-block-copy">
                  <h3>
                    {block?.name}
                    <span>{block?.en}</span>
                  </h3>
                  <p>{block?.tagline}</p>
                  <div className="rb-block-actions">
                    <Link className="rb-btn rb-btn-solid rb-btn-sm" href={block?.href ?? `${base}/topics/frontend`}>
                      {C.showcaseOpen}
                      <ArrowRight size={14} strokeWidth={1.9} aria-hidden />
                    </Link>
                    <Link className="rb-btn rb-btn-ghost rb-btn-sm" href={`${base}/topics/${activeZone?.key ?? "frontend"}`}>
                      {C.showcaseZone}
                    </Link>
                  </div>
                </div>
                <div className="rb-block-preview">
                  {block ? (
                    <CardDemoThumb demoHtml={block.demoHtml} demoClass={block.demoClass} />
                  ) : null}
                  <span className="rb-block-caption">
                    {C.showcaseCaption(block?.name ?? activeZone?.label ?? "")}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ============ AGENT KIT ============ */}
        <section className="rb-section">
          <div className="rb-container">
            <div className="rb-section-head rb-reveal">
              <div>
                <h2>{C.agentTitle}</h2>
                <p>{C.agentSub}</p>
              </div>
              <Link className="rb-btn rb-btn-ghost rb-btn-sm" href={`${base}/buildhub-skill`}>
                {C.agentCta}
                <ArrowRight size={14} strokeWidth={1.9} aria-hidden />
              </Link>
            </div>

            <div className="rb-agent rb-reveal">
              {C.agentCards.map((card, i) => (
                <div className="rb-agent-card" key={card.title}>
                  <span className="rb-agent-icon">{agentIcons[i]}</span>
                  <h4>{card.title}</h4>
                  <p>{card.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ============ PRICING ============ */}
        <section className="rb-section rb-pricing-section">
          <div className="rb-container">
            <div className="rb-pricing-head rb-reveal">
              <div>
                <h2>{C.pricingTitleA}</h2>
                <p>{C.pricingSub}</p>
              </div>
            </div>

            <div className="rb-plans rb-plans-2 rb-reveal">
              {plans.map((plan) => (
                <div
                  className={`rb-plan${plan.featured ? " is-featured" : ""}`}
                  key={plan.name}
                >
                  <div className="rb-plan-top">
                    <h3>{plan.name}</h3>
                    {plan.featured ? (
                      <span className="rb-plan-tag">{C.pricingFeatured}</span>
                    ) : null}
                  </div>
                  <p className="rb-plan-tagline">{plan.tagline}</p>
                  <div className="rb-plan-price">
                    <b>{plan.price}</b>
                    {plan.priceUnit ? (
                      <span className="rb-plan-price-unit">{plan.priceUnit}</span>
                    ) : null}
                    {plan.priceNote ? <span className="rb-plan-price-note">{plan.priceNote}</span> : null}
                  </div>
                  <ul>
                    {plan.features.map((feature) => (
                      <li key={feature}>
                        <Check size={14} strokeWidth={2} aria-hidden />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  {plan.openPro ? (
                    <button
                      type="button"
                      className={`rb-btn rb-btn-plan${plan.featured ? " rb-btn-solid" : " rb-btn-ghost"}`}
                      onClick={() => {
                        track("go_pro_click", { from: "home" });
                        openProModal();
                      }}
                    >
                      {plan.cta}
                      <ArrowRight size={14} strokeWidth={1.9} aria-hidden />
                    </button>
                  ) : (
                    <Link
                      className={`rb-btn rb-btn-plan${plan.featured ? " rb-btn-solid" : " rb-btn-ghost"}`}
                      href={plan.href}
                    >
                      {plan.cta}
                      <ArrowRight size={14} strokeWidth={1.9} aria-hidden />
                    </Link>
                  )}
                </div>
              ))}
            </div>

            <p className="rb-pricing-note">{C.pricingNote}</p>
          </div>
        </section>

        {/* ============ FAQ ============ */}
        <section className="rb-section rb-faq">
          <div className="rb-container">
            <div className="rb-faq-left rb-reveal">
              <h2>{C.faqTitle}</h2>
              <p>{C.faqSub}</p>
              <div className="rb-faq-links">
                {C.faqContacts.map((contact) => (
                  <a
                    key={contact.title}
                    href={contact.href}
                    className="rb-faq-link"
                    target={contact.href.startsWith("mailto:") ? undefined : "_self"}
                  >
                    <span className="rb-faq-link-icon" aria-hidden>
                      {contact.icon === "mail" ? (
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                          <rect x="3" y="5" width="18" height="14" rx="2" />
                          <path d="m4 7 8 6 8-6" />
                        </svg>
                      ) : (
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                          <circle cx="6" cy="7" r="2" />
                          <circle cx="6" cy="17" r="2" />
                          <circle cx="18" cy="7" r="2" />
                          <path d="M6 9v6M18 9v3a3 3 0 0 1-3 3H8" />
                        </svg>
                      )}
                    </span>
                    <span className="rb-faq-link-text">
                      <b>{contact.title}</b>
                      <small>{contact.sub}</small>
                    </span>
                    <ArrowUpRight size={15} strokeWidth={1.8} aria-hidden />
                  </a>
                ))}
              </div>
            </div>

            <div className="rb-accordion rb-reveal" aria-label={C.faqAria}>
              {C.faq.map((item, i) => {
                const open = openFaq === i;
                return (
                  <div className={`rb-acc${open ? " is-open" : ""}`} key={item.q}>
                    <button
                      type="button"
                      className="rb-acc-head"
                      aria-expanded={open}
                      onClick={() => setOpenFaq(open ? null : i)}
                    >
                      <span>{item.q}</span>
                      <Plus size={18} strokeWidth={1.7} aria-hidden />
                    </button>
                    <div className="rb-acc-body">
                      <div>
                        <p>{item.a}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ============ FINAL CTA ============ */}
        <section className="rb-final">
          <div className="rb-container rb-final-inner">
            <h2>
              {C.finalTitleA}
              <br />
              <span className="rb-grad">{C.finalGrad}</span>
            </h2>
            <div className="rb-final-actions">
              <p>{C.finalSub}</p>
              <div>
                <Link
                  className="rb-btn rb-btn-solid"
                  href="/paths/first-website"
                >
                  {C.finalCta}
                  <ArrowRight size={15} strokeWidth={1.9} aria-hidden />
                </Link>
                <Link className="rb-btn rb-btn-ghost" href={`${base}/topics/frontend`}>
                  {C.finalAlt}
                  <ArrowRight size={15} strokeWidth={1.9} aria-hidden />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
