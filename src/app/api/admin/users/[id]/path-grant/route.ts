import { getDb } from "@/lib/db";
import { adminFail, adminOk, requireAdminToken } from "@/lib/admin-auth";
import { grantPathSku, ownedPathIds } from "@/lib/entitlements";

type Ctx = { params: Promise<{ id: string }> };

function parseUserId(raw: string): number | null {
  const id = Number(raw);
  if (!Number.isInteger(id) || id <= 0) return null;
  return id;
}

/**
 * POST /api/admin/users/:id/path-grant  body: { "sku": "path_first_ai_app" }
 *
 * 内测赠送：给指定用户直接发放路径包权益——落一笔 paid 的赠送订单，
 * 不走支付、不发 order_create/pay_success 埋点，is_test=1 统计剔除。
 * 收回走 POST /api/admin/orders/:outTradeNo/revoke。
 */
export async function POST(req: Request, ctx: Ctx) {
  const denied = requireAdminToken(req);
  if (denied) return denied;

  const id = parseUserId((await ctx.params).id);
  if (!id) return adminFail(400, "invalid_user_id");

  const body = await req.json().catch(() => null);
  const sku = typeof body?.sku === "string" ? body.sku.trim() : "";
  if (!sku) return adminFail(400, "invalid_sku");

  const db = getDb();
  const exists = db.prepare(`select id from users where id = ?`).get(id) as
    | { id: number }
    | undefined;
  if (!exists) return adminFail(404, "user_not_found");

  const r = grantPathSku(id, sku);
  if (!r.ok) {
    const status =
      r.reason === "already_owned"
        ? 409
        : r.reason === "unknown_sku" || r.reason === "not_path_sku"
          ? 400
          : 400;
    return adminFail(status, r.reason);
  }

  return adminOk({
    user_id: id,
    out_trade_no: r.outTradeNo,
    owned_paths: ownedPathIds(id),
  });
}
