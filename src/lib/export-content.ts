import zhTerms from "@/data/terms.json";
import enTerms from "@/data/en-terms.json";
import zhSkills from "@/data/skills.json";
import enSkills from "@/data/en-skills.json";
import zhPrompts from "@/data/prompts.json";
import enPrompts from "@/data/en-prompts.json";
import zhProducts from "@/data/products.json";
import enProducts from "@/data/en-products.json";
import zhAssets from "@/data/assets.json";
import enAssets from "@/data/en-assets.json";
import paths from "@/data/paths.json";
import playbooks from "@/data/playbooks.json";
import explainers from "@/data/explainers.json";
import courses from "@/data/courses.json";
import catalogs from "@/data/catalogs.json";
import enCatalogs from "@/data/en-catalogs.json";
import type { Term } from "./types";

type Locale = "zh" | "en";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyRecord = Record<string, any>;

const SITE = "https://buildhub.cn";

const TERMS: Record<Locale, Term[]> = {
  zh: zhTerms as unknown as Term[],
  en: enTerms as unknown as Term[],
};

const SKILLS: Record<Locale, AnyRecord[]> = {
  zh: (zhSkills as unknown as AnyRecord).categories.flatMap((c: AnyRecord) =>
    c.skills.map((s: AnyRecord) => ({ ...s, categoryLabel: c.label }))
  ),
  en: (enSkills as unknown as AnyRecord).categories.flatMap((c: AnyRecord) =>
    c.skills.map((s: AnyRecord) => ({ ...s, categoryLabel: c.label }))
  ),
};

const PROMPTS: Record<Locale, AnyRecord[]> = {
  zh: (zhPrompts as unknown as AnyRecord).categories.flatMap((c: AnyRecord) =>
    c.prompts.map((p: AnyRecord) => ({ ...p, categoryLabel: c.label }))
  ),
  en: (enPrompts as unknown as AnyRecord).categories.flatMap((c: AnyRecord) =>
    c.prompts.map((p: AnyRecord) => ({ ...p, categoryLabel: c.label }))
  ),
};

const PRODUCTS: Record<Locale, AnyRecord[]> = {
  zh: (zhProducts as unknown as AnyRecord).categories.flatMap((c: AnyRecord) =>
    c.products.map((p: AnyRecord) => ({ ...p, categoryLabel: c.label }))
  ),
  en: (enProducts as unknown as AnyRecord).categories.flatMap((c: AnyRecord) =>
    c.products.map((p: AnyRecord) => ({ ...p, categoryLabel: c.label }))
  ),
};

const ASSETS: Record<Locale, AnyRecord[]> = {
  zh: (zhAssets as unknown as AnyRecord).categories.flatMap((c: AnyRecord) =>
    c.styles.map((s: AnyRecord) => ({ ...s, categoryLabel: c.name }))
  ),
  en: (enAssets as unknown as AnyRecord).categories.flatMap((c: AnyRecord) =>
    c.styles.map((s: AnyRecord) => ({ ...s, categoryLabel: c.name }))
  ),
};

const PATHS = (paths as unknown as AnyRecord).paths as AnyRecord[];
const PLAYBOOKS = playbooks as unknown as Record<string, AnyRecord>;
const EXPLAINERS = explainers as unknown as Record<string, AnyRecord>;
const COURSES = courses as unknown as Record<string, AnyRecord>;

