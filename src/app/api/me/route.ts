import { NextResponse } from "next/server";
import { currentUser, isPro } from "@/lib/session";
import { PLANS, TEST_PLAN, isOwner } from "@/lib/plans";
import { canTestPurchase, canUpgradeProDiff, ownedPathIds, pathOffers } from "@/lib/entitlements";
import { ghLoginConfigured } from "@/lib/ghlogin";
import { wxLoginConfigured } from "@/lib/wxlogin";
import { getDb } from "@/lib/db";

export async function GET() {
  const user = await currentUser();
  const owner = !!user && isOwner(user.email);
  return NextResponse.json({
    user: user
      ? {
          email: user.email,
          nickname: user.nickname,
          avatar: user.avatar,
          proUntil: user.proUntil,
        }
      : null,
    // 登录弹窗只在服务端配好对应渠道时才亮按钮，不留点不动的入口
    wx: wxLoginConfigured(),
    github: ghLoginConfigured(),
    pro: isPro(user),
    plans: PLANS.map(({ key, name, money, days }) => ({ key, name, money, days })),
    // 单项路径包权益：ownedPaths 只列真买过的，PRO 覆盖情况看 proCovered
    ownedPaths: user ? ownedPathIds(user.id) : [],
    canUpgradeProDiff: canUpgradeProDiff(user),
    pathOffers: pathOffers(user),
    // ¥0.01 联调测试单入口：仅白名单/手动授权账号可见
    testPurchase: canTestPurchase(user),
    // 验证单不进 plans，白名单另走一个字段，付费弹窗永远不会渲染它
    payTest:
      user && owner
        ? {
            key: TEST_PLAN.key,
            name: TEST_PLAN.name,
            money: TEST_PLAN.money,
            days: TEST_PLAN.days,
            // 有一笔已支付没撤销的验证单 → 弹窗里给「撤销」按钮，方便反复验
            revable: !!getDb()
              .prepare(`select 1 from orders where user_id = ? and plan = ? and status = 'paid' limit 1`)
              .get(user.id, TEST_PLAN.key),
          }
        : null,
  });
}
