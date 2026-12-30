import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { Breadcrumbs } from "@/components/bravewear/Breadcrumbs";
import { ShopContainer } from "@/components/bravewear/ShopContainer";
import { ShopGrid } from "@/components/bravewear/ShopGrid";
import { copy } from "@/content/copy";
import { createPageMetadata, resolveLocale } from "@/lib/seo";
import { isShopifyConfigured, isStoreEnabled } from "@/lib/shopify/client";
import { getListings } from "@/lib/shopify/products";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = resolveLocale((await params).locale);
  const t = copy[locale].bravewear;
  return createPageMetadata({
    title: t.shopAll,
    description: t.tagline,
    pathname: "/bravewear/shop",
    locale,
    noIndex: !isShopifyConfigured,
  });
}

// Shop all (Figma 867:513).
export default async function Page({ params }: Props) {
  if (!isStoreEnabled) notFound();
  const locale = resolveLocale((await params).locale);
  setRequestLocale(locale);
  const t = copy[locale].bravewear;

  return (
    <main className="pb-16 pt-10 lg:pt-[61px]">
      <ShopContainer>
        <Breadcrumbs items={[{ label: t.home, href: "/" }, { label: "BraveWear", href: "/bravewear" }]} />
        <h1 className="mt-2 text-[36px] font-bold leading-tight">{t.shopAll}</h1>
        <ShopGrid listings={await getListings(locale)} />
      </ShopContainer>
    </main>
  );
}
