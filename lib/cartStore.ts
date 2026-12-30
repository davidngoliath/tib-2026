import { MAX_QUANTITY, type CartLine } from "@/lib/shopify/types";

// Browser cart: variant ids + quantities in localStorage, shared across tabs.
// Titles and prices are looked up from the catalog, so they never go stale.
const KEY = "bravewear-cart";
const CHECKOUT_KEY = "bravewear-checkout";
const EMPTY: CartLine[] = [];
const listeners = new Set<() => void>();
let cached: { raw: string | null; lines: CartLine[] } = { raw: null, lines: EMPTY };
// Fallback when localStorage is blocked: the cart lasts until the page closes.
let memory: string | null = null;

function readRaw() {
  try {
    return window.localStorage.getItem(KEY) ?? memory;
  } catch {
    return memory;
  }
}

function parse(raw: string | null): CartLine[] {
  if (!raw) return EMPTY;
  try {
    const value: unknown = JSON.parse(raw);
    if (!Array.isArray(value)) return EMPTY;
    return value.filter(
      (l): l is CartLine =>
        typeof l?.variantId === "string" &&
        Number.isInteger(l.quantity) &&
        l.quantity >= 1 &&
        l.quantity <= MAX_QUANTITY,
    );
  } catch {
    return EMPTY;
  }
}

function write(lines: CartLine[]) {
  memory = lines.length ? JSON.stringify(lines) : null;
  try {
    if (memory) window.localStorage.setItem(KEY, memory);
    else window.localStorage.removeItem(KEY);
  } catch {
    // Keep the in-memory copy.
  }
  // An edited cart no longer matches the one sent to checkout, so finishing
  // that old order must not empty this one.
  cartStore.setCheckoutId(null);
  listeners.forEach((listener) => listener());
}

export const cartStore = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    const onStorage = (e: StorageEvent) => {
      if (e.key !== KEY && e.key !== null) return;
      memory = null;
      listener();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", onStorage);
    };
  },
  getSnapshot() {
    const raw = readRaw();
    if (raw !== cached.raw) cached = { raw, lines: parse(raw) };
    return cached.lines;
  },
  getServerSnapshot: () => EMPTY,
  add(variantId: string, quantity: number) {
    const lines = cartStore.getSnapshot();
    const existing = lines.find((l) => l.variantId === variantId);
    if (existing) cartStore.setQuantity(variantId, existing.quantity + quantity);
    else write([...lines, { variantId, quantity: Math.min(quantity, MAX_QUANTITY) }]);
  },
  setQuantity(variantId: string, quantity: number) {
    write(
      cartStore
        .getSnapshot()
        .map((l) =>
          l.variantId === variantId ? { ...l, quantity: Math.min(quantity, MAX_QUANTITY) } : l,
        )
        .filter((l) => l.quantity > 0),
    );
  },
  clear() {
    write([]);
  },
  // The Shopify cart created at checkout, kept to detect a finished order.
  getCheckoutId() {
    try {
      return window.localStorage.getItem(CHECKOUT_KEY);
    } catch {
      return null;
    }
  },
  setCheckoutId(id: string | null) {
    try {
      if (id) window.localStorage.setItem(CHECKOUT_KEY, id);
      else window.localStorage.removeItem(CHECKOUT_KEY);
    } catch {
      // Not critical.
    }
  },
};
