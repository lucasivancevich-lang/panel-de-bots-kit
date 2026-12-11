"use client";

import { useMemo, useSyncExternalStore } from "react";
import type { Kind, Pipe } from "@/lib/board";
import { COLOR_ESTADO, COLOR_CIAN } from "@/lib/colores";
import { VISTAS, COLORES_IDENTIDAD, type NombreVista, type NodoG, type Pt, type TuberiaG, type Vista } from "@/config/vistas";
import { useBoard } from "@/components/BoardContext";
import { useAjustes } from "@/lib/ajustes";

function useMovimientoReducido() {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia("(prefers-reduced-motion: reduce)");
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => true,
  );
}

const TEXTO_CORTO = { fluye: "Fluye", atrasado: "Sin dato reciente", error: "Error", reposo: "Reposo", sin_evidencia: "Sin evidencia" } as const;
const VIA = 13; // ancho del asfalto
const VIA_EXT = VIA + 5; // bordes de neón incluidos (2,5 por lado)
const ASFALTO = "#050a12";
const dist = (a: Pt, b: Pt) => Math.hypot(b[0] - a[0], b[1] - a[1]);

/** Polilínea ortogonal → trazo con esquinas redondeadas (codos estilo panel). */
export function trazo(pts: Pt[], radio = 12): string {
  if (pts.length < 2) return "";
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const a = pts[i - 1], p = pts[i], b = pts[i + 1];
    const ra = Math.min(radio, dist(a, p) / 2, dist(p, b) / 2);
    const ua: Pt = [(p[0] - a[0]) / dist(a, p), (p[1] - a[1]) / dist(a, p)];
    const ub: Pt = [(b[0] - p[0]) / dist(p, b), (b[1] - p[1]) / dist(p, b)];
    d += ` L${p[0] - ua[0] * ra},${p[1] - ua[1] * ra} Q${p[0]},${p[1]} ${p[0] + ub[0] * ra},${p[1] + ub[1] * ra}`;
  }
  const u = pts[pts.length - 1];
  return `${d} L${u[0]},${u[1]}`;
}

/** Punto medio y normal del tramo elegido (o el más largo). */
export function tramoMedio(g: TuberiaG): { x: number; y: number; nx: number; ny: number; horizontal: boolean } {
  let k = g.segmento ?? -1;
  if (k < 0 || k >= g.pts.length - 1) {
    let mejor = -1;
    for (let i = 0; i < g.pts.length - 1; i++) {
      const l = dist(g.pts[i], g.pts[i + 1]);
      if (l > mejor) { mejor = l; k = i; }
    }
  }
  const a = g.pts[k], b = g.pts[k + 1];
  const l = dist(a, b) || 1;
  const dx = (b[0] - a[0]) / l, dy = (b[1] - a[1]) / l;
  return { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, nx: dy, ny: -dx, horizontal: Math.abs(dx) >= Math.abs(dy) };
}

function Rotulo({ n, g, c, activo }: { n: string[]; g: NodoG; c: string; activo: boolean }) {
  const r = g.r ?? 14;
  const lado = g.lado ?? "abajo";
  const alto = 12;
  const fill = activo ? "#fff" : "#e9edf5";
  return (
    <>
      {n.map((l, i) => {
        let x = g.x, y = g.y, anchor: "middle" | "start" | "end" = "middle";
        if (lado === "abajo") y = g.y + r + 14 + i * alto;
        else if (lado === "arriba") y = g.y - r - 7 - (n.length - 1 - i) * alto;
        else if (lado === "izq") { x = g.x - r - 7; y = g.y + 4 + (i - (n.length - 1) / 2) * alto; anchor = "end"; }
        else { x = g.x + r + 7; y = g.y + 4 + (i - (n.length - 1) / 2) * alto; anchor = "start"; }
        return (
          <text key={i} x={x} y={y} textAnchor={anchor} className="rot" fill={fill} style={{ ["--c" as string]: c }}>{l}</text>
        );
      })}
    </>
  );
}

