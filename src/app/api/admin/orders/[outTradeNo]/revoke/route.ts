import { adminFail, adminOk, requireAdminToken } from "@/lib/admin-auth";
import { revokePaidOrder } from "@/lib/settle";
import { PATH_SKUS } from "@/lib/plans";
import { firstDownloadedAt } from "@/lib/entitlements";
import { trackServer } from "@/lib/track-server";
import { getDb } from "@/lib/db";

type Ctx = { params: Promise<{ outTradeNo: string }> };

/**
 * POST /api/admin/orders/:outTradeNo/revoke
 * 标记 revoked + 按套餐天数扣回 pro_until；不发起微信原路退款。
 */
export async function POST(req: Request, ctx: Ctx) {
  const denied = requireAdminToken(req);
  if (denied) return denied;

  const outTradeNo = (await ctx.params).outTradeNo?.trim();
  if (!outTradeNo) return adminFail(400, "invalid_order");

  const r = revokePaidOrder(outTradeNo);
  if (!r.ok) {
    const status =
      r.reason === "order_not_found"
        ? 404
        : r.reason === "not_paid"
          ? 409
          : 400;
    return adminFail(status, r.reason);
  }

  /* order_refunded：退款真正完成（权益回滚）时发，带 sku 与是否已下载过 */
  const order = getDb()
    .prepare(`select user_id, plan, is_test from orders where out_trade_no = ?`)
    .get(outTradeNo) as
    | { user_id: number; plan: string; is_test: number }
    | undefined;
  if (order) {
    const pathId = PATH_SKUS.find((s) => s.kind === "path" && s.key === order.plan)
      ?.pathId;
    trackServer("order_refunded", {
      sku: order.plan,
      is_test: order.is_test === 1,
      downloaded_before_refund: pathId
        ? !!firstDownloadedAt(order.user_id, pathId)
        : false,
    });
  }

  return adminOk({
    ok: true,
    out_trade_no: outTradeNo,
    days: r.days,
    user_id: r.userId,
    plan: r.plan,
  });
}
