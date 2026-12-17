import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["zh", "en"],
  defaultLocale: "zh",
  // 中文不带前缀（/products），英文带 /en（/en/products），与现有 URL 一致
  localePrefix: "as-needed",
});

export type Locale = (typeof routing.locales)[number];
