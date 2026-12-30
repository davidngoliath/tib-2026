"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import type { BraveWearCopy } from "@/content/copy";
import { cartStore } from "@/lib/cartStore";
import { isCheckoutComplete } from "@/lib/shopify/actions";
import type { CartCatalog, CartItemInfo } from "@/lib/shopify/types";
import { CartDrawer } from "./CartDrawer";

export type ResolvedLine = CartItemInfo & { variantId: string; quantity: number };

type CartContextValue = {
  t: BraveWearCopy;
  addToCart: (variantId: string, quantity?: number) => void;
  // Remembered while browsing, so switching color keeps the chosen size.
  size: string | null;
  setSize: (size: string) => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function useCart() {
  const value = useContext(CartContext);
  if (!value) throw new Error("useCart must be used inside CartProvider");
  return value;
}

// Wraps every /bravewear page: cart state, the drawer, and a floating cart
// button (the design has no other way back into the cart).
export function CartProvider({
  t,
  catalog,
  children,
}: {
  t: BraveWearCopy;
  catalog: CartCatalog;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [size, setSize] = useState<string | null>(null);
  const stored = useSyncExternalStore(
    cartStore.subscribe,
    cartStore.getSnapshot,
    cartStore.getServerSnapshot,
  );

  // Items no longer in the catalog (e.g. unpublished) drop out of the cart.
  const lines = useMemo<ResolvedLine[]>(
    () => stored.flatMap((l) => (catalog[l.variantId] ? [{ ...catalog[l.variantId], ...l }] : [])),
    [stored, catalog],
  );
  const count = lines.reduce((sum, l) => sum + l.quantity, 0);

  // Empty the cart when the shopper returns after completing their order.
  useEffect(() => {
    const checkoutId = cartStore.getCheckoutId();
    if (!checkoutId) return;
    isCheckoutComplete(checkoutId).then(
      (complete) => {
        if (complete && cartStore.getCheckoutId() === checkoutId) cartStore.clear();
      },
      () => {},
    );
  }, []);

  const addToCart = useCallback((variantId: string, quantity = 1) => {
    cartStore.add(variantId, quantity);
    setOpen(true);
  }, []);
  const close = useCallback(() => setOpen(false), []);

  const value = useMemo(() => ({ t, addToCart, size, setSize }), [t, addToCart, size]);

  return (
    <CartContext.Provider value={value}>
      {children}
      {count > 0 && !open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-haspopup="dialog"
          className="fixed bottom-6 right-6 z-[170] flex h-14 items-center gap-2 rounded-[20px] bg-ink px-6 text-sm font-bold text-paper shadow-lg transition-colors hover:bg-brand-blue hover:text-ink lg:right-[60px]"
        >
          {t.cart} ({count})
        </button>
      )}
      {open && <CartDrawer t={t} lines={lines} count={count} onClose={close} />}
    </CartContext.Provider>
  );
}
