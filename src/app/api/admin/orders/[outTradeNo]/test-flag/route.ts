import { getDb } from "@/lib/db";
import { adminFail, adminOk, requireAdminToken } from "@/lib/admin-auth";

type Ctx = { params: Promise<{ outTradeNo: string }> };

/**
 * POST /api/admin/orders/:outTradeNo/test-flag
 * body: { "test": true|false, "note"?: string }
 *
 * 给真实金额的联调测试单打 is_test 标记：订单照常结算/退款/下载，
 * 但经营统计（overview KPI、series 营收）剔除到 test* 桶，单独可审计。
 * test_marked_at / test_marked_by 记录是谁、什么时候标的。
 */
export async function POST(req: Request, ctx: Ctx) {
  const denied = requireAdminToken(req);
  if (denied) return denied;

  const outTradeNo = (await ctx.params).outTradeNo?.trim();
  if (!outTradeNo) return adminFail(400, "invalid_order");

  const body = (await req.json().catch(() => ({}))) as {
    test?: unknown;
    note?: unknown;
  };
  if (typeof body.test !== "boolean") return adminFail(400, "invalid_flag");

  const db = getDb();
  const order = db
    .prepare(`select out_trade_no, status, is_test from orders where out_trade_no = ?`)
    .get(outTradeNo) as
    | { out_trade_no: string; status: string; is_test: number }
    | undefined;
  if (!order) return adminFail(404, "order_not_found");

  const note = typeof body.note === "string" ? body.note.slice(0, 200) : null;
  const markedAt = new Date().toISOString().replace("T", " ").slice(0, 19);
  if (body.test) {
    db.prepare(
      `update orders set is_test = 1, test_marked_at = ?, test_marked_by = ?,
              test_note = ?
       where out_trade_no = ?`,
    ).run(markedAt, "admin-token", note, outTradeNo);
  } else {
    db.prepare(
      `update orders set is_test = 0, test_marked_at = null, test_marked_by = null,
              test_note = null
       where out_trade_no = ?`,
    ).run(outTradeNo);
  }

  return adminOk({
    ok: true,
    out_trade_no: outTradeNo,
    status: order.status,
    is_test: body.test ? 1 : 0,
    test_marked_at: body.test ? markedAt : null,
    test_note: body.test ? note : null,
  });
}
