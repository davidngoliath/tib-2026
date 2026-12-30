// Normalized storefront types. The live Shopify data and the sample catalog
// both resolve to these, so pages never know which one they're rendering.
export type Money = { amount: string; currencyCode: string };

export type ProductImage = {
  url: string;
  altText: string | null;
  width: number | null;
  height: number | null;
};

export type ProductVariant = {
  id: string;
  color: string | null;
  size: string | null;
  price: Money;
  available: boolean;
  image: ProductImage | null;
};

export type Product = {
  id: string;
  handle: string;
  title: string;
  descriptionHtml: string;
  productType: string;
  images: ProductImage[];
  variants: ProductVariant[];
};

// One card / product page per color (the design shows Black and Tan separately,
// but in Shopify they're variants of a single product).
export type Listing = {
  slug: string;
  productId: string;
  title: string;
  color: string | null;
  colorLabel: string | null;
  productType: string;
  descriptionHtml: string;
  price: Money;
  available: boolean;
  images: ProductImage[];
  variants: ProductVariant[];
  siblings: { slug: string; color: string; colorLabel: string }[];
};

// Flat lookup the cart uses to resolve stored variant ids to current details.
export type CartItemInfo = {
  title: string;
  options: string;
  price: Money;
  image: ProductImage | null;
  available: boolean;
  slug: string;
};
export type CartCatalog = Record<string, CartItemInfo>;

export type CartLine = { variantId: string; quantity: number };
export const MAX_QUANTITY = 20;
