import type { MetadataRoute } from "next";
import {
  indexablePaths,
  getAbsoluteUrl,
  getLocaleAlternates,
  getLocalizedPath,
} from "@/lib/seo";
import { routing } from "@/i18n/routing";

const LAST_MODIFIED = new Date("2026-12-05T00:00:00.000Z");

export default function sitemap(): MetadataRoute.Sitemap {
  return routing.locales.flatMap((locale) =>
    indexablePaths.map((pathname) => ({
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