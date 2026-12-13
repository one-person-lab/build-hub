"use client";

import { useEffect, useRef, useState } from "react";
import CopyButton from "./CopyButton";
import { requireLogin } from "@/lib/auth-modal";
import { track } from "@/lib/track";

export type PathOfferInfo = {
  sku: string;
  pathId: string;
  name: string;
  money: string;
  owned: boolean;
  proCovered: boolean;
};

type Me = {
  user: { email: string; proUntil: string | null } | null;
  pro: boolean;
  ownedPaths: string[];
  canUpgradeProDiff: boolean;
  pathOffers: PathOfferInfo[];
  testPurchase?: boolean;
};

type Step = "confirm" | "qr" | "manual";

const COPY = {
  zh: {
    cardTitle: "把这条路径带走，离线也能按步做",
    cardPrice: "¥29 一次买断，永久属于你",
    buyCta: "¥29 买下这条路径",
    ownedCta: "下载路径包",
    proCta: "PRO 已包含，直接下载",
    upgradeHint: "想解锁全站？补 ¥139 升级 PRO 终身。",
    refundHint: "未下载 7 天内可退，下载后不退。",
    fineprint: "一次买断，不自动续费；站内阅读仍免费。",
    payCta: "微信支付 ¥29",
    notIncluded: "不含：另一条路径、全库离线包、总 SKILL.md；站内复制额度不变。",
    packList: "包内目录清单",
    upgradeTitle: "升级 PRO 终身",
    upgradeSub: "已购「做出第一个 AI 应用」，补差 ¥139，合计 ¥168 一次买断全库。",
    upgradeCta: "微信支付 ¥139",
    upgradeDone: "已升级 PRO 终身",
    scan: "微信扫码支付",
    scanHint: "支付成功后自动开通，无需刷新页面",
    manualTitle: "在手机上开通",
    manualSub: "手机无法扫描本机屏幕上的付款码，该订单将由人工开通。请按以下三步操作，订单号为唯一凭证。",
    manualOrder: "订单号",
    manualCopy: "复制订单号",
    manualStep1: "添加微信，并发送订单号",
    manualStep1Body: "长按下方二维码添加好友，验证信息中填写订单号。",
    manualStep2: "按所选金额转账",
    manualStep3: "确认到账后开通权益",
    manualStep3Body: "通常数小时内完成，最晚不超过 24 小时；开通后本窗口会自动更新。",
    manualWait: "订单已创建，请将订单号发送至微信以完成开通。",
    manualCancel: "取消此订单",
    manualPc: "或在电脑上扫码支付",
    manualPcBody: "在电脑打开下方网址，登录后点击购买，用手机扫描屏幕上的付款码即可即时到账。",
    copySite: "复制网址",
    copied: "已复制",
    copyFail: "复制失败，请手动输入",
    later: "继续免费阅读",
    back: "返回",
    payAmount: "支付金额",
    linkRefunds: "退款与售后",
    errGeneric: "出错了，请重试",
    errAlreadyOwned: "你已购买过这个路径包",
    errAlreadyPro: "你已是 PRO，路径包直接可下",
    errPathNotOwned: "需要先购买该路径包才能补差升级",
    errPending: "已有一笔待支付订单，请先完成或取消它",
    downloading: "正在准备下载…",
    stepsUnit: "步",
    assetsUnit: "份材料",
  },
  en: {
    cardTitle: "Take this path offline and follow it step by step",
    cardPrice: "¥29 one-time, yours forever",
    buyCta: "Buy this path · ¥29",
    ownedCta: "Download the path pack",
    proCta: "Included in PRO — download now",
    upgradeHint: "Want everything? Add ¥139 for PRO lifetime.",
    refundHint: "Full refund within 7 days before first download; no refunds after.",
    fineprint: "One-time purchase, no auto-renew; reading on the site stays free.",
    payCta: "Pay ¥29 with WeChat",
    notIncluded: "Not included: the other path, the full-library pack, the global SKILL.md; in-site copy quota unchanged.",
    packList: "What's inside",
    upgradeTitle: "Upgrade to PRO lifetime",
    upgradeSub: "You own this path — pay the ¥139 difference for ¥168 total and get the whole library.",
    upgradeCta: "Pay ¥139 with WeChat",
    upgradeDone: "Upgraded to PRO lifetime",
    scan: "Scan with WeChat Pay",
    scanHint: "Activates automatically after payment — no refresh needed",
    manualTitle: "Activate on your phone",
    manualSub: "A phone can't scan a QR code on its own screen, so this order is activated manually. Follow three steps; the order number is your only proof.",
    manualOrder: "Order number",
    manualCopy: "Copy order number",
    manualStep1: "Add WeChat and send the order number",
    manualStep1Body: "Long-press the code below to add the contact; put the order number in the request message.",
    manualStep2: "Transfer the order amount",
    manualStep3: "We confirm payment and activate",
    manualStep3Body: "Usually within a few hours, always within 24. This window updates automatically.",
    manualWait: "Order placed. Send the order number on WeChat to finish activation.",
    manualCancel: "Cancel this order",
    manualPc: "Or pay by scanning on a computer",
    manualPcBody: "Open the URL below on a computer, sign in, click buy, then scan the on-screen code with your phone.",
    copySite: "Copy URL",
    copied: "Copied",
    copyFail: "Copy failed. Please enter it manually.",
    later: "Continue for free",
    back: "Back",
    payAmount: "Amount",
    linkRefunds: "Refunds",
    errGeneric: "Something went wrong. Please try again.",
    errAlreadyOwned: "You already own this path pack",
    errAlreadyPro: "You're PRO — the path pack is already yours",
    errPathNotOwned: "Buy the path pack first to unlock the upgrade",
    errPending: "You already have a pending order — finish or cancel it first",
    downloading: "Preparing download…",
    stepsUnit: "steps",
    assetsUnit: "materials",
  },
};

