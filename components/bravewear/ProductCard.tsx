"use client";

import { useState } from "react";
import Image from "next/image";
import { useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import { formatMoney } from "@/lib/money";
import type { Listing } from "@/lib/shopify/types";
import { useCart } from "./CartProvider";

// Product card (Figma 867:416). "Add to Cart" first asks for a size, so nobody
// ends up with one they didn't choose.
export function ProductCard({ listing }: { listing: Listing }) {
  const { t, addToCart } = useCart();
  const locale = useLocale();
  const [choosing, setChoosing] = useState(false);
  const needsSize = listing.variants.length > 1;
  const image = listing.images[0];

  return (
    <article className="relative flex flex-col rounded-[16px] border border-[#ededed] bg-paper p-[15px]">
      <div className="relative aspect-square overflow-hidden rounded-[12px] bg-cream">
        {image && (
          <Image
            src={image.url}
            alt=""
            fill
            sizes="(min-width: 1024px) 300px, (min-width: 480px) 50vw, 100vw"
            className="object-cover"
          />
        )}
      </div>
      <h3 className="mt-2 font-bold leading-6">
        {/* Stretched link: the whole card opens the product. */}
        <Link href={`/bravewear/products/${listing.slug}`} className="after:absolute after:inset-0 after:rounded-[16px] hover:underline">
          {listing.title}
        </Link>
      </h3>
      <p className="text-sm leading-5">{formatMoney(listing.price, locale)}</p>

      <div className="relative mt-2 min-h-[70px]">
        {choosing ? (
          <fieldset>
            <legend className="mb-2 text-xs font-bold">{t.selectSize}</legend>
            <div className="flex flex-wrap gap-1.5">
              {listing.variants.map((variant, i) => (
                <button
                  key={variant.id}
                  type="button"
                  autoFocus={i === 0}
                  disabled={!variant.available}
                  onClick={() => {
                    setChoosing(false);
                    addToCart(variant.id);
                  }}
                  className="h-10 min-w-11 flex-1 rounded-[20px] border border-ink bg-paper text-sm font-bold transition-colors hover:bg-ink hover:text-cream disabled:pointer-events-none disabled:line-through disabled:opacity-40"
                >
                  {variant.size ?? listing.title}
                </button>
              ))}
            </div>
          </fieldset>
        ) : (
          <button
            type="button"
            disabled={!listing.available}
            aria-label={`${listing.available ? t.addToCart : t.soldOut}: ${listing.title}`}
            onClick={() => (needsSize ? setChoosing(true) : addToCart(listing.variants[0].id))}
            className="h-10 w-full rounded-[10px] bg-ink text-sm font-bold text-cream transition-colors hover:bg-black/50 disabled:pointer-events-none disabled:opacity-50"
          >
            {listing.available ? t.addToCart : t.soldOut}
          </button>
        )}
      </div>
    </article>
  );
}
