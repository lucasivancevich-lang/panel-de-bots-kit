"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

/**
 * Progreso de la guía guardado en el navegador (localStorage). No hay cuentas ni servidor: lo que tildás
 * queda solo en este navegador. Si localStorage no está disponible (modo privado estricto), funciona en memoria
 * hasta que cierres la pestaña.
 */

const oyentes = new Set<() => void>();
const memoria: Record<string, string> = {};

function leer(clave: string): string {
  if (clave in memoria) return memoria[clave];
  try {
    return window.localStorage.getItem(clave) ?? "";
  } catch {
    return "";
  }
}

function escribir(clave: string, valor: string) {
  memoria[clave] = valor;
  try {
    if (valor) window.localStorage.setItem(clave, valor);
    else window.localStorage.removeItem(clave);
  } catch {
    /* sin localStorage: queda en memoria */
  }
  oyentes.forEach((f) => f());
}

function suscribir(cb: () => void) {
  oyentes.add(cb);
  const alCambiar = (e: StorageEvent) => {
    // Otra pestaña cambió algo: soltamos la copia en memoria para leer lo nuevo.
    if (e.key) delete memoria[e.key];
    cb();
  };
  window.addEventListener("storage", alCambiar);
  return () => {
    oyentes.delete(cb);
    window.removeEventListener("storage", alCambiar);
  };
}

/** Devuelve el conjunto de ids tildados, un `alternar(id)` y un `reiniciar()`. `validos` descarta ids viejos. */
export function useTildados(clave: string, validos: string[]) {
  const crudo = useSyncExternalStore(
    suscribir,
    () => leer(clave),
    () => "",
  );
  const tildados = useMemo(() => {
    try {
      const v: unknown = crudo ? JSON.parse(crudo) : [];
      const lista = Array.isArray(v) ? v.filter((x): x is string => typeof x === "string" && validos.includes(x)) : [];
      return new Set(lista);
    } catch {
      return new Set<string>();
    }
  }, [crudo, validos]);

  const alternar = useCallback(
    (id: string) => {
      const siguiente = new Set(tildados);
      if (siguiente.has(id)) siguiente.delete(id);
      else siguiente.add(id);
      escribir(clave, siguiente.size ? JSON.stringify([...siguiente]) : "");
    },
    [clave, tildados],
  );
  const reiniciar = useCallback(() => escribir(clave, ""), [clave]);
  return { tildados, alternar, reiniciar };
}