function stripHtml(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|li|h[1-6]|section|tr|td|th)>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/[ \t]+/g, " ")
    .replace(/\n[ \t]+/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function bullets(items: unknown): string[] {
  if (!Array.isArray(items)) return [];
  return items
    .map((x) => (typeof x === "string" ? x.trim() : ""))
    .filter(Boolean)
    .map((x) => `- ${x}`);
}

function termMarkdown(t: Term, locale: Locale): string {
  const lines: string[] = [`# ${t.name}${t.en ? ` (${t.en})` : ""}`];
  if (t.quote) {
    const label = t.quoteLabel || (locale === "en" ? "You might say" : "你可能会说");
    lines.push(`> ${label}: ${t.quote}`);
  }
  if (t.summaryLead) lines.push("", t.summaryLead);
  if (t.summaryRest) lines.push("", t.summaryRest);
  for (const s of t.sections ?? []) {
    if (s.title) lines.push("", `## ${s.title}`);
    let wrote = false;
    if (s.cards?.length) {
      wrote = true;
      for (const c of s.cards) {
        lines.push(`- ${c.headText.replace(/\s+/g, " ")}`);
        if (c.bodyText) lines.push(`  ${c.bodyText}`);
      }
    }
    if (s.parts?.length) {
      wrote = true;
      for (const p of s.parts)
        lines.push(`${p.idx}. **${p.name}${p.en ? ` ${p.en}` : ""}** — ${p.desc}`);
    }
    if (s.variants?.length) {
      wrote = true;
      for (const v of s.variants)
        lines.push(`- **${v.name}${v.en ? ` ${v.en}` : ""}**: ${v.when}`);
    }
    if (s.scenes?.length) {
      wrote = true;
      for (const sc of s.scenes) lines.push(`- ${sc.cap}`);
    }
    if (s.references?.length) {
      wrote = true;
      for (const r of s.references) lines.push(`- [${r.title}](${r.href}) ${r.source}`);
    }
    if (!wrote && s.html) lines.push("", stripHtml(s.html));
  }
  return lines.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

function skillMarkdown(s: AnyRecord, locale: Locale): string {
  const lines = [`# ${s.name}`, s.tagline ? `> ${s.tagline}` : ""];
  const meta: string[] = [];
  if (s.categoryLabel) meta.push(`- ${locale === "en" ? "Category" : "分类"}: ${s.categoryLabel}`);
  if (s.platform) meta.push(`- ${locale === "en" ? "Platform" : "平台"}: ${s.platform}`);
  if (s.pricing) meta.push(`- ${locale === "en" ? "Pricing" : "收费"}: ${s.pricing}`);
  if (s.author) meta.push(`- ${locale === "en" ? "Author" : "作者"}: ${s.author}`);
  if (s.repo) meta.push(`- ${locale === "en" ? "Repo" : "仓库"}: ${s.repo}`);
  if (s.install) meta.push(`- ${locale === "en" ? "Install" : "安装"}: \`${s.install}\``);
  if (meta.length) lines.push("", ...meta);
  if (s.overview) lines.push("", `## ${locale === "en" ? "Overview" : "详细介绍"}`, "", s.overview);
  const features = bullets(s.features);
  if (features.length) lines.push("", `## ${locale === "en" ? "Key features" : "核心特性"}`, "", ...features);
  const useCases = bullets(s.useCases);
  if (useCases.length) lines.push("", `## ${locale === "en" ? "Use cases" : "适用场景"}`, "", ...useCases);
  if (s.bestFor) lines.push("", `## ${locale === "en" ? "Best for" : "适合谁"}`, "", s.bestFor);
  const tags = bullets(s.tags);
  if (tags.length) lines.push("", `## ${locale === "en" ? "Tags" : "标签"}`, "", ...tags);
  return lines.filter((x) => x !== "").join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

function promptMarkdown(p: AnyRecord, locale: Locale): string {
  const lines = [`# ${p.name}`, p.tagline ? `> ${p.tagline}` : ""];
  if (p.prompt)
    lines.push(
      "",
      `## ${locale === "en" ? "The prompt" : "提示词全文"}`,
      "",
      "```text",
      p.prompt,
      "```"
    );
  const why = bullets(p.why);
  if (why.length) lines.push("", `## ${locale === "en" ? "Why it works" : "为什么这么写"}`, "", ...why);
  if (p.example) lines.push("", `## ${locale === "en" ? "What it looks like" : "用起来的样子"}`, "", p.example);
  const pitfalls = bullets(p.pitfalls);
  if (pitfalls.length) lines.push("", `## ${locale === "en" ? "Where it bites" : "常见坑"}`, "", ...pitfalls);
  if (p.bestFor) lines.push("", `## ${locale === "en" ? "When to use it" : "什么时候用"}`, "", p.bestFor);
  if (p.models) lines.push("", `## ${locale === "en" ? "Models" : "适用模型"}`, "", p.models);
  const tags = bullets(p.tags);
  if (tags.length) lines.push("", `## ${locale === "en" ? "Tags" : "标签"}`, "", ...tags);
  return lines.filter((x) => x !== "").join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

function productMarkdown(p: AnyRecord, locale: Locale): string {
  const lines = [`# ${p.name}`, p.tagline ? `> ${p.tagline}` : ""];
  const meta: string[] = [];
  if (p.categoryLabel) meta.push(`- ${locale === "en" ? "Category" : "分类"}: ${p.categoryLabel}`);
  if (p.platform) meta.push(`- ${locale === "en" ? "Platform" : "平台"}: ${p.platform}`);
  if (p.pricing) meta.push(`- ${locale === "en" ? "Pricing" : "收费"}: ${p.pricing}`);
  if (p.url) meta.push(`- ${locale === "en" ? "Website" : "官网"}: ${p.url}`);
  if (meta.length) lines.push("", ...meta);
  if (p.overview) lines.push("", p.overview);
  const highlights = bullets(p.highlights);
  if (highlights.length) lines.push("", `## ${locale === "en" ? "Highlights" : "亮点"}`, "", ...highlights);
  if (p.bestFor) lines.push("", `## ${locale === "en" ? "Best for" : "适合谁"}`, "", p.bestFor);
  const tags = bullets(p.tags);
  if (tags.length) lines.push("", `## ${locale === "en" ? "Tags" : "标签"}`, "", ...tags);
  return lines.filter((x) => x !== "").join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

function assetMarkdown(a: AnyRecord, locale: Locale): string {
  const lines = [`# ${a.name}${a.en ? ` (${a.en})` : ""}`, a.tagline ? `> ${a.tagline}` : ""];
  if (a.intro) lines.push("", a.intro);
  const why = bullets(a.why);
  if (why.length) lines.push("", `## ${locale === "en" ? "Why it works" : "为什么成立"}`, "", ...why);
  const fits = bullets(a.fits);
  if (fits.length) lines.push("", `## ${locale === "en" ? "Fits" : "适合"}`, "", ...fits);
  if (a.prompt)
    lines.push(
      "",
      `## ${locale === "en" ? "Prompt" : "复刻提示词"}`,
      "",
      "```text",
      a.prompt,
      "```"
    );
  if (Array.isArray(a.cases) && a.cases.length) {
    lines.push("", `## ${locale === "en" ? "Cases" : "案例"}`);
    for (const c of a.cases) {
      lines.push(`- **${c.brand}**: ${c.note ?? ""}${c.source ? ` (${c.source})` : ""}`);
    }
  }
  return lines.filter((x) => x !== "").join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

function pathMarkdown(p: AnyRecord, locale: Locale): string {
  const lines = [`# ${p.name}`, p.tagline ? `> ${p.tagline}` : ""];
  const meta: string[] = [];
  if (p.audience) meta.push(`- ${locale === "en" ? "Audience" : "适合谁"}: ${p.audience}`);
  if (p.prereq) meta.push(`- ${locale === "en" ? "Prereq" : "前置"} : ${p.prereq}`);
  if (p.duration) meta.push(`- ${locale === "en" ? "Duration" : "时长"}: ${p.duration}`);
  if (meta.length) lines.push("", ...meta);
  if (p.outcome) lines.push("", `## ${locale === "en" ? "Outcome" : "做完得到什么"}`, "", p.outcome);
  if (Array.isArray(p.steps)) {
    lines.push("", `## ${locale === "en" ? "Steps" : "步骤"}`);
    p.steps.forEach((s: AnyRecord, i: number) => {
      lines.push("", `### ${i + 1}. ${s.title}`);
      if (s.why) lines.push("", s.why);
      if (s.done) lines.push("", `${locale === "en" ? "Done when" : "完成标志"}: ${s.done}`);
    });
  }
  return lines.filter((x) => x !== "").join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

function guideMarkdown(g: AnyRecord): string {
  const lines = [`# ${g.title}`, g.summary ? `> ${g.summary}` : ""];
  for (const s of Array.isArray(g.sections) ? g.sections : []) {
    lines.push("", `## ${s.n} ${s.title}`);
    for (const b of Array.isArray(s.blocks) ? s.blocks : []) {
      if (b.t === "p" || b.t === "h") lines.push("", b.text);
      else if (b.t === "note") lines.push("", `**${b.label}：** ${b.text}`);
      else if (b.t === "ul") lines.push("", ...bullets(b.items));
      else if (b.t === "copy") lines.push("", "```", b.text, "```");
      else if (b.t === "table") {
        lines.push("", `| ${b.head.join(" | ")} |`, `| ${b.head.map(() => "---").join(" |")} |`);
        for (const row of b.rows) lines.push(`| ${row.join(" | ")} |`);
      } else if (b.t === "links") {
        for (const l of b.items) lines.push(`- [${l.label}](${l.href})${l.note ? ` — ${l.note}` : ""}`);
      }
    }
  }
  return lines.filter((x) => x !== "").join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

function playbookMarkdown(p: AnyRecord, locale: Locale): string {
  if (p.kind === "guide") return guideMarkdown(p);
  const lines = [`# ${p.title}`, p.summary ? `> ${p.summary}` : ""];
  if (Array.isArray(p.intro)) lines.push("", ...p.intro);
  if (Array.isArray(p.steps)) {
    lines.push("", `## ${p.stepsLabel || (locale === "en" ? "Steps" : "步骤")}`);
    p.steps.forEach((s: AnyRecord, i: number) => {
      lines.push("", `### ${i + 1}. ${s.name}`);
      if (s.question) lines.push("", s.question);
      const points = bullets(s.points);
      if (points.length) lines.push("", ...points);
      if (s.done) lines.push("", `${locale === "en" ? "Done when" : "完成标志"}: ${s.done}`);
    });
  }
  return lines.filter((x) => x !== "").join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

function explainerMarkdown(e: AnyRecord, locale: Locale): string {
  const lines = [`# ${e.title}`, e.oneLiner ? `> ${e.oneLiner}` : ""];
  if (e.forWhom) lines.push("", `## ${locale === "en" ? "Who it is for" : "写给谁"}`, "", e.forWhom);
  if (Array.isArray(e.related) && e.related.length) {
    lines.push("", `## ${locale === "en" ? "Related" : "相关"}`);
    for (const r of e.related) lines.push(`- ${r.label || r.id}`);
  }
  return lines.filter((x) => x !== "").join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

/* ============================================================
   单项路径包导出（kind=path）：8 步 + 关联资产全文内联 + 上线清单
   ============================================================ */

/** 专题页正文比 explainerMarkdown 的摘要版厚得多，路径包要的是全文 */
function explainerFullMarkdown(e: AnyRecord, locale: Locale): string {
  const L = (zh: string, en: string) => (locale === "en" ? en : zh);
  const lines: string[] = [`# ${e.title}`, e.oneLiner ? `> ${e.oneLiner}` : ""];
  if (e.forWhom) lines.push("", `## ${L("写给谁", "Who it is for")}`, "", e.forWhom);
  if (e.memory?.line) lines.push("", `> ${e.memory.line}`);

  const block = (title: string, intro: unknown, items: unknown, fmt: (x: AnyRecord) => string[]) => {
    if (!intro && !Array.isArray(items)) return;
    lines.push("", `## ${title}`);
    if (typeof intro === "string" && intro) lines.push("", intro);
    if (Array.isArray(items)) for (const x of items) lines.push("", ...fmt(x));
  };

  if (e.background)
    block(L("背景", "Background"), e.background.intro, e.background.chain, (c) => [
      `### ${c.step ?? ""}`.trim(),
      c.text ?? "",
    ]);
  if (e.problem)
    block(L("要解决的问题", "The problem"), e.problem.intro, e.problem.items, (i) => [
      `- **${i.area ?? ""}**: ${i.issue ?? ""}`,
    ]);
  if (e.goal)
    block(L("目标", "Goals"), e.goal.intro, e.goal.items, (i) => [
      `- **${i.area ?? ""}**: ${i.issue ?? ""}`,
    ]);

  if (Array.isArray(e.nodes) && e.nodes.length) {
    lines.push("", `## ${L("系统拆解", "Architecture")}`);
    for (const n of e.nodes) {
      lines.push("", `### ${n.label ?? n.id ?? ""}${n.sublabel ? ` · ${n.sublabel}` : ""}`);
      if (n.oneLine) lines.push("", n.oneLine);
      if (n.thirtySec) lines.push("", n.thirtySec);
      if (n.deep) lines.push("", n.deep);
      if (n.impl) lines.push("", `**${L("实现口径", "Implementation")}**: ${n.impl}`);
      if (Array.isArray(n.followups) && n.followups.length) {
        lines.push("", `**${L("追问", "Follow-ups")}**`);
        for (const f of n.followups) lines.push(`- **Q: ${f.q ?? ""}** A: ${f.a ?? ""}`);
      }
    }
  }

  if (e.techStack) {
    lines.push("", `## ${L("技术栈与参数", "Tech stack & parameters")}`);
    if (e.techStack.intro) lines.push("", e.techStack.intro);
    for (const g of Array.isArray(e.techStack.groups) ? e.techStack.groups : []) {
      lines.push("", `### ${g.title ?? ""}`);
      for (const it of Array.isArray(g.items) ? g.items : []) {
        lines.push(`- **${it.k ?? ""}**: ${it.v ?? ""}`);
      }
    }
  }

  if (e.walkthrough)
    block(L("走一遍", "Walkthrough"), e.walkthrough.intro, e.walkthrough.steps, (s) => [
      `- ${s.text ?? ""}`,
    ]);
  if (e.pitfalls) {
    lines.push("", `## ${L("常见坑", "Pitfalls")}`);
    if (e.pitfallsIntro) lines.push("", e.pitfallsIntro);
    for (const p of e.pitfalls) {
      lines.push("", `### ${p.title ?? ""}`, "", p.text ?? "");
      if (p.fix) lines.push("", `**${L("怎么避", "Fix")}**: ${p.fix}`);
    }
  }
  if (Array.isArray(e.boundaries) && e.boundaries.length) {
    lines.push("", `## ${L("边界", "Boundaries")}`);
    for (const b of e.boundaries) lines.push(`- **${b.title ?? ""}**: ${b.text ?? ""}`);
  }
  if (e.impact) {
    lines.push("", `## ${L("影响面与验收", "Impact & gates")}`);
    if (e.impact.intro) lines.push("", e.impact.intro);
    if (e.impact.note) lines.push("", `> ${e.impact.note}`);
    for (const m of Array.isArray(e.impact.metrics) ? e.impact.metrics : [])
      lines.push(`- **${m.k ?? ""}**: ${m.v ?? ""}`);
    for (const g of Array.isArray(e.impact.gates) ? e.impact.gates : [])
      lines.push(`- [ ] **${g.k ?? ""}**: ${g.v ?? ""}`);
  }
  if (e.learning)
    block(L("能带走的判断", "What carries over"), e.learning.intro, e.learning.items, (i) => [
      `### ${i.title ?? ""}`, i.text ?? "",
    ]);
  if (e.review)
    block(L("复盘自问", "Review"), e.review.intro, e.review.items, (i) => [
      `- **${i.area ?? ""}** ${i.issue ?? ""}`,
    ]);
  if (Array.isArray(e.questions) && e.questions.length) {
    lines.push("", `## ${L("常见问题", "FAQ")}`);
    for (const q of e.questions) lines.push(`### ${q.q ?? ""}`, "", q.a ?? "");
  }
  return lines.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

/** 资产类型 → 全文渲染器；返回 null 表示这个类型还没有离线正文 */
function assetFullMarkdown(
  type: string,
  id: string,
  locale: Locale
): { title: string; markdown: string } | null {
  const pick = <T,>(list: T[], fn: (x: T) => string | undefined): T | undefined =>
    list.find((x) => fn(x) === id);

  if (type === "term" || type === "style") {
    const t = findTerm(id, locale) ?? findTerm(id, "zh");
    if (!t) return null;
    return { title: t.name, markdown: termMarkdown(t, locale) };
  }
  if (type === "prompt") {
    const p = pick(PROMPTS[locale] ?? PROMPTS.zh, (x) => x.id) ??
      pick(PROMPTS.zh, (x) => x.id);
    if (!p) return null;
    return { title: p.name, markdown: promptMarkdown(p, locale) };
  }
  if (type === "skill") {
    const s = pick(SKILLS[locale] ?? SKILLS.zh, (x) => x.id) ??
      pick(SKILLS.zh, (x) => x.id);
    if (!s) return null;
    return { title: s.name, markdown: skillMarkdown(s, locale) };
  }
  if (type === "guide" || type === "playbook") {
    const g = PLAYBOOKS[id];
    if (!g) return null;
    return { title: g.title, markdown: playbookMarkdown(g, locale) };
  }
  if (type === "explainer") {
    const e = EXPLAINERS[id];
    if (!e) return null;
    return { title: e.title, markdown: explainerFullMarkdown(e, locale) };
  }
  return null;
}

const LAUNCH_CHECKLIST: Record<Locale, string[]> = {
  zh: [
    "有一个能通过网址访问的 AI 应用，手机和电脑都能打开",
    "提问能得到回答，回答和输入对得上",
    "接了资料问答的：回答能指出依据，资料里没有答案时直说",
    "接了工具调用的：至少一个工具真能执行，高风险操作有确认",
    "有等待和流式状态，失败之后能重试",
    "密钥保存在服务端，能查看调用用量，常见报错和异常输入都有提示",
    "域名解析正常、HTTPS 证书有效，http 自动跳 https",
    "环境变量（模型密钥、数据库等）只在服务端配置，没进前端代码和仓库",
    "核心链路冒烟：提问 → 回答 → 刷新页面数据还在",
    "用另一个浏览器/无痕窗口打开公开网址，确认不登录也能用",
  ],
  en: [
    "A working AI app reachable by URL on phone and desktop",
    "Asking a question returns an answer that matches the input",
    "If you wired your own docs: answers cite sources and admit when nothing matches",
    "If you wired tools: at least one tool really executes, risky actions need confirmation",
    "Loading and streaming states exist; failures can be retried",
    "Keys live server-side; usage is visible; common errors and bad input are handled",
    "Domain resolves, HTTPS cert is valid, http redirects to https",
    "Env vars (model keys, database) are server-side only — not in frontend code or the repo",
    "Smoke the core loop: ask → answer → reload and data persists",
    "Open the public URL in a fresh/private browser without login and confirm it works",
  ],
};

export function buildPathPackMarkdown(
  pathId: string,
  locale: Locale = "zh"
): string | null {
  const L = (zh: string, en: string) => (locale === "en" ? en : zh);
  const raw = PATHS.find((p: AnyRecord) => p.id === pathId);
  if (!raw) return null;
  const date = new Date().toISOString().slice(0, 10);

  // 与站内 resolvePath 同一套资产表；这里直接读原始 assets，逐个取全文
  const steps: { title: string; why: string; done: string; assets: AnyRecord[] }[] =
    Array.isArray(raw.steps) ? raw.steps : [];

  const out: string[] = [
    `# ${raw.name} · ${L("路径包", "path pack")} · ${date}`,
    "",
    `> ${raw.tagline ?? ""}`,
    "",
    `## ${L("这个包怎么用", "How to use this pack")}`,
    "",
    L(
      "这是「做出第一个 AI 应用」的完整离线包：8 步每步写清做什么、怎么算完成，32 份关联材料（提示词、概念、案例、手册、技能）全文内联在对应步骤下面，离线可读、可以直接喂给 AI 编程助手按步执行。",
      "The complete offline pack for this path: 8 steps with a definition of done each, and all 32 related materials (prompts, concepts, stories, playbooks, skills) inlined in full under their steps. Readable offline and safe to hand to a coding agent."
    ),
    "",
    `- ${L("用法", "Usage")}: ${L("把本文件交给 AI 编程助手，按「第 1 步 → 第 8 步」顺序执行；每步末尾的「完成标志」就是验收标准，没达到就回到这一步。", "Hand this file to your coding agent and work through steps 1 to 8 in order. The done-check at the end of each step is the acceptance test — if it fails, redo that step.")}`,
    `- ${L("边界", "Scope")}: ${L("本包只含这一条路径：不含其他路径、全库离线包和总 SKILL.md；站内阅读仍免费。", "This pack covers this one path only — no other paths, no full-library pack, no global SKILL.md. Reading on the site stays free.")}`,
    `- ${L("来源", "Source")}: ${SITE}/paths/${pathId}`,
    "",
    `## ${L("目录", "Contents")}`,
    "",
  ];

  steps.forEach((s, i) => {
    out.push(`- [${L(`第 ${i + 1} 步`, `Step ${i + 1}`)} · ${s.title}](#step-${i + 1})`);
  });
  out.push("");

  let assetCount = 0;
  const missing: string[] = [];
  steps.forEach((s, i) => {
    out.push(`<a id="step-${i + 1}"></a>`, "", `## ${L(`第 ${i + 1} 步`, `Step ${i + 1}`)} · ${s.title}`, "");
    if (s.why) out.push(s.why, "");
    if (s.done)
      out.push(`**${L("完成标志", "Done when")}**: ${s.done}`, "");

    const assets = Array.isArray(s.assets) ? s.assets : [];
    if (assets.length) {
      out.push(`### ${L("本步材料", "Materials for this step")}`, "");
      for (const a of assets) {
        const type = String(a?.type ?? "");
        const id = String(a?.id ?? "");
        const hit = assetFullMarkdown(type, id, locale);
        if (!hit) {
          missing.push(`${type}:${id}`);
          continue;
        }
        assetCount += 1;
        const anchor = `asset-${type}-${id}`.replace(/[^a-zA-Z0-9_-]+/g, "-");
        out.push(`<a id="${anchor}"></a>`, "");
        // 渲染器产物以「# 标题」开头，这里降成三级标题，避免把包的层级冲掉
        const body = hit.markdown.replace(/^#\s+[^\n]+\n?/, "");
        const typeLabel =
          type === "term" || type === "style"
            ? L("概念", "Concept")
            : type === "prompt"
              ? L("提示词", "Prompt")
              : type === "skill"
                ? L("技能", "Skill")
                : type === "explainer"
                  ? L("案例", "Story")
                  : L("手册", "Playbook");
        out.push(`#### ${typeLabel} · ${hit.title}`, "", body, "", "---", "");
        if (a?.note) out.push(`> ${L("这一步为什么要它", "Why it's here")}: ${a.note}`, "");
      }
    }
  });

  out.push(
    `<a id="launch-checklist"></a>`,
    "",
    `## ${L("上线检查清单", "Launch checklist")}`,
    "",
    L("第 8 步走完后逐条核对，全部打勾才算真的上线了。", "Check every box after step 8 — all of them must pass before you call it launched."),
    "",
    ...LAUNCH_CHECKLIST[locale].map((item) => `- [ ] ${item}`),
    "",
    "---",
    "",
    L(
      `本包共 ${assetCount} 份内联材料。持续更新：重新下载最新版即可，文件名带日期。`,
      `This pack inlines ${assetCount} materials. Updates: download the latest pack again; the filename carries the date.`
    ),
    ""
  );

  if (missing.length)
    console.error(`path pack ${pathId}: unresolved assets`, missing);

  return out.join("\n").replace(/\n{3,}/g, "\n\n").trim() + "\n";
}

type Resolved = {
  title: string;
  typeLabel: string;
  href: string;
  markdown: string;
};

function findTerm(id: string, locale: Locale): Term | undefined {
  const list = TERMS[locale] ?? TERMS.zh;
  return list.find((t) => t.slug === id) ?? TERMS.zh.find((t) => t.slug === id);
}

function findIn(list: AnyRecord[], id: string): AnyRecord | undefined {
  return list.find((x) => x.id === id);
}

export function resolveEntry(
  kind: string,
  id: string,
  locale: Locale = "zh"
): Resolved | null {
  if (kind === "term") {
    const t = findTerm(id, locale);
    if (!t) return null;
    return {
      title: t.name,
      typeLabel: locale === "en" ? "Concept" : "概念",
      href: `${SITE}${locale === "en" ? "/en" : ""}/${t.slug}`,
      markdown: termMarkdown(t, locale),
    };
  }
  if (kind === "skill") {
    const s = findIn(SKILLS[locale] ?? SKILLS.zh, id) ?? findIn(SKILLS.zh, id);
    if (!s) return null;
    return {
      title: s.name,
      typeLabel: locale === "en" ? "Skill" : "技能",
      href: `${SITE}${locale === "en" ? "/en" : ""}/skills/${s.id}`,
      markdown: skillMarkdown(s, locale),
    };
  }
  if (kind === "prompt") {
    const p = findIn(PROMPTS[locale] ?? PROMPTS.zh, id) ?? findIn(PROMPTS.zh, id);
    if (!p) return null;
    return {
      title: p.name,
      typeLabel: locale === "en" ? "Prompt" : "提示词",
      href: `${SITE}${locale === "en" ? "/en" : ""}/prompts/${p.id}`,
      markdown: promptMarkdown(p, locale),
    };
  }
  if (kind === "product") {
    const p = findIn(PRODUCTS[locale] ?? PRODUCTS.zh, id) ?? findIn(PRODUCTS.zh, id);
    if (!p) return null;
    return {
      title: p.name,
      typeLabel: locale === "en" ? "Product" : "产品",
      href: `${SITE}${locale === "en" ? "/en" : ""}/products/${p.id}`,
      markdown: productMarkdown(p, locale),
    };
  }
  if (kind === "asset") {
    const a = findIn(ASSETS[locale] ?? ASSETS.zh, id) ?? findIn(ASSETS.zh, id);
    if (!a) return null;
    return {
      title: a.name,
      typeLabel: locale === "en" ? "Design asset" : "设计",
      href: `${SITE}${locale === "en" ? "/en" : ""}/assets/${a.id}`,
      markdown: assetMarkdown(a, locale),
    };
  }
  if (kind === "path") {
    const p = PATHS.find((x) => x.id === id);
    if (!p) return null;
    return {
      title: p.name,
      typeLabel: locale === "en" ? "Path" : "路径",
      href: `${SITE}/paths/${p.id}`,
      markdown: pathMarkdown(p, locale),
    };
  }
  if (kind === "playbook") {
    const p = PLAYBOOKS[id];
    if (!p) return null;
    return {
      title: p.title,
      typeLabel: locale === "en" ? "Playbook" : "手册",
      href: `${SITE}/playbooks/${id}`,
      markdown: playbookMarkdown(p, locale),
    };
  }
  if (kind === "explainer") {
    const e = EXPLAINERS[id];
    if (!e) return null;
    return {
      title: e.title,
      typeLabel: locale === "en" ? "Story" : "专题",
      href: `${SITE}/explains/${id}`,
      markdown: explainerMarkdown(e, locale),
    };
  }
  if (kind === "course") {
    const c = COURSES[id];
    if (!c || c.kind !== "list") return null;
    const title = String(c.title ?? "").split("｜")[0];
    return {
      title,
      typeLabel: locale === "en" ? "Course" : "课程",
      href: `${SITE}/courses/${id}`,
      markdown: `# ${title}\n\n${SITE}/courses/${id}`,
    };
  }
  return null;
}

/** 收藏只存 slug，按现有内容类型依次解析；目前只到概念/设计/技能/提示词 */
export function resolveFavorite(slug: string, locale: Locale = "zh"): Resolved | null {
  for (const kind of ["term", "asset", "skill", "prompt"]) {
    const hit = resolveEntry(kind, slug, locale);
    if (hit) return hit;
  }
  return null;
}

function favoritesBody(
  slugs: string[],
  locale: Locale,
  notes: Record<string, string>
): string {
  return slugs
    .map((slug) => ({ slug, entry: resolveFavorite(slug, locale) }))
    .filter((x): x is { slug: string; entry: Resolved } => Boolean(x.entry))
    .map(({ slug, entry }) => {
      const note = notes[slug]?.trim();
      const parts = [entry.markdown];
      if (note)
        parts.push(
          `> ${locale === "en" ? "My note" : "我的备注"}: ${note.replace(/\n/g, "\n> ")}`
        );
      parts.push(`— ${entry.typeLabel} · ${entry.href}`);
      return parts.join("\n\n");
    })
    .join("\n\n---\n\n");
}

export function buildFavoritesMarkdown(
  slugs: string[],
  locale: Locale = "zh",
  opts: { title?: string; notes?: Record<string, string> } = {}
): string {
  const date = new Date().toISOString().slice(0, 10);
  const entries = slugs
    .map((slug) => resolveFavorite(slug, locale))
    .filter(Boolean).length;

  const heading = opts.title || (locale === "en" ? "BuildHub favorites" : "BuildHub 收藏");
  const count = locale === "en" ? `${entries} entries` : `共 ${entries} 条`;
  const intro =
    locale === "en"
      ? "Exported from BuildHub. Each entry keeps its source link."
      : "从 BuildHub 导出，每条都带原始链接。";

  const body = favoritesBody(slugs, locale, opts.notes ?? {});

  return [`# ${heading} · ${date}`, "", count, "", intro, "", "---", "", body, ""]
    .join("\n")
    .replace(/\n{4,}/g, "\n\n\n");
}

export function exportFilename(kind: string, id: string | null = null): string {
  const date = new Date().toISOString().slice(0, 10);
  const safe = (id ?? kind).replace(/[^a-zA-Z0-9_-]+/g, "-").slice(0, 60);
  return `buildhub-${safe}-${date}.md`;
}

export type PackInput = {
  favorites: string[];
  notes: Record<string, string>;
  collections: { name: string; slugs: string[] }[];
  forks: {
    playbookId: string;
    title: string;
    steps: { name: string; done?: string }[];
    progress: { stepIndex: number; status: string; result: string; blocker: string }[];
  }[];
};

const MARK: Record<string, string> = { done: "✓", doing: "→", todo: "·" };

/** 收藏包 = 收藏全文 + 收藏夹清单 + 复刻进度，一次拿走自己攒下的全部东西 */
export function buildPackMarkdown(input: PackInput, locale: Locale = "zh"): string {
  const date = new Date().toISOString().slice(0, 10);
  const L = (zh: string, en: string) => (locale === "en" ? en : zh);
  const out: string[] = [
    `# ${L("BuildHub 我的收藏包", "My BuildHub pack")} · ${date}`,
    "",
    L(
      "这里面是你在这个站上攒下的全部东西：收藏的正文、自己分的收藏夹、以及每份手册走到哪一步。",
      "Everything you have accumulated here: the full text of your favorites, your own collections, and how far you got in each playbook."
    ),
    "",
    "---",
    "",
  ];

  const CN = ["一", "二", "三", "四"];
  const sections: { head: string; body: string[] }[] = [];

  sections.push({
    head: `${L("我的收藏", "My favorites")} · ${input.favorites.length}`,
    body: ["", favoritesBody(input.favorites, locale, input.notes), ""],
  });

  if (input.collections.length) {
    const body: string[] = [""];
    for (const c of input.collections) {
      body.push(`### ${c.name} · ${c.slugs.length}`, "");
      for (const slug of c.slugs) {
        const hit = resolveFavorite(slug, locale);
        body.push(
          hit
            ? `- ${hit.typeLabel} · [${hit.title}](${hit.href})`
            : `- ${slug} ${L("（内容已下线）", "(removed)")}`
        );
      }
      body.push("");
    }
    sections.push({ head: L("我的收藏夹", "My collections"), body });
  }

  if (input.forks.length) {
    const body: string[] = [""];
    for (const f of input.forks) {
      const byIndex = new Map(f.progress.map((p) => [p.stepIndex, p]));
      const doneCount = f.steps.filter((_, i) => byIndex.get(i)?.status === "done").length;
      body.push(`### ${f.title} · ${doneCount}/${f.steps.length}`, "");
      f.steps.forEach((s, i) => {
        const p = byIndex.get(i);
        const bits = [`${i + 1}. ${MARK[p?.status ?? "todo"] ?? "·"} ${s.name}`];
        if (p?.result?.trim()) bits.push(`${L("我的结果", "Result")}: ${p.result.trim()}`);
        if (p?.blocker?.trim()) bits.push(`${L("卡点", "Blocked")}: ${p.blocker.trim()}`);
        body.push(bits.join(" — "));
      });
      body.push("");
    }
    sections.push({ head: L("我的复刻进度", "My playbooks in progress"), body });
  }

  sections.forEach((s, i) => {
    out.push(`## ${CN[i] ?? i + 1}、${s.head}`, "", ...s.body);
  });

  return out.join("\n").replace(/\n{3,}/g, "\n\n").trim() + "\n";
}

/* ============================================================
   PRO 离线包 / SKILL.md
   ============================================================ */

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

function designLink(slug: string, locale: Locale): string {
  return `${SITE}${locale === "en" ? "/en" : ""}/design?nav=${slug}`;
}

function styleRefMarkdown(t: AnyRecord, locale: Locale): string {
  const lines = [`# ${t.name}${t.en ? ` (${t.en})` : ""}`];
  if (t.tagline) lines.push("", `> ${t.tagline}`);
  if (t.slug)
    lines.push("", `- ${locale === "en" ? "Open it on the site" : "在站里点开看"}: ${designLink(t.slug, locale)}`);
  return lines.join("\n").trim();
}

function iconStyles(locale: Locale): AnyRecord[] {
  return ASSETS[locale] ?? ASSETS.zh;
}

function agentKitMarkdown(locale: Locale): string {
  const L = (zh: string, en: string) => (locale === "en" ? en : zh);
  const s = packStats(locale);
  const { web, libs } = designRefs(locale);
  const icons = iconStyles(locale);
  const pathTasks: Record<string, [string, string]> = {
    "first-website": ["上线第一个官网", "Ship the first product site"],
    "first-ai-app": ["上线第一个 AI 应用", "Ship the first AI app"],
  };
  const prompts = (PROMPTS[locale] ?? PROMPTS.zh) as AnyRecord[];
  const skills = (SKILLS[locale] ?? SKILLS.zh) as AnyRecord[];
  const routeRows = PATHS.map((p: AnyRecord) => {
    const task = pathTasks[p.id] ?? [p.name, p.name];
    return `| ${L(task[0], task[1])} | ${L("四、路径", "4. Paths")} · ${p.name} |`;
  });
  const lines: string[] = [
    "---",
    "name: buildhub",
    `description: ${L(
      "把想法做成可上线产品的内容索引：提示词、技能、设计参考和路径",
      "Content index for shipping a real product: prompts, skills, design references and paths"
    )}`,
    "---",
    "",
    "# BuildHub",
    "",
    L(
      "这是 BuildHub PRO 离线包的入口文件。完整内容在同一个 Markdown 文件的七章里：先读这里，再按任务跳到对应章节，不要一次把全文读进上下文。",
      "This is the entry file for the BuildHub PRO pack. The full content lives in one Markdown file split into seven chapters: read this first, then jump to the chapter the task needs. Do not load the whole file into context."
    ),
    "",
    `## ${L("包里有什么", "What is inside")}`,
    "",
    `- ${L("一、提示词", "1. Prompts")} — ${s.prompts} ${L("条可复制提示词，按任务分 7 类", "copy-ready prompts in 7 task groups")}`,
    `- ${L("二、技能", "2. Skills")} — ${s.skills} ${L("个技能，覆盖元技能、工程流、设计前端、文档与浏览器自动化", "skills across meta skills, engineering, design/frontend, docs and browser automation")}`,
    `- ${L("三、设计参考", "3. Design references")} — ${s.designRefs} ${L("条：网页风格、App 图标风格与图标库", "covering web styles, app icon styles and icon libraries")}`,
    `- ${L("四、路径", "4. Paths")} — ${s.paths} ${L("条从想法到上线的路径", "end-to-end paths from idea to launch")}`,
    `- ${L("五、手册", "5. Playbooks")} — ${s.playbooks} ${L("本带完成标志的手册", "playbooks with definitions of done")}`,
    `- ${L("六、专题", "6. Explainers")} — ${s.explainers} ${L("篇从 0 到 1 的完整拆解", "long-form build breakdowns")}`,
    `- ${L("七、概念索引", "7. Concept index")} — ${s.concepts} ${L("条概念词条，每条带站内链接", "concept entries, each with a link back to the site")}`,
    "",
    `## ${L("按任务路由", "Route by task")}`,
    "",
    `| ${L("你要做的事", "Task")} | ${L("先读", "Read first")} |`,
    "| --- | --- |",
    ...routeRows,
    `| ${L("把模糊想法说清楚", "Clarify a fuzzy idea")} | ${L("一、提示词", "1. Prompts")} · ${prompts[0]?.name ?? ""} |`,
    `| ${L("找现成技能", "Find an existing skill")} | ${L("二、技能", "2. Skills")} · ${
      skills.find((k: AnyRecord) => k.id === "find-skills")?.name ?? ""
    } |`,
    `| ${L("定视觉方向", "Pick a visual direction")} | ${L("三、设计参考", "3. Design references")} |`,
    "",
    `## ${L("使用约定", "Conventions")}`,
    "",
    `- ${L("每条提示词都是完整正文，可直接复制，只填 {{...}} 占位符，不要改写其余部分。", "Every prompt is the full text. Copy it as-is; only fill in the {{...}} placeholders.")}`,
    `- ${L("每条设计参考都带站内界面链接；App 图标风格另有 AI 生图提示词。", "Each design reference links back to the site; app icon styles also ship an AI image prompt.")}`,
    `- ${L("每条路径的每一步都有「完成标志」；没达到就回到上一步。", "Every path step has a definition of done. If it is not met, go back one step.")}`,
    `- ${L("先把目标问清楚，再写代码。", "Get the goal straight before writing code.")}`,
    "",
    `## ${L("安装位置", "Where to install")}`,
    "",
    `- Claude Code: \`.claude/skills/buildhub/SKILL.md\``,
    `- Cursor: \`.cursor/rules/buildhub.mdc\``,
    `- Codex CLI / Gemini CLI: ${L("在 AGENTS.md / GEMINI.md 里引用本文件", "reference this file from AGENTS.md / GEMINI.md")}`,
    `- Obsidian: ${L("把离线包那个 .md 文件放进 vault", "drop the pack's .md file into a vault")}`,
    "",
    `## ${L("全部条目", "Full list")}`,
    "",
    `### ${L("提示词", "Prompts")} (${s.prompts})`,
    "",
    ...(PROMPTS[locale] ?? PROMPTS.zh).map(
      (p: AnyRecord) => `- ${p.name}${p.tagline ? ` — ${p.tagline}` : ""}`
    ),
    "",
    `### ${L("技能", "Skills")} (${s.skills})`,
    "",
    ...(SKILLS[locale] ?? SKILLS.zh).map(
      (k: AnyRecord) => `- ${k.name}${k.tagline ? ` — ${k.tagline}` : ""}`
    ),
    "",
    `### ${L("设计参考", "Design references")} (${web.length + icons.length + libs.length})`,
    "",
    ...[...web, ...icons, ...libs].map(
      (t: AnyRecord) => `- ${t.name}${t.tagline ? ` — ${t.tagline}` : ""}`
    ),
    "",
  ];
  return lines.join("\n").replace(/\n{3,}/g, "\n\n").trim() + "\n";
}

function conceptsIndex(locale: Locale): string[] {
  const list = TERMS[locale] ?? TERMS.zh;
  return list.map((t) => {
    const lead = (t.summaryLead ?? "").replace(/\s+/g, " ").trim();
    return `- [${t.name}](${SITE}${locale === "en" ? "/en" : ""}/${t.slug})${lead ? ` — ${lead}` : ""}`;
  });
}

export type PackStats = {
  concepts: number;
  prompts: number;
  skills: number;
  designRefs: number;
  designWeb: number;
  designIcons: number;
  designLibs: number;
  paths: number;
  playbooks: number;
  explainers: number;
};

/** 离线包里每一部分的真实条数，页面与导出正文共用同一个来源 */
export function packStats(locale: Locale = "zh"): PackStats {
  const { web, libs } = designRefs(locale);
  const icons = iconStyles(locale);
  return {
    concepts: (TERMS[locale] ?? TERMS.zh).length,
    prompts: (PROMPTS[locale] ?? PROMPTS.zh).length,
    skills: (SKILLS[locale] ?? SKILLS.zh).length,
    designRefs: web.length + icons.length + libs.length,
    designWeb: web.length,
    designIcons: icons.length,
    designLibs: libs.length,
    paths: PATHS.length,
    playbooks: Object.keys(PLAYBOOKS).length,
    explainers: Object.keys(EXPLAINERS).length,
  };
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

export function buildLibraryMarkdown(locale: Locale = "zh"): string {
  const L = (zh: string, en: string) => (locale === "en" ? en : zh);
  const date = new Date().toISOString().slice(0, 10);
  const prompts = PROMPTS[locale] ?? PROMPTS.zh;
  const skills = SKILLS[locale] ?? SKILLS.zh;
  const { web, libs } = designRefs(locale);
  const icons = iconStyles(locale);
  const terms = TERMS[locale] ?? TERMS.zh;

  const parts: string[] = [
    `# ${L("BuildHub PRO 离线包", "BuildHub PRO pack")} · ${date}`,
    "",
    L(
      "这是 BuildHub PRO 的完整离线包：提示词、技能、设计参考、路径、手册、专题，加上概念索引和给 Agent 用的入口文件。建议先读 SKILL.md，再按任务翻对应章节。",
      "The complete BuildHub PRO pack: prompts, skills, design references, paths, playbooks, stories, the concept index and the agent entry file. Read SKILL.md first, then open only the section you need."
    ),
    "",
    "---",
    "",
    "## SKILL.md",
    "",
    agentKitMarkdown(locale),
    "",
    "---",
    "",
    `## ${L("一、提示词", "1. Prompts")} · ${prompts.length}`,
    "",
  ];
  for (const p of prompts) {
    parts.push(promptMarkdown(p, locale), "", "---", "");
  }

  parts.push("---", "", `## ${L("二、技能", "2. Skills")} · ${skills.length}`, "");
  for (const s of skills) {
    parts.push(skillMarkdown(s, locale), "", "---", "");
  }

  parts.push(
    "---",
    "",
    `## ${L("三、设计参考", "3. Design references")} · ${web.length + icons.length + libs.length}`,
    "",
    `### ${L("网页风格", "Web styles")} · ${web.length}`,
    "",
    ...web.map((t) => [styleRefMarkdown(t, locale), ""].join("\n")),
    `### ${L("App 图标风格", "App icon styles")} · ${icons.length}`,
    "",
    ...icons.map((a) => [assetMarkdown(a, locale), ""].join("\n")),
    `### ${L("图标库", "Icon libraries")} · ${libs.length}`,
    "",
    ...libs.map((t) => [styleRefMarkdown(t, locale), ""].join("\n")),
    "---",
    "",
    `## ${L("四、路径", "4. Paths")} · ${PATHS.length}`,
    "",
    ...PATHS.map((p: AnyRecord) => [pathMarkdown(p, locale), "", "---", ""].join("\n")),
    "",
    `## ${L("五、手册", "5. Playbooks")} · ${Object.keys(PLAYBOOKS).length}`,
    "",
    ...Object.entries(PLAYBOOKS).map(([, p]) =>
      [playbookMarkdown(p, locale), "", "---", ""].join("\n")
    ),
    "",
    `## ${L("六、专题", "6. Stories")} · ${Object.keys(EXPLAINERS).length}`,
    "",
    ...Object.entries(EXPLAINERS).map(([, e]) =>
      [explainerMarkdown(e, locale), "", "---", ""].join("\n")
    ),
    "",
    `## ${L("七、概念索引", "7. Concept index")} · ${terms.length}`,
    "",
    ...conceptsIndex(locale),
    "",
    "---",
    "",
    `${L("持续更新：重新下载最新版即可，文件名带日期。", "Updates: download the latest pack again; the filename carries the date.")}`,
    "",
  );

  return parts.join("\n").replace(/\n{4,}/g, "\n\n\n").trim() + "\n";
}

export function buildAgentKitMarkdown(locale: Locale = "zh"): string {
  return agentKitMarkdown(locale);
}

export function buildSampleMarkdown(locale: Locale = "zh"): string {
  const L = (zh: string, en: string) => (locale === "en" ? en : zh);
  const date = new Date().toISOString().slice(0, 10);
  const prompt = (PROMPTS[locale] ?? PROMPTS.zh)[0];
  const skill = (SKILLS[locale] ?? SKILLS.zh).find((s: AnyRecord) => s.id === "find-skills") ??
    (SKILLS[locale] ?? SKILLS.zh)[0];
  const icon = iconStyles(locale)[0];
  const { web } = designRefs(locale);
  const path = PATHS[0];
  const s = packStats(locale);

  return [
    `# ${L("BuildHub PRO 离线包 · 免费样例", "BuildHub PRO pack · free sample")} · ${date}`,
    "",
    L(
      `这是一份样例，从完整离线包里各抽了一条。完整版包含 ${s.concepts} 条概念、${s.prompts} 条提示词、${s.skills} 个技能、${s.designRefs} 条设计参考、${s.paths} 条路径、${s.playbooks} 本手册，和一份给 AI 用的入口文件 SKILL.md。`,
      `A sample with one entry from each part of the full pack. The full version holds ${s.concepts} concepts, ${s.prompts} prompts, ${s.skills} skills, ${s.designRefs} design references, ${s.paths} paths, ${s.playbooks} playbooks, and the SKILL.md entry file for your agent.`
    ),
    "",
    `- ${SITE}${locale === "en" ? "/en?pro=1" : "/?pro=1"}`,
    "",
    "---",
    "",
    "## SKILL.md",
    "",
    agentKitMarkdown(locale),
    "",
    "---",
    "",
    `## ${L("样例提示词", "Sample prompt")}`,
    "",
    promptMarkdown(prompt, locale),
    "",
    "---",
    "",
    `## ${L("样例技能", "Sample skill")}`,
    "",
    skillMarkdown(skill, locale),
    "",
    "---",
    "",
    `## ${L("样例设计参考", "Sample design reference")}`,
    "",
    assetMarkdown(icon, locale),
    "",
    web[0] ? styleRefMarkdown(web[0], locale) : "",
    "",
    "---",
    "",
    `## ${L("样例路径", "Sample path")}`,
    "",
    pathMarkdown(path, locale),
    "",
    "---",
    "",
    L(
      "完整离线包和 SKILL.md 在 BuildHub PRO 页面下载。",
      "Download the full pack and the SKILL.md on the BuildHub PRO page."
    ),
    "",
  ]
    .filter((x) => x !== "")
    .join("\n")
    .replace(/\n{4,}/g, "\n\n\n")
    .trim() + "\n";
}
