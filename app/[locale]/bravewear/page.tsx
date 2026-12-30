import type { Metadata } from "next";
import Image from "next/image";
import { setRequestLocale } from "next-intl/server";
import { ProductCard } from "@/components/bravewear/ProductCard";
import { GRID, ShopContainer } from "@/components/bravewear/ShopContainer";
import { Button } from "@/components/Button";
import { ComingSoon } from "@/components/ComingSoon";
import { copy } from "@/content/copy";
import { Link } from "@/i18n/navigation";
import { createPageMetadata, resolveLocale } from "@/lib/seo";
import { isShopifyConfigured, isStoreEnabled } from "@/lib/shopify/client";
import { getListings } from "@/lib/shopify/products";

const COMING_SOON_SEO = {
  en: {
    title: "BraveWear Coming Soon",
    description: "The BraveWear page is coming soon.",
  },
  es: {
    title: "BraveWear próximamente",
    description: "La página de BraveWear estará disponible próximamente.",
  },
} as const;

// Category tile photos by Shopify product type; others use a product photo.
const CATEGORY_IMAGES: Record<string, string> = {
  Tees: "/images/bravewear/category-tees.jpg",
};

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = resolveLocale((await params).locale);
  return createPageMetadata({
    ...(isStoreEnabled
      ? { title: "BraveWear", description: copy[locale].bravewear.tagline }
      : COMING_SOON_SEO[locale]),
    pathname: "/bravewear",
    locale,
    noIndex: !isShopifyConfigured,
  });
}

// BraveWear landing (Figma 867:386).
export default async function Page({ params }: Props) {
  const locale = resolveLocale((await params).locale);
  setRequestLocale(locale);

  if (!isStoreEnabled) {
    return (
      <ComingSoon className="min-h-[calc(100svh-90px)] bg-transparent lg:min-h-[calc(100vh-119px)]" />
    );
  }

  const t = copy[locale].bravewear;
  const listings = await getListings(locale);
  const categories = [...new Set(listings.map((l) => l.productType).filter(Boolean))];

  return (
    <main className="pb-10">
      <ShopContainer className="grid items-center gap-10 pt-10 lg:grid-cols-[560fr_580fr] lg:gap-[110px] lg:pt-[101px]">
        <div>
          <h1 className="text-[48px] font-bold leading-none tracking-[-0.03em] lg:text-[64px]">
            BraveWear
          </h1>
          <p className="mt-6 max-w-[560px] text-xl lg:mt-12">{t.tagline}</p>
          <Button variant="dark" href="/bravewear/shop" className="mt-8 h-[50px]! w-[180px]">
            {t.shopNow}
          </Button>
        </div>
        <div className="relative aspect-[580/620] overflow-hidden rounded-[20px]">
          <Image
            src="/images/bravewear/hero.jpg"
            alt=""
            fill
            preload
            sizes="(min-width: 1024px) 580px, 100vw"
            className="object-cover object-[50%_7%]"
          />
        </div>
      </ShopContainer>

      {categories.length > 0 && (
        <ShopContainer className="mt-[72px] lg:mt-[120px]">
          <h2 className="text-[28px] font-bold leading-10">{t.shopByCategory}</h2>
          <ul className={`mt-5 ${GRID}`}>
            {categories.map((type) => {
              const image =
                CATEGORY_IMAGES[type] ??
                listings.find((l) => l.productType === type)?.images[0]?.url;
              return (
                <li key={type}>
                  <Link
                    href="/bravewear/shop"
                    className="group relative flex h-[260px] items-end justify-center overflow-hidden rounded-[16px] bg-ink pb-7"
                  >
                    {image && (
                      <Image
                        src={image}
                        alt=""
                        fill
                        sizes="(min-width: 1024px) 400px, 100vw"
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    )}
                    <span className="absolute inset-0 bg-linear-to-b from-transparent from-40% to-black/75" />
                    <span className="relative text-lg font-bold text-cream">
                      {t.types[type] ?? type}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </ShopContainer>
      )}

      <ShopContainer className="mt-[60px]">
        <h2 className="text-[28px] font-bold leading-10">{t.newArrivals}</h2>
        {listings.length > 0 ? (
          <>
            <div className={`mt-5 ${GRID}`}>
              {listings.slice(0, 4).map((listing) => (
                <ProductCard key={listing.slug} listing={listing} />
              ))}
            </div>
            <div className="mt-10 flex justify-center">
              <Button variant="dark" href="/bravewear/shop" className="h-[50px]! w-[200px]">
                {copy[locale].common.viewAll}
              </Button>
            </div>
          </>
        ) : (
          <p className="mt-5 text-body">{t.empty}</p>
        )}
      </ShopContainer>

      <div className="mt-10 flex min-h-[250px] items-center justify-center bg-brand-blue px-6 py-12 text-center">
        <p className="max-w-[1200px] text-[26px] font-bold leading-tight">{t.impact}</p>
      </div>
      {/* TODO: the design's "Stay in the loop" newsletter band (867:448) goes here
          once an email provider is chosen; there's nowhere to send signups yet. */}
    </main>
  );
}
