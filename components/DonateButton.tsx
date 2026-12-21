"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Script from "next/script";
import { useLocale } from "next-intl";
import { BASE, VARIANTS, type ButtonVariant } from "./Button";

// Donate pill that opens the Donorbox campaign in a modal (same shell as the
// WatchNow video modal: backdrop, ✕, Escape, body scroll lock).
const DONORBOX_EMBED = "https://donorbox.org/embed/brave-camp-2026-donations?";

export function DonateButton({
  label,
  variant = "donate",
}: {
  label: string;
  variant?: ButtonVariant;
}) {
  const [open, setOpen] = useState(false);
  const locale = useLocale();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const trigger = triggerRef.current;
    const dialog = dialogRef.current;
    const focusables = () =>
      Array.from(
        dialog?.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])',
        ) ?? [],
      );

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        return;
      }
      if (e.key !== "Tab") return;
      const items = focusables();
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    focusables()[0]?.focus();

    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      trigger?.focus();
    };
  }, [open]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        className={`${BASE} ${VARIANTS[variant]}`}
      >
        {label}
      </button>

      {/* Portaled to <body> — the nav capsule's backdrop-blur is a containing
          block that would otherwise trap this fixed overlay. */}
      {open &&
        createPortal(
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label={label}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-[200] flex items-center justify-center bg-ink/80 p-6"
          >
            {/* Cream card shell hugging the form's natural 500px width, so the
                white form body fills it edge-to-edge under a cream title bar —
                no uneven cream frame around the iframe. */}
            <div
              className="flex max-h-[90vh] w-full max-w-[430px] flex-col overflow-hidden rounded-card bg-cream"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-4 px-5 py-4">
                <Image
                  src="/images/tib-logo.svg"
                  alt="Today, I'm Brave"
                  width={82}
                  height={48}
                  className="h-10 w-auto"
                />
                <p className="ml-auto text-[22px] font-bold tracking-[-0.66px]">{label}</p>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label={locale === "es" ? "Cerrar formulario de donación" : "Close donation form"}
                  className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-ink text-lg font-bold leading-none text-cream transition-colors hover:bg-brand-pink hover:text-ink"
                >
                  ✕
                </button>
              </div>
              {/* widget.js auto-resizes the iframe to the form's height. */}
              <Script src="https://donorbox.org/widget.js" strategy="lazyOnload" />
              <div className="flex min-h-0 flex-1 justify-center overflow-y-auto bg-paper">
                <iframe
                  src={DONORBOX_EMBED}
                  name="donorbox"
                  title={label}
                  allow="payment"
                  referrerPolicy="strict-origin-when-cross-origin"
                  sandbox="allow-forms allow-modals allow-popups allow-popups-to-escape-sandbox allow-same-origin allow-scripts allow-top-navigation-by-user-activation"
                  className="mx-auto h-[min(780px,72vh)] w-full bg-paper"
                  scrolling="yes"
                />
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
