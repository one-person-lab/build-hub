import { getDb, nowIso } from "./db";
import { isPro, type AuthUser } from "./session";
import { PATH_SKUS, isOwner, type Sku } from "./plans";

/**
 * 单项路径包权益：paid 且未 revoked 的 path 类订单即权益来源。
 * PRO 用户自动拥有全部路径包下载权限（见 hasPathEntitlement），不需要重复购买。
 */

export function paidPathSkus(userId: number): Sku[] {
  const rows = getDb()
    .prepare(
      `select plan from orders where user_id = ? and status = 'paid'`
    )
    .all(userId) as { plan: string }[];
  const paid = new Set(rows.map((r) => r.plan));
  return PATH_SKUS.filter((s) => s.kind === "path" && paid.has(s.key));
}

export function ownedPathIds(userId: number): string[] {
  return paidPathSkus(userId)
    .map((s) => s.pathId)
    .filter((id): id is string => Boolean(id));
}

export function ownsPathSku(userId: number, skuKey: string): boolean {
  return paidPathOrderNo(userId, skuKey) !== null;
}

/** 已付且未退款的指定 sku 订单号；升级补差单用它回指原单 */
export function paidPathOrderNo(userId: number, skuKey: string): string | null {
  const row = getDb()
    .prepare(
      `select out_trade_no from orders
       where user_id = ? and plan = ? and status = 'paid'
       order by paid_at desc limit 1`
    )
    .get(userId, skuKey) as { out_trade_no: string } | undefined;
  return row?.out_trade_no ?? null;
}

/** 导出鉴权用：PRO 全包含，已购未退款单项也算 */
export function hasPathEntitlement(
  user: AuthUser | null,
  pathId: string
): boolean {
  if (!user) return false;
  if (isPro(user)) return true;
  return ownedPathIds(user.id).includes(pathId);
}

export type PathOffer = {
  sku: string;
  pathId: string;
  name: string;
  money: string;
  /** 已购该路径（未退款） */
  owned: boolean;
  /** PRO 用户自动拥有，无需购买 */
  proCovered: boolean;
};

/** /api/me 用：每条可售路径当前对该用户的售卖状态 */
export function pathOffers(user: AuthUser | null): PathOffer[] {
  const pro = isPro(user);
  const owned = user ? new Set(ownedPathIds(user.id)) : new Set<string>();
  return PATH_SKUS.filter((s) => s.kind === "path" && s.pathId).map((s) => ({
    sku: s.key,
    pathId: s.pathId!,
    name: s.name,
    money: s.money,
    owned: owned.has(s.pathId!),
    proCovered: pro,
  }));
}

/** 已购单项且未退款、且当前不是 PRO → 可以补差升级终身 */
export function canUpgradeProDiff(user: AuthUser | null): boolean {
  if (!user || isPro(user)) return false;
  return ownsPathSku(user.id, "path_first_ai_app");
}

/** 记录一次成功导出；返回是否首次下载（供 path_pack_downloaded 埋点） */
export function recordPathDownload(userId: number, pathId: string): boolean {
  const db = getDb();
  const r = db
    .prepare(
      `insert into path_downloads (user_id, path_id, first_downloaded_at)
       values (?, ?, ?)
       on conflict (user_id, path_id) do nothing`
    )
    .run(userId, pathId, nowIso());
  return r.changes > 0;
}

export function firstDownloadedAt(
  userId: number,
  pathId: string
): string | null {
  const row = getDb()
    .prepare(`select first_downloaded_at from path_downloads where user_id = ? and path_id = ?`)
    .get(userId, pathId) as { first_downloaded_at: string } | undefined;
  return row?.first_downloaded_at ?? null;
}

/**
 * 内测赠送：给指定用户直接落一笔 paid 的 path 订单。
 * 不走支付链路、不发 order_create/pay_success 埋点；is_test=1 统计剔除，
 * 之后可用 /api/admin/orders/:outTradeNo/revoke 原路收回权益。
 */
export function grantPathSku(
  userId: number,
  skuKey: string
):
  | { ok: true; outTradeNo: string }
  | { ok: false; reason: "unknown_sku" | "not_path_sku" | "already_owned" } {
  const sku = PATH_SKUS.find((s) => s.key === skuKey);
  if (!sku) return { ok: false, reason: "unknown_sku" };
  if (sku.kind !== "path") return { ok: false, reason: "not_path_sku" };
  if (ownsPathSku(userId, sku.key)) return { ok: false, reason: "already_owned" };

  const outTradeNo = `grant-${Date.now()}${Math.floor(Math.random() * 1e6)}`;
  getDb()
    .prepare(
      `insert into orders (out_trade_no, user_id, plan, name, money, status, trade_no, channel, paid_at, is_test)
       values (?, ?, ?, ?, '0.00', 'paid', 'grant', 'manual', ?, 1)`
    )
    .run(outTradeNo, userId, sku.key, `${sku.name}·内测赠送`, nowIso());
  return { ok: true, outTradeNo };
}

/**
 * ¥0.01 联调测试单资格：OWNER_EMAIL 白名单账号，或管理员在后台给
 * users.test_buyer 置 1 的账号。测试单按真实 SKU 走全流程，金额 0.01、is_test=1。
 */
export function canTestPurchase(user: AuthUser | null): boolean {
  if (!user) return false;
  if (isOwner(user.email)) return true;
  const row = getDb()
    .prepare(`select test_buyer from users where id = ?`)
    .get(user.id) as { test_buyer: number } | undefined;
  return !!row?.test_buyer;
}

export type SkuReject =
  | "already_pro"
  | "already_owned"
  | "path_not_owned";

/**
 * 下单前的资格校验：金额永远以服务端 SKU 为准，这里只管「这个人现在能不能买这个 SKU」。
 * PRO 套餐可重复购买续期，不在此拦截；单项与补差单只允许各买一次。
 */
export function checkSkuPurchasable(
  user: AuthUser,
  sku: Sku
): { ok: true } | { ok: false; reason: SkuReject } {
  if (sku.kind === "pro") return { ok: true };
  if (isPro(user)) return { ok: false, reason: "already_pro" };
  if (ownsPathSku(user.id, sku.key)) return { ok: false, reason: "already_owned" };
  if (
    sku.kind === "pro_upgrade" &&
    sku.requiresPathSku &&
    !ownsPathSku(user.id, sku.requiresPathSku)
  )
    return { ok: false, reason: "path_not_owned" };
  return { ok: true };
}
