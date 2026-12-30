import type { MetadataRoute } from "next";
import {
  indexablePaths,
  getAbsoluteUrl,
  getLocaleAlternates,
  getLocalizedPath,
} from "@/lib/seo";
import { routing } from "@/i18n/routing";
import { isShopifyConfigured } from "@/lib/shopify/client";
import { getListings } from "@/lib/shopify/products";

const LAST_MODIFIED = new Date("2026-12-05T00:00:00.000Z");

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // The store is only indexable once it's selling real products.
  const storePaths = isShopifyConfigured
    ? [
        "/bravewear",
        "/bravewear/shop",
        ...(await getListings("en")).map((l) => `/bravewear/products/${l.slug}`),
      ]
    : [];

  return routing.locales.flatMap((locale) =>
    [...indexablePaths, ...storePaths].map((pathname) => ({
      url: getAbsoluteUrl(getLocalizedPath(locale, pathname)),
      lastModified: LAST_MODIFIED,
      changeFrequency: pathname === "" ? "weekly" : "monthly",
      priority: pathname === "" ? 1 : 0.8,
      alternates: {
        languages: getLocaleAlternates(pathname),
      },
    })),
  );
}