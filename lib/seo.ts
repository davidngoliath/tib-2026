import type { Metadata } from "next";
import { routing, type Locale } from "@/i18n/routing";
import { contact, footer, logos, nav } from "@/content/site";
import { registration } from "@/content/braveCamp";

const FALLBACK_SITE_URL = "https://todayimbrave.org";
const DEFAULT_OG_IMAGE_PATH = "/images/home/youth-portrait.jpg";

export const OG_LOCALES: Record<Locale, string> = {
  en: "en_US",
  es: "es_US",
};

const OG_IMAGE_META: Record<string, { width: number; height: number; type: string }> = {
  "/images/home/youth-portrait.jpg": { width: 1440, height: 1023, type: "image/jpeg" },
  "/images/action/project-angel-food.jpg": { width: 375, height: 274, type: "image/jpeg" },
  "/images/mission/media-band.jpg": { width: 1440, height: 1023, type: "image/jpeg" },
  "/images/stories/ron-finley.jpg": { width: 420, height: 295, type: "image/jpeg" },
  "/images/press/nbc.jpg": { width: 595, height: 331, type: "image/jpeg" },
  "/images/brave-camp/brave-camp-06-poster.jpg": { width: 1440, height: 1022, type: "image/jpeg" },
  "/images/brave-camp/brave-camp-07-poster.jpg": { width: 1440, height: 1022, type: "image/jpeg" },
};

export const indexablePaths = [
  "",
  "/action",
  "/our-mission",
  "/press",
  "/brave-camp/about",
  "/brave-camp/for-parents",
  "/brave-mentors",
] as const;

function normalizeSiteUrl(value?: string) {
  if (!value) return null;
  return value.startsWith("http://") || value.startsWith("https://")
    ? value
    : `https://${value}`;
}

const resolvedSiteUrl =
  normalizeSiteUrl(process.env.NEXT_PUBLIC_SITE_URL) ??
  normalizeSiteUrl(process.env.VERCEL_PROJECT_PRODUCTION_URL) ??
  normalizeSiteUrl(process.env.VERCEL_URL) ??
  FALLBACK_SITE_URL;

export const siteUrl = new URL(resolvedSiteUrl);

export const defaultOgImage = {
  path: DEFAULT_OG_IMAGE_PATH,
  alt: "Today, I'm Brave",
  width: 1440,
  height: 1023,
  type: "image/jpeg",
} as const;

function normalizePathname(pathname: string) {
  if (!pathname || pathname === "/") return "";
  const withLeadingSlash = pathname.startsWith("/") ? pathname : `/${pathname}`;
  return withLeadingSlash.replace(/\/$/, "");
}

export function getLocalizedPath(locale: Locale, pathname = "") {
  const normalizedPathname = normalizePathname(pathname);
  return `/${locale}${normalizedPathname}`;
}

export function getAbsoluteUrl(pathname: string) {
  return new URL(pathname, siteUrl).toString();
}

export function resolveLocale(locale: string): Locale {
  return routing.locales.includes(locale as Locale)
    ? (locale as Locale)
    : routing.defaultLocale;
}

export function getOgLocale(locale: Locale): string {
  return OG_LOCALES[locale];
}

export function getAlternateOgLocales(locale: Locale): string[] {
  return routing.locales
    .filter((candidate) => candidate !== locale)
    .map((candidate) => OG_LOCALES[candidate]);
}

export function getLocaleAlternates(pathname = "") {
  return {
    ...(Object.fromEntries(
      routing.locales.map((locale) => [
        locale,
        getAbsoluteUrl(getLocalizedPath(locale, pathname)),
      ]),
    ) as Record<Locale, string>),
    "x-default": getAbsoluteUrl(getLocalizedPath(routing.defaultLocale, pathname)),
  };
}

