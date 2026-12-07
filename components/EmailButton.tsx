"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLocale } from "next-intl";
import { BASE, VARIANTS, type ButtonVariant } from "./Button";

const MODAL_COPY = {
  en: {
    defaultTitle: "Contact Us",
    subtitle: "Reach our team directly by email:",
    copy: "Copy Email",
    copied: "Copied!",
    openApp: "Open Email App",
    closeLabel: "Close contact dialog",
  },
  es: {
    defaultTitle: "Contáctanos",
    subtitle: "Comunícate directamente con nuestro equipo por correo:",
    copy: "Copiar correo",
    copied: "¡Copiado!",
    openApp: "Abrir correo",
    closeLabel: "Cerrar ventana de contacto",
  },
} as const;

function extractEmail(href: string) {
  return href.replace(/^mailto:/i, "").split("?")[0];
}

export function EmailButton({
  href,
  variant,
  className = "",
  modalTitle,
  children,
}: {
  href: string;
  variant: ButtonVariant;
  className?: string;
  modalTitle?: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const locale = useLocale();
  const t = locale === "es" ? MODAL_COPY.es : MODAL_COPY.en;
  const triggerRef = useRef<HTMLAnchorElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const email = extractEmail(href);
  const title = modalTitle ?? (typeof children === "string" ? children : t.defaultTitle);

  useEffect(() => {
    if (!open) return;

    const trigger = triggerRef.current;
    const dialog = dialogRef.current;
    const focusables = () =>
      Array.from(
        dialog?.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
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
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
        copyTimerRef.current = null;
      }
      setCopied(false);
      trigger?.focus();
    };
  }, [open]);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked — email text remains selectable in the modal.
    }
  }

  return (
    <>
      <a
        ref={triggerRef}
        href={href}
        aria-haspopup="dialog"
        onClick={(e) => {
          e.preventDefault();
          setOpen(true);
        }}
        className={`${BASE} ${VARIANTS[variant]} ${className}`}
      >
        {children}
      </a>

      {open &&
        createPortal(
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-[250] flex items-center justify-center bg-ink/80 p-6"
          >
            <div
              className="flex w-full max-w-[520px] flex-col overflow-hidden rounded-card bg-cream text-ink"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between px-6 py-5">
                <p className="text-[22px] font-bold tracking-[-0.66px]">{title}</p>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label={t.closeLabel}
                  className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-ink text-lg font-bold leading-none text-cream transition-colors hover:bg-brand-pink hover:text-ink"
                >
                  ✕
                </button>
              </div>

              <div className="px-6 pb-7 pt-1 text-center">
                <p className="text-body font-medium leading-[25px] text-ink/80">
                  {t.subtitle}
                </p>

                <p className="mt-4 select-all break-all rounded-[12px] bg-paper px-5 py-4 text-[clamp(1rem,4vw,22px)] font-bold tracking-[-0.4px] text-ink">
                  {email}
                </p>

                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={handleCopy}
                    aria-live="polite"
                    className={`${BASE} ${VARIANTS.register} h-11 px-6`}
                  >
                    {copied ? t.copied : t.copy}
                  </button>
                  <a href={href} className={`${BASE} ${VARIANTS.nav} h-11 px-6`}>
                    {t.openApp}
                  </a>
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}