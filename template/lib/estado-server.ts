import { readFile } from "node:fs/promises";
import path from "node:path";
import { board as base, type Board } from "@/lib/board";
import { aplicarOverlay, validarOverlay } from "@/lib/estado";

/** De dónde salió el estado que se está mostrando. */
export type Fuente = "edge-config" | "json" | "ejemplo" | "base";

/**
 * Estado en vivo. Orden de prioridad:
 *   1. EDGE_CONFIG  → cadena de conexión de solo lectura de Vercel Edge Config.
 *   2. ESTADO_URL   → cualquier endpoint que devuelva el mismo JSON (con ESTADO_TOKEN opcional como Bearer).
 *   3. Nada configurado → data/ejemplo-estado.json (datos de EJEMPLO, con horarios relativos a "ahora").
 * Si una fuente configurada falla, se muestra el tablero base SIN evidencia (todo gris): nunca se inventa verde.
 */
export async function obtenerBoard(): Promise<{ board: Board; fuente: Fuente }> {
  try {
    if (process.env.EDGE_CONFIG) {
      const ov = validarOverlay(await leerEdgeConfig(process.env.EDGE_CONFIG));
      if (!ov) throw new Error("El estado de Edge Config no tiene el formato esperado");
      return { board: aplicarOverlay(base, ov), fuente: "edge-config" };
    }
    if (process.env.ESTADO_URL) {
      const ov = validarOverlay(await leerJson(process.env.ESTADO_URL, process.env.ESTADO_TOKEN));
      if (!ov) throw new Error("El JSON de ESTADO_URL no tiene el formato esperado");
      return { board: aplicarOverlay(base, ov), fuente: "json" };
    }
  } catch (e) {
    console.error("Estado en vivo no disponible, muestro el tablero sin evidencia:", e instanceof Error ? e.message : "error");
    return { board: aplicarOverlay(base, null), fuente: "base" };
  }
  const ov = validarOverlay(await leerEjemplo());
  return { board: aplicarOverlay(base, ov), fuente: ov ? "ejemplo" : "base" };
}

async function leerEdgeConfig(conexion: string): Promise<unknown> {
  const u = new URL(conexion);
  const token = u.searchParams.get("token");
  if (!token || u.hostname !== "edge-config.vercel.com" || !/^\/[A-Za-z0-9_]+$/.test(u.pathname)) {
    throw new Error("EDGE_CONFIG con formato inesperado");
  }
  return leerJson(`https://edge-config.vercel.com${u.pathname}/items?version=1`, token);
}

async function leerJson(url: string, token?: string): Promise<unknown> {
  const r = await fetch(url, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    cache: "no-store",
    signal: AbortSignal.timeout(2500),
  });
  if (!r.ok) throw new Error(`La fuente de estado respondió ${r.status}`);
  return r.json();
}

/** Lee el estado de ejemplo y convierte los horarios relativos ("-12m", "-3h", "-2d") en fechas ISO de ahora. */
async function leerEjemplo(): Promise<unknown> {
  try {
    const crudo = JSON.parse(await readFile(path.join(process.cwd(), "data", "ejemplo-estado.json"), "utf8"));
    return relativizar(crudo, Date.now());
  } catch {
    return null;
  }
}

const UNIDAD: Record<string, number> = { m: 60_000, h: 3_600_000, d: 86_400_000 };
export function relativizar(v: unknown, ahora: number): unknown {
  if (typeof v === "string") {
    const m = /^-(\d+)([mhd])$/.exec(v);
    return m ? new Date(ahora - Number(m[1]) * UNIDAD[m[2]]).toISOString() : v;
  }
  if (Array.isArray(v)) return v.map((x) => relativizar(x, ahora));
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, relativizar(x, ahora)]));
  return v;
}
