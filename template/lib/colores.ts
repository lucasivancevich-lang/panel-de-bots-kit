import type { Kind } from "@/lib/board";

/** Colores de ESTADO (verde = anda, ámbar = riesgo, rojo = trabado, gris = sin datos). */
export const COLOR_ESTADO: Record<Kind, string> = {
  ok: "#5dff4a",
  risk: "#ffb020",
  stuck: "#ff5a5f",
  none: "#7f93ad",
};
export const COLOR_CIAN = "#38e8ff";
