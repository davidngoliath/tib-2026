"use server";

import { isShopifyConfigured, storefront } from "./client";
import { MAX_QUANTITY, type CartLine } from "./types";

export type CheckoutResult =
  | { status: "ok"; url: string; cartId: string }
  | { status: "unavailable" } // running on sample products
  | { status: "error" };

const VARIANT_ID = /^gid:\/\/shopify\/ProductVariant\/\d+$/;

// Callable by anyone via POST, so re-validate everything the browser sends.
// Prices are never accepted: Shopify prices the cart itself.
function parseLines(input: unknown): CartLine[] | null {
  if (!Array.isArray(input) || input.length === 0 || input.length > 50) return null;
  const lines: CartLine[] = [];
  for (const line of input) {
    const { variantId, quantity } = (line ?? {}) as Partial<CartLine>;
    if (typeof variantId !== "string" || !VARIANT_ID.test(variantId)) return null;
    if (!Number.isInteger(quantity) || quantity! < 1 || quantity! > MAX_QUANTITY) return null;
    lines.push({ variantId, quantity: quantity! });
  }
  return lines;
}

export async function createCheckout(
  input: CartLine[],
  locale: string,
): Promise<CheckoutResult> {
  if (!isShopifyConfigured) return { status: "unavailable" };
  const lines = parseLines(input);
  if (!lines) return { status: "error" };

  try {
    const { cartCreate } = await storefront<{
      cartCreate: {
        cart: { id: string; checkoutUrl: string } | null;
        userErrors: { message: string }[];
        warnings: { code: string; message: string }[];
      };
    }>(
      `mutation Checkout($lines: [CartLineInput!]!, $language: LanguageCode!)
        @inContext(language: $language) {
        cartCreate(input: { lines: $lines }) {
          cart { id checkoutUrl }
          userErrors { message }
          warnings { code message }
        }
      }`,
      {
        lines: lines.map((l) => ({ merchandiseId: l.variantId, quantity: l.quantity })),
        language: locale === "es" ? "ES" : "EN",
      },
      "no-store",
    );
    // Warnings mean Shopify changed the cart (e.g. not enough stock).
    if (!cartCreate.cart || cartCreate.userErrors.length || cartCreate.warnings.length) {
      console.error("Shopify cartCreate rejected", cartCreate.userErrors, cartCreate.warnings);
      return { status: "error" };
    }
    return { status: "ok", url: cartCreate.cart.checkoutUrl, cartId: cartCreate.cart.id };
  } catch (error) {
    console.error(error);
    return { status: "error" };
  }
}

// Shopify deletes a cart once its order is placed, so a missing cart means the
// local one can be emptied. Any failure counts as "not completed".
export async function isCheckoutComplete(cartId: string): Promise<boolean> {
  if (!isShopifyConfigured || typeof cartId !== "string" || cartId.length > 300) return false;
  try {
    const { cart } = await storefront<{ cart: { id: string } | null }>(
      `query CartStatus($id: ID!) { cart(id: $id) { id } }`,
      { id: cartId },
      "no-store",
    );
    return cart === null;
  } catch {
    return false;
  }
}
