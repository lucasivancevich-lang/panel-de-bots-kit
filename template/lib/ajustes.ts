import { useSyncExternalStore } from "react";

/**
 * Ajustes del panel de control del tablero. Viven SOLO en el navegador (localStorage): no se mandan a ningún servidor
 * ni cambian el estado real; solo cambian cómo se ve y con qué frecuencia se actualiza en esta pantalla.
 */
export type Ventana = "1h" | "24h" | "7d";
export interface Ajustes {
  refresco: number;   // segundos entre actualizaciones (15–300)
  reposoMin: number;  // minutos sin datos para que una tubería «por evento» pase de fluir a reposo (15–240)
  ventana: Ventana;   // ventana de historia para «tuberías con datos» y para marcar datos viejos
  solo: boolean;      // «Solo problemas»: atenúa lo verde
  anim: boolean;      // animaciones (paquetes, destellos); además se respeta prefers-reduced-motion
  noche: boolean;     // modo noche (menos brillo)
}
export const LIMITES = { refresco: [15, 300], reposoMin: [15, 240] } as const;
export const DEFECTO: Ajustes = { refresco: 60, reposoMin: 60, ventana: "24h", solo: false, anim: true, noche: false };
export const VENTANA_MIN: Record<Ventana, number> = { "1h": 60, "24h": 1440, "7d": 10080 };
const CLAVE = "tablero:ajustes:v1";

const acotar = (v: unknown, [min, max]: readonly [number, number], def: number) =>
  typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, Math.round(v))) : def;

export function sanear(crudo: unknown): Ajustes {
  const o = (crudo && typeof crudo === "object" ? crudo : {}) as Record<string, unknown>;
  return {
    refresco: acotar(o.refresco, LIMITES.refresco, DEFECTO.refresco),
    reposoMin: acotar(o.reposoMin, LIMITES.reposoMin, DEFECTO.reposoMin),
    ventana: o.ventana === "1h" || o.ventana === "24h" || o.ventana === "7d" ? o.ventana : DEFECTO.ventana,
    solo: o.solo === true, anim: o.anim !== false, noche: o.noche === true,
  };
}

let actual: Ajustes = DEFECTO;
let leido = false;
const oyentes = new Set<() => void>();

function leer(): Ajustes {
  if (!leido && typeof window !== "undefined") {
    leido = true;
    try { actual = sanear(JSON.parse(window.localStorage.getItem(CLAVE) ?? "null")); } catch { actual = DEFECTO; }
    window.addEventListener("storage", (e) => {
      if (e.key !== CLAVE) return;
      try { actual = sanear(JSON.parse(e.newValue ?? "null")); } catch { actual = DEFECTO; }
      oyentes.forEach((f) => f());
    });
  }
  return actual;
}

export function guardarAjustes(cambio: Partial<Ajustes>) {
  actual = sanear({ ...leer(), ...cambio });
  try { window.localStorage.setItem(CLAVE, JSON.stringify(actual)); } catch { /* sin almacenamiento: queda solo en memoria */ }
  oyentes.forEach((f) => f());
}
export function restaurarAjustes() { guardarAjustes(DEFECTO); }

export function useAjustes(): Ajustes {
  return useSyncExternalStore(
    (cb) => { oyentes.add(cb); return () => { oyentes.delete(cb); }; },
    leer,
    () => DEFECTO,
  );
}
