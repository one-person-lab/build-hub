/**
 * 服务端埋点：退款这类动作发生在管理端，没有浏览器可发 umami。
 * 直接向统计站的 collect 接口补一条事件，失败静默——统计不能影响业务。
 */
const UMAMI_SEND =
  process.env.UMAMI_SEND_URL || "https://stat.buildhub.cn/api/send";
const UMAMI_SITE =
  process.env.UMAMI_WEBSITE_ID || "cc7d51ce-8cc5-476b-aef7-9e2e0c3a5cd5";

export function trackServer(
  event: string,
  data?: Record<string, unknown>
): void {
  try {
    void fetch(UMAMI_SEND, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        type: "event",
        payload: {
          website: UMAMI_SITE,
          hostname: "buildhub.cn",
          url: "/api/admin",
          name: event,
          data: { env: process.env.APP_ENV || "prod", ...data },
        },
      }),
    }).catch(() => {});
  } catch {
    /* 统计失败不影响主流程 */
  }
}