function fmtMoney(m: string): string {
  return m.replace(/\.00$/, "").replace(/(\.\d)0$/, "$1");
}

function fen(money: string): number {
  return Math.round(Number(money) * 100);
}

const ERR_MAP: Record<string, "errAlreadyOwned" | "errAlreadyPro" | "errPathNotOwned" | "errPending"> = {
  already_owned: "errAlreadyOwned",
  already_pro: "errAlreadyPro",
  path_not_owned: "errPathNotOwned",
  pending_order_exists: "errPending",
};

export default function PathPay({
  locale,
  pathId,
  pathName,
  steps,
}: {
  locale: "zh" | "en";
  pathId: string;
  pathName: string;
  /** 包内目录：步骤与每步材料标题，服务端已解析好 */
  steps: { title: string; assets: { typeLabel: string; title: string }[] }[];
}) {
  const U = COPY[locale];
  const [me, setMe] = useState<Me | null>(null);
  const [modal, setModal] = useState<null | "buy" | "upgrade">(null);
  const [dlBusy, setDlBusy] = useState(false);
  const viewed = useRef(false);

  useEffect(() => {
    const load = () =>
      fetch("/api/me")
        .then((r) => r.json())
        .then((d: Me) => setMe(d))
        .catch(() => {});
    load();
    window.addEventListener("vh-me-changed", load);
    return () => window.removeEventListener("vh-me-changed", load);
  }, []);

  const offer = me?.pathOffers.find((o) => o.pathId === pathId) ?? null;
  const paid = !!offer && (offer.owned || offer.proCovered);

  // path_view：只在拿到 me 后发一次，is_paid 以服务端口径为准
  useEffect(() => {
    if (!me || viewed.current) return;
    viewed.current = true;
    track("path_view", { path_id: pathId, is_paid: paid });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [me]);

  async function download() {
    setDlBusy(true);
    try {
      const r = await fetch(`/api/export?kind=path&id=${pathId}&locale=${locale}`);
      if (r.status === 401 || r.status === 403) {
        requireLogin({ reason: "pro", onDone: () => void download() });
        return;
      }
      if (!r.ok) return;
      const blob = await r.blob();
      const name = /filename="([^"]+)"/.exec(r.headers.get("content-disposition") ?? "")?.[1];
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = name ?? `buildhub-${pathId}.md`;
      a.click();
      URL.revokeObjectURL(url);
      // is_first_download 由后端 first_downloaded_at 是否为空决定，前端不猜
      track("path_pack_downloaded", {
        path_id: pathId,
        is_first_download: r.headers.get("x-first-download") === "1",
      });
    } finally {
      setDlBusy(false);
    }
  }

  function openPaywall(kind: "buy" | "upgrade", entry: string) {
    track("path_paywall_open", { path_id: pathId, entry });
    if (!me?.user) {
      requireLogin({ reason: "pro", onDone: () => setModal(kind) });
      return;
    }
    setModal(kind);
  }

  const assetTotal = steps.reduce((n, s) => n + s.assets.length, 0);

  return (
    <section className="pth-paycard" aria-label={U.cardTitle}>
      <div className="pth-paycard-main">
        <h2>{U.cardTitle}</h2>
        <p className="pth-paycard-price">{U.cardPrice}</p>
        <p className="pth-paycard-meta">
          {steps.length} {U.stepsUnit} · {assetTotal} {U.assetsUnit}
        </p>
      </div>
      <div className="pth-paycard-actions">
        {paid ? (
          <button
            type="button"
            className="pth-pay-btn"
            disabled={dlBusy}
            onClick={() => void download()}
          >
            {dlBusy ? U.downloading : offer?.proCovered ? U.proCta : U.ownedCta}
          </button>
        ) : (
          <button
            type="button"
            className="pth-pay-btn"
            onClick={() => openPaywall("buy", "path_pay_card")}
          >
            {U.buyCta}
          </button>
        )}
        {offer?.owned && !offer.proCovered && me?.canUpgradeProDiff ? (
          <button
            type="button"
            className="pth-pay-upgrade"
            onClick={() => openPaywall("upgrade", "upgrade_hint")}
          >
            {U.upgradeHint}
          </button>
        ) : null}
        <p className="pth-paycard-fine">{paid ? U.fineprint : `${U.refundHint} ${U.fineprint}`}</p>
      </div>

      {modal ? (
        <PathPurchaseModal
          locale={locale}
          kind={modal}
          pathName={pathName}
          steps={steps}
          offer={offer}
          testAllowed={!!me?.testPurchase}
          onClose={() => setModal(null)}
          onPaid={(sku, money, isTest) => {
            setMe(null);
            setModal(null);
            window.dispatchEvent(new Event("vh-me-changed"));
            fetch("/api/me")
              .then((r) => r.json())
              .then((d: Me) => setMe(d))
              .catch(() => {});
            if (sku === "pro_upgrade_from_first_ai_app") {
              track("pro_upgraded_from_path", {
                from_sku: "path_first_ai_app",
                diff_amount_fen: fen(money),
                is_test: isTest,
              });
            }
          }}
        />
      ) : null}
    </section>
  );
}

