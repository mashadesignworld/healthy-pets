import { siteConfig } from "@/lib/config/site";

export function formatPrice(amount: number): string {
  const { code, locale } = siteConfig.currency;
  const formatted = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(amount);
  return `${code} ${formatted}`;
}
