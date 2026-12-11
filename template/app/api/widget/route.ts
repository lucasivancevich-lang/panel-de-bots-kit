import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { obtenerBoard } from "@/lib/estado-server";
import { TZ } from "@/lib/estado";

export const dynamic = "force-dynamic";

/**
 * Resumen chico para widgets (Scriptable en iPhone, KWGT en Android, atajos HTTP).
 * Devuelve SOLO contadores, cuántas tuberías fluyen / fallan / están grises, hasta 6 conexiones o tuberías
 * destacadas (nombre + estado) y la hora del último dato. Nada de textos de fichas ni evidencias.
 *
 * Seguridad: cabecera `x-widget-key` (o `?key=` para apps que no mandan cabeceras) igual a WIDGET_KEY.
 * Sin WIDGET_KEY la ruta responde 503, salvo que pongas WIDGET_PUBLICO=1 (solo para demos con datos de ejemplo).
 */
function claveValida(recibida: string | null, esperada: string): boolean {
  if (!recibida) return false;
  const a = Buffer.from(recibida), b = Buffer.from(esperada);
  return a.length === b.length && timingSafeEqual(a, b);
}

type Simple = "fluye" | "error" | "gris";

export async function GET(req: Request) {
  const esperada = process.env.WIDGET_KEY;
  const sinCache = { "Cache-Control": "no-store" };
  if (!esperada && process.env.WIDGET_PUBLICO !== "1") {
    return NextResponse.json({ error: "Widget no habilitado (definí WIDGET_KEY)." }, { status: 503, headers: sinCache });
  }
  if (esperada) {
    const recibida = req.headers.get("x-widget-key") ?? new URL(req.url).searchParams.get("key");
    if (!claveValida(recibida, esperada)) return NextResponse.json({ error: "No autorizado." }, { status: 401, headers: sinCache });
  }

  const { board, fuente } = await obtenerBoard();
  const simple = (e?: string): Simple => (e === "fluye" || e === "viva" ? "fluye" : e === "error" || e === "caida" ? "error" : "gris");
  const titulo = (item: string) => board.items.find((i) => i.id === item)?.title ?? item;

  const tuberias = { fluye: 0, error: 0, gris: 0, total: board.pipes.length };
  for (const p of board.pipes) tuberias[simple(p.estado)]++;

  // Lo que falla primero; después las conexiones vigiladas y las tuberías de los bots (sin repetir nombres), hasta 6.
  const vistos = new Set<string>();
  const destacados = [
    ...board.sessions.map((s) => ({ nombre: s.name, estado: simple(s.estado) })),
    ...board.pipes.filter((p) => !p.item.startsWith("ses:") && p.modo === "periodico").map((p) => ({ nombre: titulo(p.item), estado: simple(p.estado) })),
  ]
    .filter((d) => (vistos.has(d.nombre) ? false : (vistos.add(d.nombre), true)))
    .sort((a, b) => Number(b.estado === "error") - Number(a.estado === "error")) // lo que falla, arriba
    .slice(0, 6);

  let ultimo = 0;
  for (const p of board.pipes) if (p.visto && !Number.isNaN(Date.parse(p.visto))) ultimo = Math.max(ultimo, Date.parse(p.visto));
  const ultimoDato = ultimo
    ? new Intl.DateTimeFormat("es-AR", { timeZone: TZ, hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date(ultimo))
    : null;

  return NextResponse.json(
    {
      titulo: "Panel de bots",
      contadores: { ok: board.flowCounts.ok, riesgo: board.flowCounts.risk, trabados: board.flowCounts.stuck },
      tuberias,
      destacados,
      ultimoDato,
      ejemplo: fuente === "ejemplo",
      generado: new Date().toISOString(),
    },
    { headers: sinCache },
  );
}
