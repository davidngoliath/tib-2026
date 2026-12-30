"use client";

import { useState } from "react";
import Image from "next/image";
import type { ProductImage } from "@/lib/shopify/types";
import { useCart } from "./CartProvider";

export function ProductGallery({ images, title }: { images: ProductImage[]; title: string }) {
  const { t } = useCart();
  const [index, setIndex] = useState(0);
  const main = images[index];

  return (
    <div>
      <div className="relative aspect-square overflow-hidden rounded-[20px] bg-cream">
        {main && (
          <Image
            src={main.url}
            alt={main.altText || title}
            fill
            preload={index === 0}
            sizes="(min-width: 1024px) 600px, 100vw"
            className="object-cover"
          />
        )}
      </div>
      {images.length > 1 && (
        <div className="mt-5 grid grid-cols-4 gap-3 sm:gap-5">
          {images.map((image, i) => (
            <button
              key={image.url}
              type="button"
              aria-label={t.showImage.replace("{n}", String(i + 1))}
              aria-pressed={i === index}
              onClick={() => setIndex(i)}
              className={`relative aspect-square overflow-hidden rounded-[12px] outline-offset-2 transition-opacity hover:opacity-80 ${
                i === index ? "outline-2 outline-ink" : ""
              }`}
            >
              <Image src={image.url} alt="" fill sizes="140px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
