"use client";

import { useState } from "react";
import type { Listing } from "@/lib/shopify/types";
import { useCart } from "./CartProvider";
import { ProductCard } from "./ProductCard";
import { GRID } from "./ShopContainer";

type Sort = "featured" | "priceAsc" | "priceDesc" | "name";

const SORTERS: Record<Sort, ((a: Listing, b: Listing) => number) | null> = {
  featured: null, // catalog order
  priceAsc: (a, b) => Number(a.price.amount) - Number(b.price.amount),
  priceDesc: (a, b) => Number(b.price.amount) - Number(a.price.amount),
  name: (a, b) => a.title.localeCompare(b.title),
};

// Filter/sort bar + product grid (Figma 867:528).
export function ShopGrid({ listings }: { listings: Listing[] }) {
  const { t } = useCart();
  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState<Sort>("featured");

  if (listings.length === 0) return <p className="mt-10 text-body">{t.empty}</p>;

  const types = [...new Set(listings.map((l) => l.productType).filter(Boolean))];
  const colors = [...new Map(listings.flatMap((l) => (l.color ? [[l.color, l.colorLabel ?? l.color] as const] : [])))];

  const visible = listings.filter(
    (l) => filter === "all" || filter === `type:${l.productType}` || filter === `color:${l.color}`,
  );
  const sorter = SORTERS[sort];
  if (sorter) visible.sort(sorter);

  const select = "min-w-0 cursor-pointer bg-transparent py-2 font-bold";
  return (
    <>
      <div className="mt-10 flex min-h-[70px] flex-wrap items-center justify-between gap-x-6 rounded-[14px] bg-cream px-5 py-2 font-bold lg:px-[30px]">
        <label className="flex items-center gap-1">
          {t.filter}:
          <select value={filter} onChange={(e) => setFilter(e.target.value)} className={select}>
            <option value="all">{t.filterAll}</option>
            {types.length > 1 && (
              <optgroup label={t.filterType}>
                {types.map((type) => (
                  <option key={type} value={`type:${type}`}>
                    {t.types[type] ?? type}
                  </option>
                ))}
              </optgroup>
            )}
            <optgroup label={t.filterColor}>
              {colors.map(([color, label]) => (
                <option key={color} value={`color:${color}`}>
                  {label}
                </option>
              ))}
            </optgroup>
          </select>
        </label>
        <label className="flex items-center gap-1">
          {t.sort}:
          <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className={select}>
            <option value="featured">{t.sortFeatured}</option>
            <option value="priceAsc">{t.sortPriceAsc}</option>
            <option value="priceDesc">{t.sortPriceDesc}</option>
            <option value="name">{t.sortName}</option>
          </select>
        </label>
      </div>
      <div className={`mt-[50px] ${GRID}`}>
        {visible.map((listing) => (
          <ProductCard key={listing.slug} listing={listing} />
        ))}
      </div>
    </>
  );
}
