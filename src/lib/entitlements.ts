import { getDb } from "./db";
import { isPro, type AuthUser } from "./session";
import { PATH_SKUS, isOwner, type Sku } from "./plans";

/**
 * item 113（2026-12-15）起全站下载类功能下线：路径包/离线包导出与
 * 对应付费 SKU 全部取消。本文件只保留两类仍需要的能力：
 * - ownsPathSku / paidPathOrderNo：历史订单结算与撤销的 SKU 解析
 * - firstDownloadedAt：后台订单详情里展示历史路径单的首次下载时间
 * - canTestPurchase / checkSkuPurchasable：下单资格（仅剩 PRO 与验证单）
 */

export function ownsPathSku(userId: number, skuKey: string): boolean {
  return paidPathOrderNo(userId, skuKey) !== null;
}

/** 已付且未退款的指定 sku 订单号；历史补差单用它回指原单 */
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

/** 历史路径单首次成功下载时间：后台订单详情的核验依据 */
export function firstDownloadedAt(
  userId: number,
  pathId: string
): string | null {
  const row = getDb()
    .prepare(`select first_downloaded_at from path_downloads where user_id = ? and path_id = ?`)
    .get(userId, pathId) as { first_downloaded_at: string } | undefined;
  return row?.first_downloaded_at ?? null;
}

/** 历史路径 sku 的 pathId 解析：后台订单列表/详情用 */
export function pathIdOfSku(skuKey: string): string | undefined {
  return PATH_SKUS.find((s) => s.kind === "path" && s.key === skuKey)?.pathId;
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

export type SkuReject = "already_pro" | "already_owned";

/**
 * 下单前的资格校验：金额永远以服务端 SKU 为准。getSku 只返回 PRO 与
 * 验证单（kind=pro），历史 path/pro_upgrade SKU 已不在售，走不到这里。
 */
export function checkSkuPurchasable(
  user: AuthUser,
  sku: Sku
): { ok: true } | { ok: false; reason: SkuReject } {
  if (sku.kind === "pro") return { ok: true };
  if (isPro(user)) return { ok: false, reason: "already_pro" };
  if (ownsPathSku(user.id, sku.key)) return { ok: false, reason: "already_owned" };
  return { ok: true };
}