function PathPurchaseModal({
  locale,
  kind,
  pathName,
  steps,
  offer,
  testAllowed,
  onClose,
  onPaid,
}: {
  locale: "zh" | "en";
  kind: "buy" | "upgrade";
  pathName: string;
  steps: { title: string; assets: { typeLabel: string; title: string }[] }[];
  offer: PathOfferInfo | null;
  /** 白名单/手动授权账号可见的 ¥0.01 联调入口 */
  testAllowed: boolean;
  onClose: () => void;
  onPaid: (sku: string, money: string, isTest: boolean) => void;
}) {
  const U = COPY[locale];
  const base = locale === "en" ? "/en" : "";
  const skuKey = kind === "upgrade" ? "pro_upgrade_from_first_ai_app" : (offer?.sku ?? "path_first_ai_app");
  const money = kind === "upgrade" ? "139.00" : (offer?.money ?? "29.00");
  const [step, setStep] = useState<Step>("confirm");
  const [phone, setPhone] = useState(false);
  const [siteHost, setSiteHost] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  // 联调模式：真实 SKU 全流程、金额 0.01、订单 is_test=1 统计剔除
  const [testMode, setTestMode] = useState(false);
  const [paidMoney, setPaidMoney] = useState(money);
  const [qr, setQr] = useState<{ outTradeNo: string; dataUrl: string; codeUrl: string } | null>(null);
  const [manual, setManual] = useState<{ outTradeNo: string; money: string; name: string } | null>(null);

  useEffect(() => {
    setPhone(window.matchMedia("(hover: none)").matches);
    setSiteHost(window.location.host);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function pay(via: "wx" | "manual") {
    setErr("");
    setBusy(true);
    try {
      const r = await fetch(via === "wx" ? "/api/pay/wx/create" : "/api/pay/manual", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ plan: skuKey, test: testMode || undefined }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) {
        const key = ERR_MAP[String(d?.error ?? "")];
        setErr(key ? U[key] : U.errGeneric);
        return;
      }
      const orderMoney = String(d.money ?? money);
      setPaidMoney(orderMoney);
      if (via === "wx") {
        track("order_create", {
          sku: skuKey,
          amount_fen: fen(orderMoney),
          channel: "wx",
          is_test: testMode,
        });
        setQr({ outTradeNo: d.outTradeNo, dataUrl: d.qr, codeUrl: d.codeUrl });
        setStep("qr");
      } else {
        track("order_create", {
          sku: skuKey,
          amount_fen: fen(orderMoney),
          channel: "manual",
          is_test: testMode,
        });
        setManual({ outTradeNo: d.outTradeNo, money: d.money, name: d.name });
        setStep("manual");
      }
    } catch {
      setErr(U.errGeneric);
    } finally {
      setBusy(false);
    }
  }

  async function startPay() {
    // 触屏设备扫不了自己屏幕上的码，和 PRO 弹窗一样改走人工开通
    await pay(phone ? "manual" : "wx");
  }

  async function cancelManual() {
    if (!manual) return;
    setBusy(true);
    try {
      await fetch(`/api/pay/manual?out_trade_no=${manual.outTradeNo}`, { method: "DELETE" });
      setManual(null);
      setStep("confirm");
    } catch {
      setErr(U.errGeneric);
    } finally {
      setBusy(false);
    }
  }

  // wx 回调可能比人慢，轮询时服务端顺手查单结算
  useEffect(() => {
    if (step !== "qr" || !qr) return;
    let stop = false;
    const t = setInterval(async () => {
      try {
        const d = await fetch(`/api/pay/wx/status?out_trade_no=${qr.outTradeNo}`).then((x) => x.json());
        if (!d.paid || stop) return;
        stop = true;
        clearInterval(t);
        track("pay_success", {
          sku: skuKey,
          amount_fen: fen(paidMoney),
          channel: "wx",
          is_test: testMode,
        });
        onPaid(skuKey, paidMoney, testMode);
      } catch {
        /* 下一轮再试 */
      }
    }, 3000);
    return () => {
      stop = true;
      clearInterval(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, qr]);

  useEffect(() => {
    if (step !== "manual" || !manual) return;
    let stop = false;
    const t = setInterval(async () => {
      try {
        const d = await fetch(`/api/pay/manual?out_trade_no=${manual.outTradeNo}`).then((x) => x.json());
        if (d.status !== "paid" || stop) return;
        stop = true;
        clearInterval(t);
        track("pay_success", {
          sku: skuKey,
          amount_fen: fen(manual.money),
          channel: "manual",
          is_test: testMode,
        });
        onPaid(skuKey, manual.money, testMode);
      } catch {
        /* 下一轮再试 */
      }
    }, 5000);
    return () => {
      stop = true;
      clearInterval(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, manual]);

  const isUpgrade = kind === "upgrade";

  return (
    <div className="rd-overlay" onClick={onClose}>
      <div
        className="rd-pro"
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
      >
        <button className="close" onClick={onClose} aria-label={locale === "zh" ? "关闭" : "Close"}>
          ×
        </button>

        {step === "confirm" && (
          <>
            <h3>
              {isUpgrade
                ? U.upgradeTitle
                : locale === "zh"
                  ? `买下「${pathName}」`
                  : `Buy “${pathName}”`}
            </h3>
            <p className="sub">
              {isUpgrade
                ? U.upgradeSub
                : locale === "zh"
                  ? `一次买断 ¥${fmtMoney(money)}。把 ${steps.length} 步和 ${steps.reduce((n, s) => n + s.assets.length, 0)} 份材料一起带走。`
                  : `¥${fmtMoney(money)} once. Take all ${steps.length} steps and ${steps.reduce((n, s) => n + s.assets.length, 0)} materials with you.`}
            </p>
            {!isUpgrade && (
              <details className="pth-packlist">
                <summary>{U.packList} · {steps.length} {U.stepsUnit} / {steps.reduce((n, s) => n + s.assets.length, 0)} {U.assetsUnit}</summary>
                <ol>
                  {steps.map((s, i) => (
                    <li key={i}>
                      <b>{i + 1}. {s.title}</b>
                      <ul>
                        {s.assets.map((a, j) => (
                          <li key={j}>{a.typeLabel} · {a.title}</li>
                        ))}
                      </ul>
                    </li>
                  ))}
                </ol>
              </details>
            )}
            <p className="fineprint">{U.notIncluded}</p>
            {err && <p className="rd-pro-err">{err}</p>}
            {!testMode ? (
              <button className="rd-btn rd-btn-block" disabled={busy} onClick={() => void startPay()}>
                {isUpgrade ? U.upgradeCta : U.payCta}
              </button>
            ) : null}
            {testAllowed && !testMode ? (
              <button
                type="button"
                className="rd-btn-ghost rd-btn-block"
                disabled={busy}
                onClick={() => {
                  setTestMode(true);
                  setPaidMoney("0.01");
                }}
              >
                {locale === "zh" ? "¥0.01 联调测试（真实流程，统计剔除）" : "¥0.01 integration test"}
              </button>
            ) : null}
            {testMode ? (
              <button
                type="button"
                className="rd-btn rd-btn-block"
                disabled={busy}
                onClick={() => void startPay()}
              >
                {locale === "zh" ? "微信支付 ¥0.01（测试）" : "Pay ¥0.01 (test)"}
              </button>
            ) : null}
            <p className="fineprint">{U.refundHint}</p>
            <button type="button" className="rd-pro-later" onClick={onClose}>
              {U.later}
            </button>
            <p className="fineprint rd-fine-links">
              <a href={`${base}/refunds`}>{U.linkRefunds}</a>
            </p>
          </>
        )}

        {step === "qr" && qr && (
          <>
            <h3>{U.scan}</h3>
            <p className="sub">
              {U.payAmount} <b className="rd-pay-amount">¥{fmtMoney(paidMoney)}</b>
              {testMode ? " · 联调测试单" : ""}
            </p>
            <div className="rd-qr">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={qr.dataUrl} alt={U.scan} width={220} height={220} />
            </div>
            <p className="fineprint">{U.scanHint}</p>
            <button
              className="rd-btn-ghost rd-btn-block"
              onClick={() => {
                setQr(null);
                setStep("confirm");
              }}
            >
              {U.back}
            </button>
          </>
        )}

        {step === "manual" && manual && (
          <>
            <h3>{U.manualTitle}</h3>
            <p className="sub">
              {U.payAmount} <b className="rd-pay-amount">¥{fmtMoney(manual.money)}</b> · {manual.name}
            </p>
            <p className="fineprint">{U.manualSub}</p>
            <div className="rd-manual-order">
              <span>{U.manualOrder}</span>
              <b>{manual.outTradeNo}</b>
              <CopyButton
                className="rd-btn-ghost rd-manual-copy"
                text={manual.outTradeNo}
                label={U.manualCopy}
                copiedLabel={U.copied}
                failLabel={U.copyFail}
              />
            </div>
            <div className="rd-manual-steps">
              <div className="rd-manual-step">
                <span className="rd-manual-n">1</span>
                <div>
                  <h4>{U.manualStep1}</h4>
                  <p>{U.manualStep1Body}</p>
                  <div className="rd-guide-qr">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/assets/wechat-qr.png"
                      alt={locale === "zh" ? "我的微信二维码" : "My WeChat QR"}
                      width={128}
                      height={128}
                      draggable={false}
                    />
                  </div>
                </div>
              </div>
              <div className="rd-manual-step">
                <span className="rd-manual-n">2</span>
                <div>
                  <h4>{U.manualStep2}</h4>
                  <p>
                    ¥{fmtMoney(manual.money)} · {manual.name}
                  </p>
                </div>
              </div>
              <div className="rd-manual-step">
                <span className="rd-manual-n">3</span>
                <div>
                  <h4>{U.manualStep3}</h4>
                  <p>{U.manualStep3Body}</p>
                </div>
              </div>
            </div>
            {err && <p className="rd-pro-err">{err}</p>}
            <div className="rd-guide-item">
              <h4>{U.manualPc}</h4>
              <p>
                {U.manualPcBody}
                <b> {siteHost}</b>
              </p>
              <CopyButton
                className="rd-btn-ghost rd-guide-copy"
                text={`https://${siteHost}`}
                label={U.copySite}
                copiedLabel={U.copied}
                failLabel={U.copyFail}
              />
            </div>
            <button className="rd-btn-ghost rd-btn-block" disabled={busy} onClick={() => void cancelManual()}>
              {U.manualCancel}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
