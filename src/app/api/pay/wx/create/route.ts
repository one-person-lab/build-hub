import { NextResponse } from "next/server";
import QRCode from "qrcode";
import { currentUser } from "@/lib/session";
import { TEST_PLAN, getSku, isOwner } from "@/lib/plans";
import { canTestPurchase, checkSkuPurchasable, paidPathOrderNo } from "@/lib/entitlements";
import {
  cancelPendingOrder,
  createOrder,
  findOpenOrder,
  newOutTradeNo,
  setOrderCodeUrl,
} from "@/lib/settle";
import { nativeOrder, wxConfigured, yuanToFen } from "@/lib/wxpay";

export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const body = await req.json().catch(() => null);
  const sku = getSku(String(body?.plan || ""));
  // 藏在前端不算门禁：非白名单要验证单，跟一个普通坏套餐一样回 400，不透露这道门存在
  if (!sku || (sku.key === TEST_PLAN.key && !isOwner(user.email))) {
    return NextResponse.json({ error: "invalid_plan" }, { status: 400 });
  }
  // 单项/补差的资格校验在微信配置之前：本地没配商户也能验证拦截逻辑
  const allowed = checkSkuPurchasable(user, sku);
  if (!allowed.ok) {
    return NextResponse.json({ error: allowed.reason }, { status: 409 });
  }

  // ¥0.01 联调测试单：走真实 SKU 全流程，金额锁 0.01、is_test=1 统计剔除；
  // 资格 = OWNER_EMAIL 白名单或后台手动授权的 test_buyer，藏在前端不算门禁
  const isTest = body?.test === true;
  if (isTest && !canTestPurchase(user)) {
    return NextResponse.json({ error: "invalid_plan" }, { status: 400 });
  }
  const money = isTest ? "0.01" : sku.money;
  const name = isTest ? `${sku.name}·0.01联调` : sku.name;

  // 同 SKU 已有待支付单：直接把原单的付款码再发一次，不另开新单防双扣
  const open = findOpenOrder(user.id, sku.key, isTest);
  if (open && open.channel === "wx" && open.codeUrl) {
    const qr = await QRCode.toDataURL(open.codeUrl, { margin: 1, width: 320 });
    return NextResponse.json({
      outTradeNo: open.outTradeNo,
      codeUrl: open.codeUrl,
      qr,
      money,
      name,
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

  if (!wxConfigured()) {
    return NextResponse.json({ error: "wxpay_not_configured" }, { status: 503 });
  }

  const outTradeNo = newOutTradeNo();
  createOrder({
    outTradeNo,
    userId: user.id,
    plan: sku.key,
    name,
    money,
    isTest,
    // 补差单回指它抵扣的那笔单项订单，后台核单时两边能对上
    refOutTradeNo:
      sku.kind === "pro_upgrade" && sku.requiresPathSku
        ? (paidPathOrderNo(user.id, sku.requiresPathSku) ?? undefined)
        : undefined,
  });
  let codeUrl: string;
  try {
    codeUrl = await nativeOrder({
      outTradeNo,
      description: name,
      totalFen: yuanToFen(money),
    });
  } catch (err) {
    // 下单失败把本地这笔 pending 关掉，免得它把后续重试卡成 pending_order_exists
    cancelPendingOrder(outTradeNo);
    console.error("wx native order failed:", err);
    return NextResponse.json({ error: "order_failed" }, { status: 502 });
  }
  // code_url 落库：重复点购买时才能原样重发同一张付款码
  setOrderCodeUrl(outTradeNo, codeUrl);
  const qr = await QRCode.toDataURL(codeUrl, { margin: 1, width: 320 });
  return NextResponse.json({ outTradeNo, codeUrl, qr, money, name, test: isTest });
}
