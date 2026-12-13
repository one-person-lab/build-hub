#!/usr/bin/env node
/**
 * first-ai-app 路径包开卖前质量门禁（item 66）：
 * 对 paths.json 中该路径的全部步骤与关联资产做数据级扫描，
 * 确认每个 asset ref 都能解析到真实条目且正文非空——
 * 这就是导出 Markdown「零断链、无缺文」的来源层校验。
 *
 * 用法：node scripts/check-path-pack.mjs [pathId]
 * 退出码：0 全部通过；1 存在缺失/空正文。
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DATA = path.join(ROOT, "src", "data");
const PATH_ID = process.argv[2] || "first-ai-app";

const load = (name) => JSON.parse(fs.readFileSync(path.join(DATA, name), "utf8"));

const pathsData = load("paths.json");
const terms = new Map(load("terms.json").map((t) => [t.slug, t]));
const skills = new Map();
for (const c of load("skills.json").categories ?? [])
  for (const s of c.skills ?? []) skills.set(s.id, s);
const prompts = new Map();
for (const c of load("prompts.json").categories ?? [])
  for (const p of c.prompts ?? []) prompts.set(p.id, p);
const explainers = load("explainers.json");
const playbooks = load("playbooks.json");
const courses = load("courses.json");
// 注：paths.ts 里 term 与 style 两种 ref 都查 terms.json（style-* 是概念词条 slug）

/** 与 src/lib/paths.ts resolveAsset 同口径的存在性检查，另加正文非空断言 */
function checkAsset(ref) {
  const { type, id } = ref;
  switch (type) {
    case "term":
    case "style": {
      const t = terms.get(id);
      if (!t) return `${type}:${id} 不存在`;
      const hasBody = !!(
        t.summaryLead ||
        t.summaryRest ||
        t.sections?.length ||
        t.quote ||
        t.demoHtml
      );
      return hasBody ? null : `${type}:${id} 正文为空`;
    }
    case "prompt": {
      const p = prompts.get(id);
      if (!p) return `prompt:${id} 不存在`;
      return p.prompt || p.why ? null : `prompt:${id} 正文为空`;
    }
    case "skill": {
      const s = skills.get(id);
      if (!s) return `skill:${id} 不存在`;
      return s.overview || s.features?.length || s.useCases?.length
        ? null
        : `skill:${id} 正文为空`;
    }
    case "guide": {
      const g = playbooks[id];
      if (!g) return `guide:${id} 不存在`;
      // playbook 有两种形态：steps 型（self-productize）与 sections/guide 型（ai-coding-guide）
      return g.steps?.length || g.sections?.length || g.intro || g.summary
        ? null
        : `guide:${id} 正文为空`;
    }
    case "explainer": {
      const e = explainers[id];
      if (!e) return `explainer:${id} 不存在`;
      return e.walkthrough?.length || e.problem || e.goal ? null : `explainer:${id} 正文为空`;
    }
    case "course": {
      const c = courses[id];
      if (!c?.title) return `course:${id} 不存在`;
      return c.mainHtml ? null : `course:${id} 正文为空`;
    }
    case "chapter": {
      const ch = courses.chapters?.[id];
      if (!ch) return `chapter:${id} 不存在`;
      return ch.title || ch.html || ch.body ? null : `chapter:${id} 正文为空`;
    }
    default:
      return `未知资产类型 ${type}:${id}`;
  }
}

const entry = (pathsData.paths ?? []).find((p) => p.id === PATH_ID);
if (!entry) {
  console.error(`paths.json 中找不到路径 ${PATH_ID}`);
  process.exit(1);
}

const problems = [];
const seen = new Set();
let assetCount = 0;

entry.steps?.forEach((step, i) => {
  if (!step.title?.trim()) problems.push(`第 ${i + 1} 步缺 title`);
  if (!step.why?.trim()) problems.push(`第 ${i + 1} 步「${step.title}」缺 why`);
  if (!step.done?.trim()) problems.push(`第 ${i + 1} 步「${step.title}」缺完成标志 done`);
  for (const ref of step.assets ?? []) {
    assetCount += 1;
    const key = `${ref.type}:${ref.id}`;
    if (seen.has(key)) {
      problems.push(`资产重复引用 ${key}（第 ${i + 1} 步）`);
      continue;
    }
    seen.add(key);
    const err = checkAsset(ref);
    if (err) problems.push(`第 ${i + 1} 步「${step.title}」：${err}`);
  }
});

console.log(
  `check-path-pack: ${PATH_ID} — ${entry.steps?.length ?? 0} 步 / ${assetCount} 资产引用 / 去重后 ${seen.size} 个`
);
if (problems.length) {
  for (const p of problems) console.error(`  ✗ ${p}`);
  console.error(`门禁未过：${problems.length} 处问题`);
  process.exit(1);
}
console.log("门禁通过：全部资产可解析且正文非空");
