import { NextResponse } from "next/server";
import { currentUser } from "@/lib/session";
import { TEST_PLAN, getSku } from "@/lib/plans";
import { canTestPurchase, checkSkuPurchasable, paidPathOrderNo } from "@/lib/entitlements";
import {
  closeManualOrder,
  createOrder,
  findOpenOrder,
  manualOrderState,
  newOutTradeNo,
} from "@/lib/settle";

/**
 * 手机端的人工开通单：微信 Native 码在自己手机上扫不了，所以这里只落一张待核销的订单，
 * 金额按 SKU 价写死，用户在微信里转账，站长在账号页核销。
 */
export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const sku = getSku(String(body?.plan || ""));
  if (!sku || sku.key === TEST_PLAN.key)
    return NextResponse.json({ error: "invalid_plan" }, { status: 400 });
  const allowed = checkSkuPurchasable(user, sku);
  if (!allowed.ok) {
    return NextResponse.json({ error: allowed.reason }, { status: 409 });
  }

  // ¥0.01 联调测试单：与微信渠道同一套资格，金额锁 0.01、is_test=1
  const isTest = body?.test === true;
  if (isTest && !canTestPurchase(user)) {
    return NextResponse.json({ error: "invalid_plan" }, { status: 400 });
  }
  const money = isTest ? "0.01" : sku.money;
  const name = isTest ? `${sku.name}·0.01联调` : sku.name;

  // 同 SKU 待支付单复用：manual 直接回原单；wx 渠道的单让用户回电脑付，别双渠道双扣
  const open = findOpenOrder(user.id, sku.key, isTest);
  if (open?.channel === "manual") {
    return NextResponse.json({
      outTradeNo: open.outTradeNo,
      money,
      name,
      plan: sku.key,
      test: isTest,
      reused: true,
    });
  }
  if (open) {
    return NextResponse.json(
      { error: "pending_order_exists", outTradeNo: open.outTradeNo, channel: open.channel },
      { status: 409 }
    );
  }

  const outTradeNo = newOutTradeNo();
  createOrder({
    outTradeNo,
    userId: user.id,
    plan: sku.key,
    name,
    money,
    channel: "manual",
    isTest,
    refOutTradeNo:
      sku.kind === "pro_upgrade" && sku.requiresPathSku
        ? (paidPathOrderNo(user.id, sku.requiresPathSku) ?? undefined)
        : undefined,
  });
  return NextResponse.json({
    outTradeNo,
    money,
    name,
    plan: sku.key,
    test: isTest,
    reused: false,
  });
}

/** 弹窗每几秒问一次：站长核销完，这边自己变成已开通，不用用户回来刷新 */
export async function GET(req: Request) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const outTradeNo = new URL(req.url).searchParams.get("out_trade_no") ?? "";
  const order = manualOrderState(outTradeNo, user.id);
  if (!order) return NextResponse.json({ error: "not_found" }, { status: 404 });
  return NextResponse.json({ status: order.status });
}

/** 反悔了就把待核销的单关掉，免得它一直挂在站长的待办里 */
export async function DELETE(req: Request) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const outTradeNo = new URL(req.url).searchParams.get("out_trade_no") ?? "";
  const ok = closeManualOrder(outTradeNo, user.id);
  return NextResponse.json({ ok });
}
