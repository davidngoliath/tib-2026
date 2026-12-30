import type { Money } from "@/lib/shopify/types";

export function formatMoney({ amount, currencyCode }: Money, locale: string) {
  return new Intl.NumberFormat(locale === "es" ? "es-US" : "en-US", {
    style: "currency",
    currency: currencyCode,
  }).format(Number(amount));
}
