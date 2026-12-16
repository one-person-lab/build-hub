import { getDb } from "./db";
import { TEST_PLAN, getSkuRecord, planDays, type Sku } from "./plans";
import { yuanToFen } from "./wxpay";
import { ownsPathSku } from "./entitlements";

export function newOutTradeNo(): string {
  return (
    String(Date.now()) + String(Math.floor(Math.random() * 1e6)).padStart(6, "0")
  );
}

export function createOrder(input: {
  outTradeNo: string;
  userId: number;
  plan: string;
  name: string;
  money: string;
  channel?: "wx" | "manual";
  codeUrl?: string;
  refOutTradeNo?: string;
  /** ¥0.01 联调测试单：金额非实付，统计一律剔除 */
  isTest?: boolean;
}): void {
  getDb()
    .prepare(
      `insert into orders (out_trade_no, user_id, plan, name, money, channel, code_url, ref_out_trade_no, is_test)
       values (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      input.outTradeNo,
      input.userId,
      input.plan,
      input.name,
      input.money,
      input.channel ?? "wx",
      input.codeUrl ?? null,
      input.refOutTradeNo ?? null,
      input.isTest ? 1 : 0
    );
}

/**
 * 同一用户同一 SKU 还没关掉的待支付单：渠道不限，防止双渠道各下一单被重复支付。
 * 测试单（is_test=1）与正式单互不占位：联调的 ¥0.01 单不该卡住真钱购买，反之亦然。
 */
export function findOpenOrder(
  userId: number,
  plan: string,
  isTest = false
): { outTradeNo: string; channel: string; codeUrl: string | null } | null {
  const row = getDb()
    .prepare(
      `select out_trade_no, channel, code_url from orders
       where user_id = ? and plan = ? and status = 'pending' and is_test = ?
       order by created_at desc limit 1`
    )
    .get(userId, plan, isTest ? 1 : 0) as
    | { out_trade_no: string; channel: string; code_url: string | null }
    | undefined;
  return row
    ? { outTradeNo: row.out_trade_no, channel: row.channel, codeUrl: row.code_url }
    : null;
}

export type ManualOrder = {
  outTradeNo: string;
  /** 邮箱账号显示邮箱，微信扫码进来的没有邮箱，退到昵称或 openid 前缀 */
  account: string | null;
  plan: string;
  name: string;
  money: string;
  createdAt: string;
};

export function listOpenManualOrders(): ManualOrder[] {
  return getDb()
    .prepare(
      `select o.out_trade_no,
              coalesce(
                u.email,
                nullif(u.wx_nickname, ''),
                nullif(u.gh_login, ''),
                case when u.wx_openid is not null then '微信 ' || substr(u.wx_openid, 1, 8) end,
                case when u.gh_id is not null then 'GitHub ' || u.gh_id end
              ) as account,
              o.plan, o.name, o.money, o.created_at
       from orders o join users u on u.id = o.user_id
       where o.channel = 'manual' and o.status = 'pending'
       order by o.created_at asc`
    )
    .all()
    .map((r) => {
      const row = r as Record<string, string>;
      return {
        outTradeNo: row.out_trade_no,
        account: row.account ?? null,
        plan: row.plan,
        name: row.name,
        money: row.money,
        createdAt: row.created_at,
      };
    });
}

export function manualOrderState(
  outTradeNo: string,
  userId: number
): { status: string } | null {
  const row = getDb()
    .prepare(
      `select status from orders where out_trade_no = ? and user_id = ? and channel = 'manual'`
    )
    .get(outTradeNo, userId) as { status: string } | undefined;
  return row ?? null;
}

/**
 * 人工收款后由站长手动核销：金额按下单时写死的 SKU 价记，
 * 到账与否是人在微信里看过的，所以这里只保证「同一笔单只核销一次、只发一次权益」。
 */
export function settleManualOrder(outTradeNo: string): SettleResult {
  const db = getDb();
  const order = db
    .prepare(
      `select out_trade_no, user_id, plan, money from orders
       where out_trade_no = ? and channel = 'manual'`
    )
    .get(outTradeNo) as
    | { out_trade_no: string; user_id: number; plan: string; money: string }
    | undefined;
  if (!order) return { ok: false, reason: "order_not_found" };
  const sku = getSkuRecord(order.plan);
  if (!sku) return { ok: false, reason: "unknown_plan" };

  return markPaidAndGrant({
    db,
    outTradeNo: order.out_trade_no,
    userId: order.user_id,
    sku,
    tradeNo: "manual",
  });
}

/**
 * 到账后的权益发放：pending→paid 单次翻转保证幂等。
 * path 类 SKU 不加 pro 天数——权益就是这笔 paid 订单本身；
 * pro_upgrade 结算时再核一次原单还在有效期内，退款过就不发。
 */
function grantSku(
  db: ReturnType<typeof getDb>,
  userId: number,
  sku: Sku
): { granted: boolean; skipped?: string } {
  if (sku.kind === "path") return { granted: true };
  if (
    sku.kind === "pro_upgrade" &&
    sku.requiresPathSku &&
    !ownsPathSku(userId, sku.requiresPathSku)
  ) {
    return { granted: false, skipped: "upgrade_source_refunded" };
  }
  if (sku.days === 0) return { granted: true };
  db.prepare(
    `update users set pro_until = datetime(
       max(
         coalesce(pro_until, datetime('now')),
         datetime('now')
       ),
       '+' || ? || ' days'
     ) where id = ?`
  ).run(planDays(sku), userId);
  return { granted: true };
}

function markPaidAndGrant(input: {
  db: ReturnType<typeof getDb>;
  outTradeNo: string;
  userId: number;
  sku: Sku;
  tradeNo: string;
}): SettleResult {
  let skipped: string | undefined;
  input.db.transaction(() => {
    const upd = input.db
      .prepare(
        `update orders set status = 'paid', trade_no = ?, paid_at = datetime('now')
         where out_trade_no = ? and status = 'pending'`
      )
      .run(input.tradeNo, input.outTradeNo);
    if (upd.changes === 0) return;
    const g = grantSku(input.db, input.userId, input.sku);
    if (!g.granted) skipped = g.skipped;
  }).immediate();
  return skipped ? { ok: true, skipped } : { ok: true };
}

/** 微信下单失败时关掉本地 pending 单；只动 pending，已支付的绝不碰 */
export function cancelPendingOrder(outTradeNo: string): void {
  getDb()
    .prepare(`update orders set status = 'cancelled' where out_trade_no = ? and status = 'pending'`)
    .run(outTradeNo);
}

export function setOrderCodeUrl(outTradeNo: string, codeUrl: string): void {
  getDb()
    .prepare(`update orders set code_url = ? where out_trade_no = ?`)
    .run(codeUrl, outTradeNo);
}

/** 用户不想要了 / 站长判定这笔是误操作：关掉待核销的单，不动已核销的 */
export function closeManualOrder(outTradeNo: string, userId: number): boolean {
  const upd = getDb()
    .prepare(
      `update orders set status = 'cancelled'
       where out_trade_no = ? and user_id = ? and channel = 'manual' and status = 'pending'`
    )
    .run(outTradeNo, userId);
  return upd.changes > 0;
}

export type SettleResult =
  | { ok: true; skipped?: string }
  | { ok: false; reason: "order_not_found" | "amount_mismatch" | "unknown_plan" };

/** 两个支付渠道共用的到账写入：金额校验 + pending→paid 单次翻转，重复通知不会重复续期 */
export function settleOrder(input: {
  outTradeNo: string;
  tradeNo: string;
  paidFen: number;
}): SettleResult {
  const db = getDb();
  const order = db
    .prepare(
      `select out_trade_no, user_id, plan, money from orders where out_trade_no = ?`
    )
    .get(input.outTradeNo) as
    | { out_trade_no: string; user_id: number; plan: string; money: string }
    | undefined;
  if (!order) return { ok: false, reason: "order_not_found" };
  if (yuanToFen(order.money) !== input.paidFen) return { ok: false, reason: "amount_mismatch" };
  const sku = getSkuRecord(order.plan);
  if (!sku) return { ok: false, reason: "unknown_plan" };

  return markPaidAndGrant({
    db,
    outTradeNo: order.out_trade_no,
    userId: order.user_id,
    sku,
    tradeNo: input.tradeNo,
  });
}

export function isPaid(outTradeNo: string): boolean {
  const row = getDb()
    .prepare(`select 1 from orders where out_trade_no = ? and status = 'paid'`)
    .get(outTradeNo);
  return !!row;
}

/**
 * 撤销最近一笔已支付的验证单：订单转 revoked，并把它给的天数从 pro_until 上原样扣回。
 * 只碰 test 单，真钱买的套餐不动；扣完已过期就置 NULL，账号回到免费用户。
 */
export function revokeTestOrder(userId: number): { ok: boolean; days: number } {
  const db = getDb();
  const order = db
    .prepare(
      `select out_trade_no from orders
       where user_id = ? and plan = ? and status = 'paid'
       order by paid_at desc limit 1`
    )
    .get(userId, TEST_PLAN.key) as { out_trade_no: string } | undefined;
  if (!order) return { ok: false, days: 0 };

  const r = revokePaidOrder(order.out_trade_no);
  if (!r.ok) return { ok: false, days: 0 };
  return { ok: true, days: r.days };
}

export type RevokePaidResult =
  | { ok: true; days: number; userId: number; plan: string }
  | {
      ok: false;
      reason: "order_not_found" | "not_paid" | "unknown_plan";
    };

/**
 * 标记已支付订单为 revoked，并按套餐天数从 pro_until 扣回。
 * 不走微信原路退款；只做权益回滚，供 Ops 客服使用。
 */
export function revokePaidOrder(outTradeNo: string): RevokePaidResult {
  const db = getDb();
  const order = db
    .prepare(
      `select out_trade_no, user_id, plan, status from orders where out_trade_no = ?`,
    )
    .get(outTradeNo) as
    | { out_trade_no: string; user_id: number; plan: string; status: string }
    | undefined;
  if (!order) return { ok: false, reason: "order_not_found" };
  if (order.status !== "paid") return { ok: false, reason: "not_paid" };
  const sku = getSkuRecord(order.plan);
  if (!sku) return { ok: false, reason: "unknown_plan" };

  /* 路径包不加过 pro 天数，撤销时也不用扣；权益随 status 离开 paid 自动失效 */
  const days = sku.kind === "path" ? 0 : planDays(sku);
  const back = `-${days} days`;
  db.transaction(() => {
    const upd = db
      .prepare(
        `update orders set status = 'revoked' where out_trade_no = ? and status = 'paid'`,
      )
      .run(order.out_trade_no);
    if (upd.changes === 0) return;
    if (days > 0)
      db.prepare(
        `update users set pro_until = case
           when pro_until is null then null
           when datetime(pro_until, ?) <= datetime('now') then null
           else datetime(pro_until, ?)
         end where id = ?`,
      ).run(back, back, order.user_id);
  }).immediate();

  return { ok: true, days, userId: order.user_id, plan: order.plan };
}
