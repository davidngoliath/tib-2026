"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useLocale } from "next-intl";
import type { BraveWearCopy } from "@/content/copy";
import { cartStore } from "@/lib/cartStore";
import { formatMoney } from "@/lib/money";
import { createCheckout } from "@/lib/shopify/actions";
import type { ResolvedLine } from "./CartProvider";
import { QuantityStepper } from "./QuantityStepper";

// Cart drawer (Figma 871:589). Mounted only while open; same dialog behavior as
// the donate modal (focus trap, Escape, scroll lock, focus restored on close).
export function CartDrawer({
  t,
  lines,
  count,
  onClose,
}: {
  t: BraveWearCopy;
  lines: ResolvedLine[];
  count: number;
  onClose: () => void;
}) {
  const locale = useLocale();
  const panelRef = useRef<HTMLDivElement>(null);
  const [checkout, setCheckout] = useState<"idle" | "loading" | "unavailable" | "error">("idle");

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const panel = panelRef.current;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key !== "Tab" || !panel) return;
      const items = Array.from(
        panel.querySelectorAll<HTMLElement>("a[href], button:not([disabled])"),
      );
      const first = items[0];
      const last = items[items.length - 1];
      const inside = panel.contains(document.activeElement);
      if (e.shiftKey && (!inside || document.activeElement === first)) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && (!inside || document.activeElement === last)) {
        e.preventDefault();
        first?.focus();
      }
    };

    // Back button from Shopify can restore this page mid-"redirecting".
    const onPageShow = (e: PageTransitionEvent) => {
      if (e.persisted) setCheckout("idle");
    };

    document.addEventListener("keydown", onKey);
    window.addEventListener("pageshow", onPageShow);
    document.body.style.overflow = "hidden";
    panel?.querySelector<HTMLElement>("button")?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("pageshow", onPageShow);
      document.body.style.overflow = "";
      if (opener?.isConnected) opener.focus();
    };
  }, [onClose]);

  const currencyCode = lines[0]?.price.currencyCode ?? "USD";
  const subtotal = lines.reduce((sum, l) => sum + Number(l.price.amount) * l.quantity, 0);
  const hasSoldOut = lines.some((l) => !l.available);

  async function startCheckout() {
    setCheckout("loading");
    try {
      const result = await createCheckout(
        lines.map(({ variantId, quantity }) => ({ variantId, quantity })),
        locale,
      );
      if (result.status === "ok") {
        cartStore.setCheckoutId(result.cartId);
        window.location.assign(result.url);
        return;
      }
      setCheckout(result.status);
    } catch {
      setCheckout("error");
    }
  }

  return (
    <div className="fixed inset-0 z-[200]">
      <div aria-hidden onClick={onClose} className="absolute inset-0 bg-ink/40" />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={t.yourCart}
        className="animate-drawer-in absolute inset-y-0 right-0 flex w-full max-w-[440px] flex-col overflow-y-auto overscroll-contain bg-paper px-6 py-8 text-ink sm:px-10"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-[22px] font-bold">
            {t.yourCart} ({count})
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeCart}
            className="-mr-2 flex h-10 w-10 items-center justify-center text-lg font-bold transition-opacity hover:opacity-60"
          >
            ✕
          </button>
        </div>

        {lines.length === 0 ? (
          <p className="mt-8">{t.cartEmpty}</p>
        ) : (
          <>
            <ul className="mt-5">
              {lines.map((line) => (
                <li key={line.variantId} className="flex gap-5 border-b border-[#ededed] py-5 first:pt-0">
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-[10px] bg-cream">
                    {line.image && (
                      <Image src={line.image.url} alt="" fill sizes="80px" className="object-cover" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex justify-between gap-3">
                      <p className="text-[15px] font-bold leading-snug">{line.title}</p>
                      <p className="text-sm font-bold">
                        {formatMoney(
                          {
                            amount: String(Number(line.price.amount) * line.quantity),
                            currencyCode: line.price.currencyCode,
                          },
                          locale,
                        )}
                      </p>
                    </div>
                    {line.options && <p className="text-xs text-black/60">{line.options}</p>}
                    <div className="mt-2 flex items-center justify-between">
                      <QuantityStepper
                        small
                        t={t}
                        quantity={line.quantity}
                        onChange={(quantity) => cartStore.setQuantity(line.variantId, quantity)}
                      />
                      <button
                        type="button"
                        aria-label={`${t.remove}: ${line.title}, ${line.options}`}
                        onClick={() => {
                          cartStore.setQuantity(line.variantId, 0);
                          panelRef.current?.querySelector<HTMLElement>("button")?.focus();
                        }}
                        className="text-xs text-black/60 underline-offset-2 hover:text-ink hover:underline"
                      >
                        {t.remove}
                      </button>
                    </div>
                    {!line.available && (
                      <p className="mt-2 text-xs font-bold text-red-700">{t.soldOutInCart}</p>
                    )}
                  </div>
                </li>
              ))}
            </ul>

            <div className="mt-8 flex justify-between font-bold">
              <p>{t.subtotal}</p>
              <p>{formatMoney({ amount: String(subtotal), currencyCode }, locale)}</p>
            </div>
            <p className="mt-2 text-xs text-black/60">{t.cartNote}</p>

            <button
              type="button"
              onClick={startCheckout}
              disabled={checkout === "loading" || hasSoldOut}
              className="mt-7 h-14 w-full shrink-0 rounded-[10px] bg-ink text-sm font-bold text-cream transition-colors hover:bg-brand-blue hover:text-ink disabled:pointer-events-none disabled:opacity-50"
            >
              {checkout === "loading" ? t.checkoutLoading : t.checkout}
            </button>
            <p role="status" className="mt-3 text-center text-sm empty:hidden">
              {checkout === "unavailable" && t.checkoutUnavailable}
              {checkout === "error" && t.checkoutError}
            </p>
          </>
        )}

        <button
          type="button"
          onClick={onClose}
          className="mt-4 self-center py-1 text-[13px] font-bold hover:underline"
        >
          {t.continueShopping}
        </button>
      </div>
    </div>
  );
}
