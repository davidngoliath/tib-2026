"use client";

import { useState } from "react";
import { useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import { formatMoney } from "@/lib/money";
import type { Listing } from "@/lib/shopify/types";
import { useCart } from "./CartProvider";
import { QuantityStepper } from "./QuantityStepper";

// Swatch fills for Shopify color names; unknown colors show as a text pill.
const SWATCHES: Record<string, string> = { Black: "#000000", Tan: "#d5b999" };

// Color / size / quantity / add to cart (Figma 871:467–494). Each color is its
// own page, so swatches are links.
export function ProductForm({ listing }: { listing: Listing }) {
  const { t, addToCart, size, setSize } = useCart();
  const locale = useLocale();
  const [quantity, setQuantity] = useState(1);
  const [showSizeError, setShowSizeError] = useState(false);

  const hasSizes = listing.variants.some((v) => v.size);
  const selected = hasSizes
    ? listing.variants.find((v) => v.size === size && v.available)
    : listing.variants[0];
  const price = selected?.price ?? listing.price;
  const total = { ...price, amount: String(Number(price.amount) * quantity) };

  return (
    <div>
      {listing.siblings.length > 0 && (
        <div>
          <p className="text-sm font-bold leading-6">
            {t.color}: {listing.colorLabel}
          </p>
          <ul className="mt-1.5 flex flex-wrap gap-3">
            {listing.siblings.map((sibling) => {
              const current = sibling.slug === listing.slug;
              const fill = SWATCHES[sibling.color];
              return (
                <li key={sibling.slug}>
                  <Link
                    href={`/bravewear/products/${sibling.slug}`}
                    scroll={false}
                    aria-label={sibling.colorLabel}
                    aria-current={current ? "true" : undefined}
                    style={fill ? { backgroundColor: fill } : undefined}
                    className={`flex h-8 items-center justify-center rounded-full outline-offset-2 ${
                      fill ? "w-8" : "border border-ink bg-paper px-4 text-sm font-bold"
                    } ${current ? "outline-2 outline-ink" : "hover:outline-2 hover:outline-black/30"}`}
                  >
                    {fill ? null : sibling.colorLabel}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {hasSizes && (
        <fieldset className="mt-6">
          <legend className="text-sm font-bold leading-6">
            {t.size}
            {selected?.size ? `: ${selected.size}` : ""}
          </legend>
          <div className="mt-1.5 flex flex-wrap gap-2.5">
            {listing.variants.map((variant) => {
              const active = variant.id === selected?.id;
              return (
                <button
                  key={variant.id}
                  type="button"
                  aria-pressed={active}
                  disabled={!variant.available}
                  onClick={() => {
                    if (variant.size) setSize(variant.size);
                    setShowSizeError(false);
                  }}
                  className={`h-10 min-w-14 rounded-[20px] border border-ink px-3 text-sm font-bold transition-colors disabled:pointer-events-none disabled:line-through disabled:opacity-40 ${
                    active ? "bg-ink text-cream" : "bg-paper hover:bg-ink hover:text-cream"
                  }`}
                >
                  {variant.size}
                </button>
              );
            })}
          </div>
          <p role="alert" className="mt-2 text-sm font-bold text-red-800 empty:hidden">
            {showSizeError ? t.selectSize : null}
          </p>
        </fieldset>
      )}

      <div className="mt-5">
        <p className="mb-1.5 text-sm font-bold leading-6">{t.quantity}</p>
        <QuantityStepper t={t} quantity={quantity} onChange={setQuantity} />
      </div>

      <button
        type="button"
        disabled={!listing.available}
        onClick={() => {
          if (!selected) {
            setShowSizeError(true);
            return;
          }
          addToCart(selected.id, quantity);
        }}
        className="mt-[26px] h-14 w-full rounded-[10px] bg-ink text-sm font-bold text-cream transition-colors hover:bg-black/50 disabled:pointer-events-none disabled:opacity-50"
      >
        {listing.available ? `${t.addToCart} — ${formatMoney(total, locale)}` : t.soldOut}
      </button>
    </div>
  );
}
