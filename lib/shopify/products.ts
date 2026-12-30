import "server-only";
import { cache } from "react";
import { copy } from "@/content/copy";
import type { Locale } from "@/i18n/routing";
import { isShopifyConfigured, storefront } from "./client";
import { sampleProducts } from "./sample";
import type { CartCatalog, Listing, Money, Product, ProductImage } from "./types";

const PRODUCTS_QUERY = `
  query Products($language: LanguageCode!) @inContext(language: $language) {
    products(first: 50, sortKey: CREATED_AT, reverse: true) {
      nodes {
        id handle title descriptionHtml productType
        images(first: 20) { nodes { url altText width height } }
        variants(first: 100) {
          nodes {
            id availableForSale
            selectedOptions { name value }
            price { amount currencyCode }
            image { url altText width height }
          }
        }
      }
    }
  }
`;

type ProductsResponse = {
  products: {
    nodes: {
      id: string;
      handle: string;
      title: string;
      descriptionHtml: string;
      productType: string;
      images: { nodes: ProductImage[] };
      variants: {
        nodes: {
          id: string;
          availableForSale: boolean;
          selectedOptions: { name: string; value: string }[];
          price: Money;
          image: ProductImage | null;
        }[];
      };
    }[];
  };
};

const REVALIDATE_SECONDS = 300;

async function fetchProducts(language: "EN" | "ES"): Promise<Product[]> {
  const data = await storefront<ProductsResponse>(
    PRODUCTS_QUERY,
    { language },
    { revalidate: REVALIDATE_SECONDS },
  );
  return data.products.nodes.map((node) => ({
    ...node,
    images: node.images.nodes,
    variants: node.variants.nodes.map((variant) => {
      const option = (pattern: RegExp) =>
        variant.selectedOptions.find((o) => pattern.test(o.name))?.value ?? null;
      return {
        id: variant.id,
        color: option(/^colou?r$/i),
        size: option(/^size$/i),
        price: variant.price,
        available: variant.availableForSale,
        image: variant.image,
      };
    }),
  }));
}

// Options are always read in English so slugs match across locales; only the
// title and description come from Shopify's Spanish translations (if any).
const getProducts = cache(async (locale: Locale): Promise<Product[]> => {
  if (!isShopifyConfigured) return sampleProducts;
  const products = await fetchProducts("EN");
  if (locale === "en") return products;
  const translated = new Map((await fetchProducts("ES")).map((p) => [p.id, p]));
  return products.map((product) => {
    const es = translated.get(product.id);
    return es ? { ...product, title: es.title, descriptionHtml: es.descriptionHtml } : product;
  });
});

const slugify = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

// A color's gallery: its variant image, then the product images whose alt text
// names that color. Images that name no color are shared by every color.
function imagesForColor(product: Product, color: string, colors: string[]) {
  const mentions = (image: ProductImage, name: string) =>
    new RegExp(`(^|[^a-z])${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^a-z]|$)`, "i").test(
      image.altText ?? "",
    );
  const own = product.variants.find((v) => v.color === color && v.image)?.image;
  const otherVariantUrls = new Set(
    product.variants.filter((v) => v.color !== color && v.image).map((v) => v.image!.url),
  );
  const rest = product.images.filter((image) => {
    if (image.url === own?.url) return false;
    if (mentions(image, color)) return true;
    return !otherVariantUrls.has(image.url) && !colors.some((other) => mentions(image, other));
  });
  return own ? [own, ...rest] : rest;
}

export const getListings = cache(async (locale: Locale): Promise<Listing[]> => {
  const products = await getProducts(locale);
  const colorNames = copy[locale].bravewear.colors;

  return products.flatMap((product): Listing[] => {
    const colors = [
      ...new Set(product.variants.flatMap((v) => (v.color ? [v.color] : []))),
    ];
    const siblings = colors.map((color) => ({
      slug: `${product.handle}-${slugify(color)}`,
      color,
      colorLabel: colorNames[color] ?? color,
    }));
    const base = {
      productId: product.id,
      productType: product.productType,
      descriptionHtml: product.descriptionHtml,
      siblings,
    };

    if (colors.length === 0) {
      if (product.variants.length === 0) return [];
      return [
        {
          ...base,
          slug: product.handle,
          title: product.title,
          color: null,
          colorLabel: null,
          price: product.variants[0].price,
          available: product.variants.some((v) => v.available),
          images: product.images,
          variants: product.variants,
        },
      ];
    }

    return siblings.map(({ slug, color, colorLabel }) => {
      const variants = product.variants.filter((v) => v.color === color);
      return {
        ...base,
        slug,
        title: `${product.title} – ${colorLabel}`,
        color,
        colorLabel,
        price: variants[0].price,
        available: variants.some((v) => v.available),
        images: imagesForColor(product, color, colors),
        variants,
      };
    });
  });
});

export async function getListing(locale: Locale, slug: string) {
  return (await getListings(locale)).find((listing) => listing.slug === slug) ?? null;
}

export async function getCartCatalog(locale: Locale): Promise<CartCatalog> {
  const listings = await getListings(locale);
  return Object.fromEntries(
    listings.flatMap((listing) =>
      listing.variants.map((variant) => [
        variant.id,
        {
          title: listing.title,
          options: [listing.colorLabel, variant.size].filter(Boolean).join(" / "),
          price: variant.price,
          image: listing.images[0] ?? null,
          available: variant.available,
          slug: listing.slug,
        },
      ]),
    ),
  );
}