function Vista({ nombre, vista, sel, onSel }: { nombre: NombreVista; vista: Vista; sel: string | null; onSel: (id: string) => void }) {
  const board = useBoard();
  const reducido = useMovimientoReducido();
  const { anim, solo } = useAjustes();
  const quieto = reducido || !anim;
  const tenue = (k: Kind) => solo && k === "ok"; // «Solo problemas»: lo verde se atenúa
  const itemPorId = useMemo(() => new Map(board.items.map((i) => [i.id, i])), [board.items]);
  const activar = (id: string) => (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onSel(id); }
  };
  const colId = (k?: string) => (k && COLORES_IDENTIDAD[k]) || COLORES_IDENTIDAD.dim;
  const colTub = (p: Pipe) => COLOR_ESTADO[p.kind];

  const tubos = board.pipes.flatMap((p) => {
    const g = vista.tuberias[p.id];
    return g ? [{ p, g, d: trazo(g.pts) }] : [];
  });
  const nodos = board.nodes.flatMap((n) => {
    const g = vista.nodos[n.id];
    return g ? [{ n, g }] : [];
  });
  const f = (id: string) => `${id}-${nombre}`;
  const porEstado = (k: Kind) => tubos.filter((t) => t.p.kind === k);

  return (
    <svg viewBox={vista.viewBox} role="group" aria-label="Red de bots" className={`red-svg red-${nombre}`} preserveAspectRatio="xMidYMid meet">
      <defs>
        <filter id={f("neon")} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="3.6" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <filter id={f("halo")} x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="9" result="h" />
          <feMerge><feMergeNode in="h" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <filter id={f("neon-s")} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="2" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <radialGradient id={f("nodo")} cx="38%" cy="32%" r="75%">
          <stop offset="0" stopColor="#16243a" />
          <stop offset="1" stopColor="#03070d" />
        </radialGradient>
      </defs>

      {/* Rótulos de región: solo texto chico y discreto (sin marcos ni bloques de color). */}
      {vista.grupos.map((g) => {
        const c = colId(g.colorKey);
        const x = g.tab === "end" ? g.x + g.w - 10 : g.x + 10;
        return (
          <text key={g.id} x={g.rot ? g.rot[0] : x} y={g.rot ? g.rot[1] : g.y + (nombre === "alto" ? -4 : 0)} textAnchor={g.rotAnchor ?? (g.tab === "end" ? "end" : "start")} className="tab" fill={c} fillOpacity={0.8}>{g.label}</text>
        );
      })}

      {/* Neón: halo exterior suave + resplandor medio, solo para fluye (verde) y atrasada/error (rojo). Reposo y sin evidencia: sin resplandor. */}
      <g filter={`url(#${f("halo")})`} aria-hidden="true">
        {tubos.filter(({ p }) => (p.kind === "ok" && !solo) || p.kind === "stuck").map(({ p, d }) => (
          <path key={p.id} d={d} fill="none" stroke={colTub(p)} strokeWidth={p.kind === "ok" ? 24 : 20} strokeLinecap="round" strokeOpacity={p.kind === "ok" ? 0.5 : 0.4} />
        ))}
      </g>
      {(["ok", "stuck"] as Kind[]).map((k) => (
        <g key={`glow-${k}`} filter={`url(#${f("neon")})`} className={`glow glow-${k}`} aria-hidden="true">
          {(k === "ok" && solo ? [] : porEstado(k)).map(({ p, d }) => (
            <path key={p.id} d={d} fill="none" stroke={colTub(p)} strokeWidth={k === "ok" ? 20 : 18} strokeLinecap="round" strokeOpacity={0.8} />
          ))}
        </g>
      ))}

      {tubos.map(({ p, g, d }) => {
        const c = colTub(p);
        const activa = sel === p.item;
        const sinDatos = p.kind === "none";
        const viva = p.kind === "ok" || p.kind === "stuck";
        const viejo = p.estado === "atrasado"; // dato viejo sin falla: gris y punteada, sin neón
        const m = tramoMedio(g);
        const cartel = g.cartel && p.estado && p.hace && p.estado !== "sin_evidencia" ? `${TEXTO_CORTO[p.estado]} · ${p.hace.replace("hace ", "")}` : null;
        const cw = cartel ? cartel.length * 5.6 + 18 : 0;
        const off = g.cartel ?? 1;
        const cx = m.x + m.nx * off * (m.horizontal ? 22 : cw / 2 + 15);
        const cy = m.y + m.ny * off * (m.horizontal ? 22 : 0);
        return (
          <g key={p.id} opacity={tenue(p.kind) ? 0.16 : 1}>
            {/* Avenida: bordes de neón a ambos lados, asfalto oscuro y línea central punteada. */}
            <path d={d} fill="none" stroke={c} strokeOpacity={viva ? 1 : sinDatos ? (activa ? 0.7 : viejo ? 0.4 : 0.45) : 1} strokeWidth={VIA_EXT} strokeLinecap="round" strokeLinejoin="round"
              strokeDasharray={viejo ? "14 9" : undefined} />
            <path d={d} fill="none" stroke={ASFALTO} strokeWidth={VIA} strokeLinecap="round" strokeLinejoin="round" />
            {/* Flujo: corriente de luz continua (cometa) que recorre la avenida. Solo en tuberías que fluyen; animación CSS de stroke-dashoffset (GPU). */}
            {p.kind === "ok" && !quieto ? (
              <>
                <path d={d} fill="none" stroke={c} strokeOpacity={0.35} strokeWidth={2.2} strokeLinecap="round" />
                <path d={d} fill="none" stroke={c} strokeWidth={7} strokeLinecap="round" strokeDasharray="26 94" pathLength={120} className="corriente corriente-halo" />
                <path d={d} fill="none" stroke="#eaffea" strokeWidth={2.6} strokeLinecap="round" strokeDasharray="14 106" pathLength={120} className="corriente" />
              </>
            ) : p.kind === "stuck" ? (
              <>
                {/* Error / caída: corriente roja lenta */}
                <path d={d} fill="none" stroke={c} strokeOpacity={0.3} strokeWidth={2} strokeLinecap="round" strokeDasharray="3 7" />
                {!quieto && (
                  <>
                    <path d={d} fill="none" stroke={c} strokeWidth={6} strokeLinecap="round" strokeDasharray="22 98" pathLength={120} className="corriente lenta corriente-halo" />
                    <path d={d} fill="none" stroke="#ffd9da" strokeWidth={2.2} strokeLinecap="round" strokeDasharray="12 108" pathLength={120} className="corriente lenta" />
                  </>
                )}
              </>
            ) : (
              <>
                {/* Sin dato reciente / reposo / sin evidencia: corriente gris azulada lenta y tenue (nunca verde) */}
                <path d={d} fill="none" stroke="#8fa0b8" strokeOpacity={sinDatos && p.estado === "sin_evidencia" ? 0.28 : 0.4} strokeWidth={1.5} strokeLinecap="round" strokeDasharray="7 9" />
                {!quieto && (
                  <path d={d} fill="none" stroke="#b9c8dc" strokeWidth={3.2} strokeLinecap="round" strokeDasharray="18 102" pathLength={120}
                    className={`corriente lenta tenue${p.estado === "sin_evidencia" ? " muy-tenue" : ""}`} />
                )}
              </>
            )}
            {p.bloqueo && (
              <g className="bloqueo">
                <circle cx={m.x} cy={m.y} r={9} fill="#02060c" stroke={COLOR_ESTADO.stuck} strokeWidth={2.2} />
                <text x={m.x} y={m.y} textAnchor="middle" dominantBaseline="central" fontSize={12} fontWeight={900} fill={COLOR_ESTADO.stuck}>✕</text>
              </g>
            )}
            {cartel && (
              <g className="cartel" aria-hidden="true">
                <rect x={cx - cw / 2} y={cy - 8} width={cw} height={16} rx={8} fill="#02060c" stroke={c} strokeWidth={1.6} />
                <text x={cx} y={cy + 0.5} textAnchor="middle" dominantBaseline="central" fill={c} className="cartel-t">{cartel}</text>
              </g>
            )}
            <path d={d} fill="none" stroke="transparent" strokeWidth={26} strokeLinecap="round" className="hit" tabIndex={0} role="button"
              aria-label={`${itemPorId.get(p.item)?.title ?? p.id}: ${p.etiqueta ?? "sin evidencia"}`} onClick={() => onSel(p.item)} onKeyDown={activar(p.item)} />
          </g>
        );
      })}

      {/* Anillos con neón (grupo filtrado estático). */}
      <g filter={`url(#${f("neon-s")})`} aria-hidden="true">
        {nodos.map(({ n, g }) => {
          const c = colId(n.colorKey);
          return g.pill ? (
            <rect key={n.id} x={g.x - g.pill.w / 2} y={g.y - g.pill.h / 2} width={g.pill.w} height={g.pill.h}
              rx={Math.min(g.pill.w, g.pill.h) / 2} fill="none" stroke={c} strokeWidth={3} strokeOpacity={0.75} />
          ) : (
            <circle key={n.id} cx={g.x} cy={g.y} r={(g.r ?? 14) + 2} fill="none" stroke={c} strokeWidth={3} strokeOpacity={0.7} />
          );
        })}
      </g>

      {nodos.map(({ n, g }) => {
        const item = itemPorId.get(n.item);
        const kind: Kind = item?.kind ?? "none";
        const c = colId(n.colorKey);
        const estado = COLOR_ESTADO[kind];
        const activo = sel === n.item;
        const r = g.r ?? 14;
        const lineas = g.rotulo ?? n.lines ?? [];
        const hit = g.pill ? null : Math.max(r + 8, 24);
        return (
          <g key={n.id} opacity={tenue(kind) ? 0.22 : 1}>
            {g.pill ? (
              <>
                <rect x={g.x - g.pill.w / 2} y={g.y - g.pill.h / 2} width={g.pill.w} height={g.pill.h} rx={Math.min(g.pill.w, g.pill.h) / 2}
                  fill="#02060c" stroke={c} strokeWidth={activo ? 4.5 : 3} />
                {g.pill.vertical ? (
                  <text transform={`translate(${g.x} ${g.y}) rotate(-90)`} textAnchor="middle" dominantBaseline="central" className="nucleo" fill={c} style={g.pill.h < 200 ? { fontSize: 14, letterSpacing: "0.12em" } : undefined}>
                    {(n.letter ?? n.lines.join(" ")).toUpperCase()}
                  </text>
                ) : (
                  <text x={g.x} y={g.y + (n.lines[1] ? -8 : 0)} textAnchor="middle" dominantBaseline="central" className="nucleo" fill={c}>
                    {(n.lines[0] ?? n.letter ?? "").toUpperCase()}
                  </text>
                )}
                {!g.pill.vertical && n.lines[1] && (
                  <text x={g.x} y={g.y + 10} textAnchor="middle" dominantBaseline="central" className="nucleo2" fill={c}>{n.lines[1].toUpperCase()}</text>
                )}
              </>
            ) : (
              <>
                {/* Nodo premium: anillo fino de identidad + anillo interior fino con el color de estado (sin letras ni puntos tipo «ojo»). */}
                <circle cx={g.x} cy={g.y} r={r} fill={`url(#${f("nodo")})`} stroke={c} strokeWidth={activo ? 2.6 : 1.6} strokeOpacity={0.95} />
                {kind !== "none" && (
                  <circle cx={g.x} cy={g.y} r={r + 4.5} fill="none" stroke={estado} strokeWidth={1.3} strokeOpacity={0.9} />
                )}
              </>
            )}
            {!g.pill && <Rotulo n={lineas} g={g} c={c} activo={activo} />}
            {g.pill ? (
              <rect x={g.x - g.pill.w / 2} y={g.y - g.pill.h / 2} width={g.pill.w} height={g.pill.h} rx={Math.min(g.pill.w, g.pill.h) / 2}
                fill="transparent" className="hit" tabIndex={0} role="button" aria-label={item?.title ?? n.id} onClick={() => onSel(n.item)} onKeyDown={activar(n.item)} />
            ) : (
              <circle cx={g.x} cy={g.y} r={hit ?? 24} fill="transparent" className="hit" tabIndex={0} role="button"
                aria-label={item?.title ?? n.id} onClick={() => onSel(n.item)} onKeyDown={activar(n.item)} />
            )}
          </g>
        );
      })}
      <text x={0} y={0} fill={COLOR_CIAN} opacity={0} aria-hidden="true" />
    </svg>
  );
}

/** Las dos vistas conviven en el HTML; el CSS muestra la ancha o la alta según la pantalla. */
export default function Red({ sel, onSel }: { sel: string | null; onSel: (id: string) => void }) {
  return (
    <>
      <Vista nombre="ancho" vista={VISTAS.ancho} sel={sel} onSel={onSel} />
      <Vista nombre="alto" vista={VISTAS.alto} sel={sel} onSel={onSel} />
    </>
  );
}
