import { getDb } from "@/lib/db";
import { adminOk, requireAdminToken } from "@/lib/admin-auth";

/** GET /api/admin/stats/overview —— 经营概览 KPI */
export async function GET(req: Request) {
  const denied = requireAdminToken(req);
  if (denied) return denied;

  const db = getDb();

  const usersTotal = (
    db.prepare(`select count(*) as n from users`).get() as { n: number }
  ).n;

  const proActive = (
    db
      .prepare(
        `select count(*) as n from users
         where pro_until is not null and datetime(pro_until) > datetime('now')`,
      )
      .get() as { n: number }
  ).n;

  const newUsersToday = (
    db
      .prepare(
        `select count(*) as n from users
         where date(created_at) = date('now')`,
      )
      .get() as { n: number }
  ).n;

  const newUsers7d = (
    db
      .prepare(
        `select count(*) as n from users
         where datetime(created_at) >= datetime('now', '-7 days')`,
      )
      .get() as { n: number }
  ).n;

  /* 测试单口径与 admin-series 一致：is_test 标记，或历史验证单特征
     （plan=test / money<=0.01 / verify- 前缀）——老库没标 is_test 的单也不能漏进营收 */
  const TEST_ORDER = `(is_test = 1 or plan = 'test' or cast(money as real) <= 0.01 or out_trade_no like 'verify-%')`;

  /* is_test=1 的联调测试单（真实金额、非经营收入）不进营收 KPI，单列 test* 供审计 */
  const paidTest = (window: string) =>
    db
      .prepare(
        `select count(*) as n, coalesce(sum(cast(money as real)), 0) as amount
         from orders
         where status = 'paid' and ${TEST_ORDER} and ${window}`,
      )
      .get() as { n: number; amount: number };

  const paidToday = db
    .prepare(
      `select count(*) as n, coalesce(sum(cast(money as real)), 0) as amount
       from orders
       where status = 'paid' and not ${TEST_ORDER} and date(paid_at) = date('now')`,
    )
    .get() as { n: number; amount: number };

  const paid7d = db
    .prepare(
      `select count(*) as n, coalesce(sum(cast(money as real)), 0) as amount
       from orders
       where status = 'paid' and not ${TEST_ORDER} and datetime(paid_at) >= datetime('now', '-7 days')`,
    )
    .get() as { n: number; amount: number };

  const paidMtd = db
    .prepare(
      `select count(*) as n, coalesce(sum(cast(money as real)), 0) as amount
       from orders
       where status = 'paid' and not ${TEST_ORDER} and date(paid_at) >= date('now', 'start of month')`,
    )
    .get() as { n: number; amount: number };

  const paidTestToday = paidTest(`date(paid_at) = date('now')`);
  const paidTest7d = paidTest(`datetime(paid_at) >= datetime('now', '-7 days')`);
  const paidTestMtd = paidTest(`date(paid_at) >= date('now', 'start of month')`);

  const manualPending = (
    db
      .prepare(
        `select count(*) as n from orders
         where channel = 'manual' and status = 'pending'`,
      )
      .get() as { n: number }
  ).n;

  const copyTop7d = db
    .prepare(
      `select u.id as user_id,
              coalesce(
                u.email,
                nullif(u.wx_nickname, ''),
                nullif(u.gh_login, ''),
                '#' || u.id
              ) as account,
              count(*) as copies
       from prompt_copies c
       join users u on u.id = c.user_id
       where datetime(c.created_at) >= datetime('now', '-7 days')
       group by c.user_id
       order by copies desc
       limit 10`,
    )
    .all() as Array<{ user_id: number; account: string; copies: number }>;

  return adminOk({
    usersTotal,
    proActive,
    newUsersToday,
    newUsers7d,
    paidOrdersToday: paidToday.n,
    paidAmountToday: Number(paidToday.amount.toFixed(2)),
    paidOrders7d: paid7d.n,
    paidAmount7d: Number(paid7d.amount.toFixed(2)),
    paidOrdersMtd: paidMtd.n,
    paidAmountMtd: Number(paidMtd.amount.toFixed(2)),
    paidTestOrdersToday: paidTestToday.n,
    paidTestAmountToday: Number(paidTestToday.amount.toFixed(2)),
    paidTestOrders7d: paidTest7d.n,
    paidTestAmount7d: Number(paidTest7d.amount.toFixed(2)),
    paidTestOrdersMtd: paidTestMtd.n,
    paidTestAmountMtd: Number(paidTestMtd.amount.toFixed(2)),
    manualPending,
    copyTop7d,
  });
}
