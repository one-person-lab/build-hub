declare global {
  interface Window {
    umami?: {
      track: (event: string, data?: Record<string, unknown>) => void;
    };
  }
}

const SOURCE_KEY = "bh_src";

/**
 * 轻量来源捕获：首次落地把 utm_source / utm_campaign / referrer 域名写进
 * sessionStorage（缺省 direct），之后 path_view / order_create / pay_success
 * 自动带出 source。只在浏览器里跑，服务端渲染时返回 direct。
 */
function captureSource(): string {
  if (typeof window === "undefined") return "direct";
  try {
    const saved = window.sessionStorage.getItem(SOURCE_KEY);
    if (saved) return saved;
    const q = new URLSearchParams(window.location.search);
    const utm = q.get("utm_source") || q.get("utm_campaign");
    let ref = "";
    try {
      const host = document.referrer ? new URL(document.referrer).hostname : "";
      if (host && host !== window.location.hostname) ref = host;
    } catch {
      /* referrer 不是合法 URL 就当没有 */
    }
    const source = (utm || ref || "direct").slice(0, 100);
    window.sessionStorage.setItem(SOURCE_KEY, source);
    return source;
  } catch {
    return "direct";
  }
}

let sourceCache: string | null = null;
function source(): string {
  if (sourceCache === null) sourceCache = captureSource();
  return sourceCache;
}

/**
 * 部署环境维度：beta/预览环境与生产共用同一个 Umami 站点，
 * 靠 hostname 区分，联调数据在看板里可按 env 过滤剔除。
 */
function env(): string {
  if (typeof window === "undefined") return "prod";
  return window.location.hostname === "buildhub.cn" ? "prod" : "beta";
}

/* 首次加载就把来源写进 sessionStorage：等到 track 才抓，
   落地页的 utm 早被客户端路由换掉了 */
if (typeof window !== "undefined") sourceCache = captureSource();

/** 统计挂了不能影响支付，所以调用点一律不判断返回值 */
export function track(event: string, data?: Record<string, unknown>) {
  if (typeof window === "undefined") return;
  // 手机是主流量入口，也是付费断头路所在，所以每个事件都带上设备
  const device = window.matchMedia("(hover: none)").matches ? "mobile" : "desktop";
  window.umami?.track(event, { device, env: env(), source: source(), ...data });
}