export function createPageMetadata({
  title,
  description,
  pathname = "",
  locale,
  imagePath = defaultOgImage.path,
  imageAlt = defaultOgImage.alt,
  noIndex = false,
}: {
  title: string;
  description: string;
  pathname?: string;
  locale: Locale;
  imagePath?: string;
  imageAlt?: string;
  noIndex?: boolean;
}): Metadata {
  const localizedPath = getLocalizedPath(locale, pathname);
  const canonical = getAbsoluteUrl(localizedPath);
  const fullTitle = `${title} | Today, I'm Brave`;
  const imageMeta = OG_IMAGE_META[imagePath];
  const openGraphImage = {
    url: getAbsoluteUrl(imagePath),
    alt: imageAlt,
    ...(imageMeta ?? {}),
  };

  return {
    title: { absolute: fullTitle },
    description,
    alternates: {
      canonical,
      languages: getLocaleAlternates(pathname),
    },
    robots: noIndex ? { index: false, follow: false } : undefined,
    openGraph: {
      title: fullTitle,
      description,
      url: canonical,
      siteName: "Today, I'm Brave",
      locale: getOgLocale(locale),
      alternateLocale: getAlternateOgLocales(locale),
      type: "website",
      images: [openGraphImage],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [openGraphImage.url],
    },
  };
}

export function buildOrganizationJsonLd(locale: Locale) {
  const orgId = `${siteUrl.origin}/#organization`;
  const websiteId = `${siteUrl.origin}/#website`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "NGO",
        "@id": orgId,
        name: "Today, I'm Brave",
        legalName: "Today, I'm Brave",
        url: siteUrl.origin,
        logo: getAbsoluteUrl(logos.primary),
        email: contact.email,
        telephone: `+1-${footer.phone.replace(/\s+/g, "-")}`,
        taxID: "81-4843811",
        nonprofitStatus: "Nonprofit501c3",
        address: {
          "@type": "PostalAddress",
          streetAddress: "909 N. Pacific Coast Highway, Ste. 700",
          addressLocality: "El Segundo",
          addressRegion: "CA",
          postalCode: "90245",
          addressCountry: "US",
        },
        sameAs: footer.socials.map((s) => s.href),
      },
      {
        "@type": "WebSite",
        "@id": websiteId,
        name: "Today, I'm Brave",
        url: getAbsoluteUrl(getLocalizedPath(locale)),
        inLanguage: locale,
        publisher: { "@id": orgId },
      },
    ],
  };
}

export function buildBreadcrumbJsonLd(
  locale: Locale,
  items: { name: string; pathname: string }[],
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: getAbsoluteUrl(getLocalizedPath(locale, item.pathname)),
    })),
  };
}

export function buildFaqJsonLd(items: { q: string; a: string }[]) {
  const answered = items.filter((item) => item.a.trim().length > 0);
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: answered.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };
}

export function buildBraveCampEventJsonLd(locale: Locale) {
  const isEs = locale === "es";
  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name: isEs ? "Brave Camp 2027" : "Brave Camp 2027",
    description: isEs
      ? "Un campamento gratuito de una semana que ayuda a niñas y niños de 8 a 13 años a desarrollar confianza, amistad y resiliencia."
      : "A free weeklong sleepaway camp that helps kids ages 8–13 build confidence, friendship, and resilience.",
    startDate: "2027-08-15",
    endDate: "2027-08-22",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    eventStatus: "https://schema.org/EventScheduled",
    isAccessibleForFree: true,
    location: {
      "@type": "Place",
      name: "Brave Camp",
      address: {
        "@type": "PostalAddress",
        addressRegion: "NY",
        addressCountry: "US",
      },
    },
    image: [getAbsoluteUrl("/images/brave-camp/brave-camp-06-poster.jpg")],
    url: getAbsoluteUrl(getLocalizedPath(locale, "/brave-camp/for-parents")),
    organizer: {
      "@type": "NGO",
      "@id": `${siteUrl.origin}/#organization`,
      name: "Today, I'm Brave",
      url: siteUrl.origin,
    },
    offers: {
      "@type": "Offer",
      url: nav.register.href,
      price: "0",
      priceCurrency: "USD",
      availability: registration.isOpen
        ? "https://schema.org/InStock"
        : "https://schema.org/SoldOut",
    },
  };
}
