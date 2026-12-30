import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { Breadcrumbs } from "@/components/bravewear/Breadcrumbs";
import { ProductCard } from "@/components/bravewear/ProductCard";
import { ProductForm } from "@/components/bravewear/ProductForm";
import { ProductGallery } from "@/components/bravewear/ProductGallery";
import { GRID, ShopContainer } from "@/components/bravewear/ShopContainer";
import { JsonLd } from "@/components/JsonLd";
import { copy } from "@/content/copy";
import { formatMoney } from "@/lib/money";
import { createPageMetadata, getAbsoluteUrl, getLocalizedPath, resolveLocale } from "@/lib/seo";
import { isShopifyConfigured, isStoreEnabled } from "@/lib/shopify/client";
import { getListing, getListings } from "@/lib/shopify/products";

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateStaticParams() {
  if (!isStoreEnabled) return [];
  return (await getListings("en")).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: rawLocale, slug } = await params;
  const locale = resolveLocale(rawLocale);
  const listing = isStoreEnabled ? await getListing(locale, slug) : null;
  if (!listing) return {};
  return createPageMetadata({
    title: `${listing.title} | BraveWear`,
    description: copy[locale].bravewear.purchaseNote,
    pathname: `/bravewear/products/${slug}`,
    locale,
    imagePath: listing.images[0]?.url,
    imageAlt: listing.title,
    noIndex: !isShopifyConfigured,
  });
}

// Product detail (Figma 871:447). One page per color.
export default async function Page({ params }: Props) {
  const { locale: rawLocale, slug } = await params;
  const locale = resolveLocale(rawLocale);
  setRequestLocale(locale);
  if (!isStoreEnabled) notFound();

  const listing = await getListing(locale, slug);
  if (!listing) notFound();

  const t = copy[locale].bravewear;
  const related = (await getListings(locale)).filter((l) => l.slug !== slug).slice(0, 4);

  return (
    <main className="pb-16 pt-10 lg:pt-[61px]">
      {isShopifyConfigured && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "Product",
            name: listing.title,
            image: listing.images.map((image) => image.url),
            ...(listing.color ? { color: listing.color } : {}),
            offers: {
              "@type": "Offer",
              url: getAbsoluteUrl(getLocalizedPath(locale, `/bravewear/products/${slug}`)),
              price: listing.price.amount,
              priceCurrency: listing.price.currencyCode,
              availability: `https://schema.org/${listing.available ? "InStock" : "OutOfStock"}`,
            },
          }}
        />
      )}
      <ShopContainer>
        <Breadcrumbs
          items={[
            { label: t.home, href: "/" },
            { label: "BraveWear", href: "/bravewear" },
            { label: listing.title },
          ]}
        />
        <div className="mt-4 grid gap-10 lg:grid-cols-[600fr_590fr] lg:gap-[70px]">
          <ProductGallery images={listing.images} title={listing.title} />
          <div>
            <h1 className="text-[32px] font-bold leading-[44px]">{listing.title}</h1>
            <p className="mt-1.5 text-2xl font-bold">{formatMoney(listing.price, locale)}</p>
            <hr className="my-5 border-[#ededed]" />
            <ProductForm listing={listing} />
            <p className="mt-6 text-[13px]">{t.purchaseNote}</p>
            {listing.descriptionHtml && (
              <>
                <hr className="my-5 border-[#ededed]" />
                <h2 className="font-bold">{t.details}</h2>
                {/* Written by store staff in Shopify admin. */}
                <div
                  className="mt-3 space-y-2 text-[13px] text-black/70 [&_ul]:list-disc [&_ul]:pl-5"
                  dangerouslySetInnerHTML={{ __html: listing.descriptionHtml }}
                />
              </>
            )}
            <hr className="my-5 border-[#ededed]" />
            <h2 className="font-bold">{t.shipping}</h2>
            <p className="mt-3 text-[13px] text-black/70">{t.shippingBody}</p>
          </div>
        </div>

        {related.length > 0 && (
          <section className="mt-20 lg:mt-[110px]">
            <h2 className="text-[28px] font-bold leading-10">{t.related}</h2>
            <div className={`mt-5 ${GRID}`}>
              {related.map((item) => (
                <ProductCard key={item.slug} listing={item} />
              ))}
            </div>
          </section>
        )}
      </ShopContainer>
    </main>
  );
}
