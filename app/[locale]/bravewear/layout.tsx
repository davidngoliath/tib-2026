import { setRequestLocale } from "next-intl/server";
import { CartProvider } from "@/components/bravewear/CartProvider";
import { Footer } from "@/components/Footer";
import { copy } from "@/content/copy";
import { resolveLocale } from "@/lib/seo";
import { isStoreEnabled } from "@/lib/shopify/client";
import { getCartCatalog } from "@/lib/shopify/products";

// Pink shell shared by the store pages; tucks up behind the sticky nav.
export default async function BraveWearLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const locale = resolveLocale((await params).locale);
  setRequestLocale(locale);

  return (
    <div className="-mt-[90px] flex flex-1 flex-col bg-brand-pink pt-[90px] lg:-mt-[119px] lg:pt-[119px]">
      {isStoreEnabled ? (
        <CartProvider t={copy[locale].bravewear} catalog={await getCartCatalog(locale)}>
          {children}
        </CartProvider>
      ) : (
        children
      )}
      <Footer />
    </div>
  );
}
