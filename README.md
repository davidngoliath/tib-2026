# Today, I'm Brave — Website

Marketing and Brave Camp site for the nonprofit **Today, I'm Brave**
(https://todayimbrave.org), built from Figma ("20260601 - Production Ready").
Responsive (desktop, tablet, mobile), bilingual (EN/ES), with a scroll-driven
"sticky-stack" experience. Live on Vercel.

## Getting started

```bash
cd tib-site-2026
nvm use            # Node 24 (pinned in .nvmrc); run `nvm install 24` if missing
npm install        # first time only
npm run dev        # dev server → http://localhost:3000 (redirects to /en)
```

### Environment
- `NEXT_PUBLIC_GA_MEASUREMENT_ID` — production GA4 measurement ID (`G-P0M4ZMVE47` for this site)
- `GOOGLE_SITE_VERIFICATION` — optional Google Search Console URL-prefix verification token
- `NEXT_PUBLIC_SITE_URL` — optional canonical origin for metadata, sitemap and OG
  URLs. Falls back to `VERCEL_PROJECT_PRODUCTION_URL`, then `VERCEL_URL`, then
  `https://todayimbrave.org` (see `lib/seo.ts`)

GA4 only loads when `NODE_ENV=production` and the measurement ID is set.

### Scripts
| Command | Purpose |
|---|---|
| `npm run dev` | Dev server (Turbopack) |
| `npm run build` | Production build (statically prerenders /en and /es) |
| `npm start` | Serve the production build (after `npm run build`) |
| `npm run lint` | ESLint |
| `npm run test:e2e` | Playwright smoke tests (builds and serves on port 3210) |
| `npm run test:e2e:headed` | Same, with a visible browser |

## Stack
- **Next.js 16** (App Router, Turbopack) · **React 19** · **TypeScript**
- **Tailwind CSS v4** — design tokens live in `app/globals.css` via `@theme`
- **next-intl 4** — i18n routing + locale detection
- **Node 24 LTS** (pinned via `.nvmrc`); deploy target is Vercel

## Routes / i18n
- Locale is always in the URL: **`/en`** (default) and **`/es`**.
- `proxy.ts` (Next 16's middleware) redirects `/` → `/en`, handles locale
  prefixes and detects the preferred locale.
- **Built pages** (statically prerendered for both locales):
  - `/[locale]` — Home
  - `/[locale]/our-mission`
  - `/[locale]/action`
  - `/[locale]/press`
  - `/[locale]/brave-camp/about`
  - `/[locale]/brave-camp/for-parents`
  - `/[locale]/brave-mentors`
- **Coming-soon stubs** (`ComingSoon` component): `/braveu`,
  `/brave-camp/partners`.
- **Redirect:** `/[locale]/stories` permanently redirects to `/brave-mentors`.
- **Not found:** branded 404 at `app/[locale]/not-found.tsx` plus
  `app/global-not-found.tsx` for unmatched locales (`experimental.globalNotFound`).
- **SEO:** `app/sitemap.ts` and `app/robots.ts`; `lib/seo.ts` holds page metadata
  helpers, hreflang alternates, OG image mapping and JSON-LD builders
  (Organization, Breadcrumb, FAQ, Brave Camp Event). Indexable paths are listed in
  `indexablePaths`. Per-page share images are documented in `og-share-images.md`.
- The EN/ES toggle switches locale on the **current** page and shows a brief
  centered loader during the swap.
- The two Brave Camp pages share a sub-nav (`BraveCampTabs`) pinned at the same
  spot on both, so it doesn't jump when navigating between them.

## Project structure
```
app/
  [locale]/
    layout.tsx        # root layout: <html lang>, font, Nav, JSON-LD, GA4, NextIntlClientProvider
    page.tsx          # Home — the scroll-stack
    our-mission/  action/  press/  brave-mentors/
    brave-camp/{about,for-parents,partners}/
    braveu/           # coming-soon stub
    bravewear/        # store: landing, shop/, products/[slug]/
    stories/          # permanent redirect → brave-mentors
    not-found.tsx
  global-not-found.tsx
  sitemap.ts  robots.ts
  globals.css         # Tailwind import + @theme tokens + scroll-driven keyframes
components/
  Nav, MobileNav, Footer, Button, Logo, Container, EyebrowTitle, MediaBand,
  VideoLoop, FeatureImage, HeroHighlight, WatchNowButton, LanguageToggle,
  DonateButton, RegisterButton, EmailButton, BraveCampTabs, FaqAccordion,
  ArrowKeyScroll, ComingSoon, JsonLd
  cards/              # ActionCard, StoryCard, PressCard, PartnerLogo
  sections/           # Home sections (HomeHero, OurAction*, TheirStories*, Press*, Partner*, CtaBand, BraveCampPromo)
  sections/mission/   # MissionHero, MissionStatement, MissionStory, MissionCollage
  sections/brave-camp/ # About: AboutHero, FeatureRows, ConnectBand, AboutCtaCards
                       # For-Parents: ForParentsHero, RegistrationCard, KidsBenefits,
                       #   ActivityCards, ScheduleTable, FaqSection, FaqFadeLayer,
                       #   ReadyContactCards
content/              # All editable content as typed TS (no CMS — see content/README.md)
  copy.ts             # Bilingual UI strings (en/es) + getCopy() helper
  *.ts                # Data collections (stories, press, actions, partners, brave camp, etc.)
i18n/
  routing.ts          # locales: ['en','es'], default 'en'
  request.ts          # next-intl request config (messages empty; strings come from copy.ts)
  navigation.ts       # locale-aware <Link>, useRouter, usePathname
lib/
  seo.ts              # site URL, metadata, hreflang, OG images, JSON-LD builders
  imagePlaceholders.ts
tests/e2e/smoke.spec.ts  # Playwright launch + mobile smoke tests
proxy.ts              # next-intl middleware
next.config.ts        # security headers + Content-Security-Policy
public/
  fonts/              # Helvetica Neue LT Pro (.woff2, self-hosted)
  images/             # home/, action/, stories/, press/, partners/, mission/, about/,
                      #   for-parents/, brave-camp/, activities/, footer/, ...
  video/              # looping media-band + collage MP4s (resized for web)
```

> Raw source assets (`tib-videos/`, `tib-images-*/`, `helvetica-neue-lt-pro/`)
> are gitignored — only the resized/optimized copies under `public/` ship.

## Content model (no CMS, $0)
All content is **typed TypeScript in `content/`** — edit a file, commit, push.
- **Translatable UI strings** → `content/copy.ts` (`{ en, es }`). Server
  components call `getCopy()` (no prop-drilling) to resolve the current locale.
- **Data collections** (images, video ids, colors, links) → `content/*.ts`
  (locale-independent), e.g. `stories.ts`, `press.ts`, `actions.ts`, `partners.ts`.
- Proper nouns (people, outlets, partner brands, program titles) are intentionally
  **not** translated.
- See `content/README.md` for conventions and `TODO` markers (real links, etc.).

## Design system
- **Fonts:** Helvetica Neue LT Pro, self-hosted via `next/font/local`
  (`400` Roman / `500` Medium / `700` Bold).
- **Colors** (`@theme` in `globals.css`): `cream #F5F2E5`, `ink #000`,
  `brand-green #39C85C`, `brand-yellow #F5CA16`, `brand-orange #ED4A26`,
  `brand-blue #6CC6FF`, `brand-pink #FBBAE5`.
- **Buttons** (`Button.tsx`): nav CTAs use a brand fill; in-section "dark" pills
  invert to black @ 50% + cream text on hover.

## Scroll choreography
All four pages use a CSS **sticky-stack**: each section is `sticky` and pinned,
and the next section scrolls up and covers it (ascending `z-index`). Transparent
sections let the pinned layer behind show through (e.g. the About feature cards
and For-Parents "What Kids Get" tiles ride over a pinned video / heading). Holds
are `h-screen` spacer `<div>`s. The home lion sticker uses a CSS scroll-driven
`view-timeline` animation. The one JS-driven exception is the For-Parents FAQ
fade (`FaqFadeLayer.tsx`), a small scroll listener that fades the FAQ out as the
"Ready to Register" card rises. Otherwise no JS scroll library.

## Video & interactive elements
- **Background loops** — self-hosted MP4s (`public/video/`) rendered by
  `MediaBand` → `VideoLoop`, which shows a brief spinner over the poster until
  the loop starts playing (site-wide).
- **"Watch Now"** (`WatchNowButton.tsx`) opens a fullscreen modal player
  (YouTube/Vimeo embed). IDs live in `content/actions.ts` / `content/stories.ts`.
- **Donate** (`DonateButton.tsx`) opens the Donorbox campaign
  `brave-camp-2026-donations` in a branded, accessible modal (focus trap, Esc,
  scroll lock, sandboxed iframe). Wired to the nav (desktop and mobile) and the
  home CTA band.
- **Register** (`RegisterButton.tsx`) links to the camp-management enrollment URL
  when `registration.isOpen` is true (`content/braveCamp.ts`), otherwise shows a
  localized "Registration Closed" modal.
- **Contact** (`EmailButton.tsx`) opens a branded modal with the support email,
  a copy button and a `mailto:` fallback.
- **Mobile nav** (`MobileNav.tsx`, <1024px) — two floating capsules (logo +
  hamburger, Donate + EN/ES) and a full-screen menu.
- **Keyboard paging** (`ArrowKeyScroll.tsx`) — ↓/↑ advance one viewport through
  the sticky-stack; ignored in fields and open dialogs.
- **FAQ** (`FaqAccordion.tsx`) — For-Parents accordion; black bars expand to
  reveal each answer at body size.

## BraveWear store
Headless Shopify: pages and cart live here, checkout is hosted by Shopify.

| Env var | Value |
|---|---|
| `SHOPIFY_STORE_DOMAIN` | `today-im-brave-store.myshopify.com` |
| `SHOPIFY_STOREFRONT_ACCESS_TOKEN` | **public** Storefront API token (Headless sales channel) |

- **Without both vars** local dev and Vercel previews use the sample products in
  `lib/shopify/sample.ts` (checkout disabled), and production shows "Coming Soon".
  `BRAVEWEAR_SAMPLE_STORE=1` forces the sample store in a production build (e2e does).
- **With both** the store goes live, is indexable and joins the sitemap. Product
  changes appear within about 5 minutes.
- **Colors:** each value of a product's `Color` option gets its own card and page. Give
  each variant an image and put the color name in every image's alt text; that decides
  which photos show for which color. Swatch fills are in `ProductForm.tsx`; Spanish color
  and product type names are in `content/copy.ts` (`bravewear.colors` / `.types`).
- **Cart** (`lib/cartStore.ts`): variant ids and quantities in localStorage. A server action
  (`lib/shopify/actions.ts`) creates the Shopify cart at checkout.
- `shopify/` holds the product import CSV and photos to upload; the site doesn't read it.

## Security headers
`next.config.ts` sets a Content-Security-Policy, HSTS, `X-Frame-Options: DENY`,
`X-Content-Type-Options`, `Referrer-Policy` and `Permissions-Policy` on every
route. The CSP allow-lists Donorbox (script, connect, frame), Google Analytics /
Tag Manager, and YouTube/Vimeo embeds. **Adding a new third-party script, frame or
API origin requires updating the CSP there.**

## Testing
Playwright smoke tests (`tests/e2e/smoke.spec.ts`) cover: root → `/en` redirect and
GA load in production, EN→ES switching, the `/stories` redirect, 2027 camp dates
and open registration in both languages, the donate and contact modals, the
branded 404, and the mobile menu at 390×844. Run `npm run test:e2e` (it builds
first). Only a Desktop Chrome project is configured.

## Reference docs
- `figma-dev-ready.md` — Figma → dev tokens, rename map, interactions.
- `page-sections.md` — per-page section blueprint mapped to components.
- `og-share-images.md` / `designer-share-image-review.md` — current social share
  image per page and a review sheet for design.
- `AGENTS.md` — this repo uses Next 16; read `node_modules/next/dist/docs/`
  before changing framework-level code.

## Notes / TODO
- Spanish copy is a first-pass translation (`content/copy.ts`) — worth a native review.
- Outstanding `// TODO`s (search `TODO`): the BraveU page, the BraveWear newsletter band
  (no email provider yet), the Brave Camp Partners page, the packing-list link, and the unused
  `nav.donate` placeholder in `content/site.ts` (the Donate button uses the
  Donorbox modal instead).
- `public/` carries ~60MB of media (mostly the video loops in `public/video/`);
  move to Vercel Blob or a CDN before the repo grows.
- Update `registration.isOpen` and the 2027 dates in `content/braveCamp.ts` and
  `content/copy.ts` each camp season.
