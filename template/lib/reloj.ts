import { useSyncExternalStore } from "react";

/**
 * Reloj del navegador como store externo: en el servidor (y al hidratar) vale 0 → «todavía no hay hora propia»,
 * así el HTML del servidor y el primer render del cliente son idénticos; después se actualiza cada `PASO_MS`.
 */
const PASO_MS = 20_000;
let ahora = 0;
const oyentes = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | undefined;

function subscribe(cb: () => void) {
  oyentes.add(cb);
  if (!timer) {
    timer = setInterval(() => { ahora = Date.now(); oyentes.forEach((f) => f()); }, PASO_MS);
  }
  ahora = Date.now();
  return () => {
    oyentes.delete(cb);
    if (oyentes.size === 0 && timer) { clearInterval(timer); timer = undefined; }
  };
}

/** Milisegundos de «ahora» según el navegador, o 0 hasta que haya hora propia. */
export function useRelojMs(): number {
  return useSyncExternalStore(subscribe, () => ahora, () => 0);
}
