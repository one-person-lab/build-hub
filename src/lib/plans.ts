export type Plan = {
  key: string;
  name: string;
  money: string;
  days: number | "lifetime";
};

export const PLANS: Plan[] = [
  { key: "monthly", name: "BuildHub PRO 月卡", money: "9.90", days: 30 },
  { key: "yearly", name: "BuildHub PRO 年卡", money: "69.90", days: 365 },
  { key: "lifetime", name: "BuildHub PRO 终身买断", money: "168.00", days: "lifetime" },
];

/**
 * 真钱验证通道：1 分钱走完整下单—扫码—回调—到账，给号 1 天 PRO。
 * 故意不进 PLANS，付费弹窗永远不会渲染它；只有白名单账号能下单（见 isOwner）。
 */
export const TEST_PLAN: Plan = {
  key: "test",
  name: "BuildHub PRO 验证单",
  money: "0.01",
  days: 1,
};

export function getPlan(key: string): Plan | undefined {
  return [...PLANS, TEST_PLAN].find((p) => p.key === key);
}

/* ============================================================
   已下线 SKU（item 113，2026-12-15 老大拍板）：单项路径包与 PRO 补差
   不再出售，getSku 不再返回它们；保留定义只为历史订单的
   结算/撤销/后台展示能解析 plan → sku。新订单一律走 getSku。
   ============================================================ */

export type SkuKind = "pro" | "path" | "pro_upgrade";

export type Sku = Plan & {
  kind: SkuKind;
  /** kind=path 时对应的路径 id（/paths/<pathId>） */
  pathId?: string;
  /** kind=pro_upgrade 时要求用户已持有的路径 sku key */
  requiresPathSku?: string;
};

/** 单项路径包：¥29 一次买断，只解锁这一条路径的离线包，不含 PRO 权益 */
export const PATH_FIRST_AI_APP: Sku = {
  key: "path_first_ai_app",
  name: "BuildHub 路径包 · 做出第一个 AI 应用",
  money: "29.00",
  days: 0,
  kind: "path",
  pathId: "first-ai-app",
};

/** 已购单项的用户升级 PRO 终身只补差：¥168 - ¥29 = ¥139，不抵扣月/年卡 */
export const PRO_UPGRADE_FROM_PATH: Sku = {
  key: "pro_upgrade_from_first_ai_app",
  name: "BuildHub PRO 终身（单项补差）",
  money: "139.00",
  days: "lifetime",
  kind: "pro_upgrade",
  requiresPathSku: PATH_FIRST_AI_APP.key,
};

export const PATH_SKUS: Sku[] = [PATH_FIRST_AI_APP, PRO_UPGRADE_FROM_PATH];

/** 在售 SKU：仅 PRO 三档与 ¥0.01 验证单。已下线 SKU 见 PATH_SKUS，历史订单用 getSkuRecord 解析。 */
export function getSku(key: string): Sku | undefined {
  const plan = getPlan(key);
  return plan ? { ...plan, kind: "pro" } : undefined;
}

/** 含已下线 SKU 的解析：只给订单结算/撤销/后台历史数据用，绝不能用于新下单 */
export function getSkuRecord(key: string): Sku | undefined {
  return getSku(key) ?? PATH_SKUS.find((s) => s.key === key);
}

/** 这个 sku 成交后要不要给 pro_until 加天数；路径包本身不加 */
export function skuGrantsProDays(sku: Sku): boolean {
  return sku.kind !== "path";
}

/** 终身 = 40 年（与数据库 datetime('+N days') 兼容的有限值） */
export function planDays(plan: Plan): number {
  return plan.days === "lifetime" ? 40 * 365 : plan.days;
}

const DEFAULT_OWNER = "136267719@qq.com";

/** 白名单第一个邮箱；本地一键登录也用这个 */
export function ownerEmail(): string {
  return (process.env.OWNER_EMAIL || DEFAULT_OWNER)
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .find(Boolean) || DEFAULT_OWNER;
}

/** 白名单账号：逗号分隔，写在这里的邮箱才能下验证单 */
export function isOwner(email: string | null | undefined): boolean {
  if (!email) return false;
  const list = (process.env.OWNER_EMAIL || DEFAULT_OWNER)
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return list.includes(email.trim().toLowerCase());
}
