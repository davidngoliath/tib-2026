import "server-only";

// Storefront API config. Both values are required for live products/checkout.
const API_VERSION = "2026-10";
const domain = process.env.SHOPIFY_STORE_DOMAIN?.replace(/^https?:\/\//, "").replace(/\/+$/, "");
const token = process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN;

export const isShopifyConfigured = Boolean(domain && token);

// Without Shopify, the store runs on sample products. Never show those on the
// public site: production falls back to "Coming Soon" until it's configured.
export const isStoreEnabled =
  isShopifyConfigured ||
  process.env.NODE_ENV !== "production" ||
  process.env.VERCEL_ENV === "preview" ||
  process.env.BRAVEWEAR_SAMPLE_STORE === "1";

export async function storefront<T>(
  query: string,
  variables: Record<string, unknown>,
  cache: { revalidate: number } | "no-store",
): Promise<T> {
  if (!domain || !token) throw new Error("Shopify is not configured");

  const response = await fetch(`https://${domain}/api/${API_VERSION}/graphql.json`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Shopify-Storefront-Access-Token": token,
    },
    body: JSON.stringify({ query, variables }),
    signal: AbortSignal.timeout(10_000),
    ...(cache === "no-store"
      ? { cache: "no-store" as const }
      : { next: { revalidate: cache.revalidate, tags: ["shopify"] } }),
  });
  if (!response.ok) throw new Error(`Shopify request failed (${response.status})`);

  const json = (await response.json()) as { data?: T; errors?: { message: string }[] };
  if (json.errors?.length || !json.data) {
    throw new Error(`Shopify query failed: ${json.errors?.map((e) => e.message).join("; ")}`);
  }
  return json.data;
}
