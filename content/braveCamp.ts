// Brave Camp registration mechanics. Update once a year. All translatable
// page copy (headlines, chips, CTAs) lives in copy.ts under braveCamp*.
import type { Locale } from "@/i18n/routing";
import { nav } from "./site";

export const registration = {
  isOpen: true,
  registerHref: nav.register.href,
  closedCopy: {
    en: {
      title: "Registration Closed",
      message: "Registration for the 2027 session is currently closed. Please check back for updates.",
      closeLabel: "Close registration message",
      closeButton: "Close",
    },
    es: {
      title: "Inscripción cerrada",
      message: "La inscripción para la sesión de 2027 está cerrada por el momento. Vuelve pronto para obtener novedades.",
      closeLabel: "Cerrar mensaje de inscripción",
      closeButton: "Cerrar",
    },
  } satisfies Record<Locale, {
    title: string;
    message: string;
    closeLabel: string;
    closeButton: string;
  }>,
};
