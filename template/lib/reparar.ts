import { MAX_TEXTO, NOMBRE_ASISTENTE } from "@/config/actions";
import type { Item, Sesion } from "@/lib/board";

export interface OrdenReparar {
  action: "revivir_conexion" | "free_order";
  target: string;
}

/** Un ítem es reparable si está trabado o en riesgo, o es una conexión vigilada que no está viva. */
export function esReparable(item: Item, sesiones: Sesion[]): boolean {
  if (item.kind === "stuck" || item.kind === "risk") return true;
  if (item.session) {
    const s = sesiones.find((x) => x.id === item.session);
    return !!s && s.estado !== "viva";
  }
  return false;
}

/** Texto de la orden libre: describe el ítem y pide informar el riesgo antes de actuar. */
export function textoReparar(item: Item): string {
  const base =
    `${NOMBRE_ASISTENTE}, intentá reparar «${item.title}». Situación: ${item.why} ` +
    `Intentá repararlo informándome antes el riesgo (${item.risk}: ${item.riskWhy}) ` +
    `y no cambies nada sin mi OK.`;
  const t = base.replace(/\s+/g, " ").trim();
  return t.length <= MAX_TEXTO ? t : `${t.slice(0, MAX_TEXTO - 1).trimEnd()}…`;
}

/** Conexión vigilada → revivir_conexion; el resto → free_order con el texto. */
export function ordenReparar(item: Item, sesiones: Sesion[]): OrdenReparar {
  if (item.session) {
    const s = sesiones.find((x) => x.id === item.session);
    if (s && s.target) return { action: "revivir_conexion", target: s.target };
  }
  const revive = item.actions.find((a) => a.action === "revivir_conexion" && a.prefill?.sesion);
  if (revive?.prefill?.sesion) return { action: "revivir_conexion", target: revive.prefill.sesion };
  return { action: "free_order", target: textoReparar(item) };
}
