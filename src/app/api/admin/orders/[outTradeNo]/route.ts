import { getDb } from "@/lib/db";
import { adminFail, adminOk, requireAdminToken } from "@/lib/admin-auth";
import { PATH_SKUS } from "@/lib/plans";
import { firstDownloadedAt } from "@/lib/entitlements";

type Ctx = { params: Promise<{ outTradeNo: string }> };

const ACCOUNT_EXPR = `coalesce(
  u.email,
  nullif(u.wx_nickname, ''),
  nullif(u.gh_login, ''),
  case when u.wx_openid is not null then '微信 ' || substr(u.wx_openid, 1, 8) end,
  case when u.gh_id is not null then 'GitHub ' || u.gh_id end
)`;

/** GET /api/admin/orders/:outTradeNo */
export async function GET(req: Request, ctx: Ctx) {
  const denied = requireAdminToken(req);
  if (denied) return denied;

  const outTradeNo = (await ctx.params).outTradeNo?.trim();
  if (!outTradeNo) return adminFail(400, "invalid_order");

  const row = getDb()
    .prepare(
      `select o.out_trade_no, o.user_id, ${ACCOUNT_EXPR} as account,
              o.plan, o.name, o.money, o.status, o.channel, o.trade_no,
              o.paid_at, o.created_at, o.ref_out_trade_no,
              o.is_test, o.test_marked_at, o.test_marked_by, o.test_note
       from orders o join users u on u.id = o.user_id
       where o.out_trade_no = ?`,
    )
    .get(outTradeNo) as
    | {
        out_trade_no: string;
        user_id: number;
        plan: string;
        [k: string]: unknown;
      }
    | undefined;

  if (!row) return adminFail(404, "order_not_found");
  const pathId = PATH_SKUS.find((s) => s.kind === "path" && s.key === row.plan)
    ?.pathId;
  return adminOk({
    order: {
      ...row,
      first_downloaded_at: pathId
        ? firstDownloadedAt(row.user_id, pathId)
        : null,
    },
  });
}
