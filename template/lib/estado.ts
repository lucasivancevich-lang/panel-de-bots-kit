import type { Board, EstadoTuberia, Item, Kind, Pipe, Sesion } from "@/lib/board";

/**
 * Estado en vivo del tablero.
 *
 * data/board.json es la base (y el respaldo si falla todo lo demás). Encima se aplica un "overlay"
 * (Vercel Edge Config o un endpoint JSON propio) que tus bots actualizan sin tocar el código ni redeployar.
 * El estado tiene claves independientes, así dos rutinas nunca se pisan:
 *   sesiones  → conexiones vigiladas (logins a portales que un bot mantiene vivos)
 *   tuberias  → evidencia real de cada tubería (rutinas de monitoreo)
 *   fichas    → cambios de estado manuales de fichas (refresh_board)
 *   listas    → pendientes resueltos / nuevos / hechos (refresh_board)
 * Todo se valida acá: un overlay roto o raro nunca rompe el tablero.
 *
 * Las TUBERÍAS no tienen color ni animación por defecto: salen de `visto` (última vez que pasaron
 * datos de verdad), `cada` (cada cuánto se espera tráfico) y `falla`. Sin evidencia = gris y quieta.
 */

export type EstadoSesion = "viva" | "sin_verificar" | "caida";
export const ESTADOS_SESION: EstadoSesion[] = ["viva", "sin_verificar", "caida"];
export const TEXTO_ESTADO: Record<string, string> = { viva: "viva", sin_verificar: "sin verificar", caida: "caída" };
export const TEXTO_TUBERIA: Record<EstadoTuberia, string> = {
  fluye: "Fluye", atrasado: "Sin dato reciente", error: "Con error", reposo: "En reposo", sin_evidencia: "Sin evidencia",
};
/** Una tubería "por evento" se anima solo si el último dato fue hace menos de esto. */
export const VENTANA_EVENTO_MIN = 60;

const KIND_SESION: Record<EstadoSesion, { kind: Kind; badge: string }> = {
  viva: { kind: "ok", badge: "VIVA" },
  sin_verificar: { kind: "risk", badge: "SIN VERIFICAR" },
  caida: { kind: "stuck", badge: "CAÍDA" },
};
const KIND_TUBERIA: Record<EstadoTuberia, Kind> = { fluye: "ok", atrasado: "none", error: "stuck", reposo: "none", sin_evidencia: "none" };

export interface OverlaySesion { estado: EstadoSesion; lastCheck: string; evidencia?: string; desde?: string }
export interface OverlayTuberia { visto?: string; chequeo?: string; falla?: boolean; detalle?: string; oks?: number; corridas?: number }
export interface OverlayFicha {
  kind?: Kind; badge?: string; why?: string; steps?: string[]; risk?: Item["risk"]; riskWhy?: string;
}
export interface Overlay {
  sesiones?: Record<string, OverlaySesion>;
  tuberias?: Record<string, OverlayTuberia>;
  fichas?: Record<string, OverlayFicha>;
  resueltos?: string[];
  pendientes?: { text: string; owner: string; item?: string }[];
  hechos?: { area: string; text: string; when: string }[];
  contadores?: { alertas_mes?: number };
}

const MAX_TXT = 400;
const MAX_LISTA = 20;
export const TZ = process.env.NEXT_PUBLIC_ZONA_HORARIA || "America/Argentina/Buenos_Aires";

function txt(v: unknown, max = MAX_TXT): string | undefined {
  return typeof v === "string" && v.trim() ? v.trim().slice(0, max) : undefined;
}
function iso(v: unknown): string | undefined {
  if (typeof v !== "string") return undefined;
  return Number.isNaN(Date.parse(v)) ? undefined : v;
}
/** Entero >= 0 razonable, o undefined (nunca se inventa un número). */
function entero(v: unknown, max = 1_000_000): number | undefined {
  return typeof v === "number" && Number.isInteger(v) && v >= 0 && v <= max ? v : undefined;
}
function esObj(v: unknown): v is Record<string, unknown> {
  return !!v && typeof v === "object" && !Array.isArray(v);
}

/** Valida los items crudos de Edge Config ({sesiones, tuberias, fichas, listas}). Nunca tira. */
export function validarOverlay(crudo: unknown): Overlay | null {
  if (!esObj(crudo)) return null;
  const o: Overlay = {};

  if (esObj(crudo.sesiones)) {
    o.sesiones = {};
    for (const [id, s] of Object.entries(crudo.sesiones).slice(0, 20)) {
      if (!esObj(s)) continue;
      const estado = ESTADOS_SESION.find((e) => e === s.estado);
      const lastCheck = iso(s.lastCheck);
      if (!estado || !lastCheck) continue;
      o.sesiones[id] = { estado, lastCheck, evidencia: txt(s.evidencia), desde: iso(s.desde) };
    }
  }
  if (esObj(crudo.tuberias)) {
    o.tuberias = {};
    for (const [id, t] of Object.entries(crudo.tuberias).slice(0, 60)) {
      if (!esObj(t)) continue;
      o.tuberias[id] = { visto: iso(t.visto), chequeo: iso(t.chequeo), falla: typeof t.falla === "boolean" ? t.falla : undefined, detalle: txt(t.detalle, 200), oks: entero(t.oks), corridas: entero(t.corridas) };
    }
  }
  if (esObj(crudo.fichas)) {
    o.fichas = {};
    for (const [id, f] of Object.entries(crudo.fichas).slice(0, 40)) {
      if (!esObj(f)) continue;
      const kind = (["ok", "risk", "stuck", "none"] as Kind[]).find((k) => k === f.kind);
      const risk = (["Sin riesgo", "Bajo", "Alto"] as const).find((k) => k === f.risk);
      o.fichas[id] = {
        kind, risk,
        badge: txt(f.badge, 40), why: txt(f.why), riskWhy: txt(f.riskWhy),
        steps: Array.isArray(f.steps) ? f.steps.map((x) => txt(x)).filter((x): x is string => !!x).slice(0, 8) : undefined,
      };
    }
  }
  if (esObj(crudo.contadores)) {
    const am = entero(crudo.contadores.alertas_mes, 100_000);
    o.contadores = am === undefined ? {} : { alertas_mes: am };
  }
  const listas = esObj(crudo.listas) ? crudo.listas : {};
  if (Array.isArray(listas.resueltos)) o.resueltos = listas.resueltos.filter((x): x is string => typeof x === "string").slice(0, MAX_LISTA);
  if (Array.isArray(listas.pendientes)) {
    o.pendientes = listas.pendientes.flatMap((p) => {
      if (!esObj(p)) return [];
      const text = txt(p.text), owner = txt(p.owner, 60);
      return text && owner ? [{ text, owner, item: txt(p.item, 60) }] : [];
    }).slice(0, MAX_LISTA);
  }
  if (Array.isArray(listas.hechos)) {
    o.hechos = listas.hechos.flatMap((h) => {
      if (!esObj(h)) return [];
      const text = txt(h.text), when = txt(h.when, 40), area = txt(h.area, 40);
      return text && when && area ? [{ area, text, when }] : [];
    }).slice(0, MAX_LISTA);
  }
  return o;
}

function fmt(d: Date, opts: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat("es-AR", { timeZone: TZ, ...opts }).format(d);
}
/** "15:37" si es hoy (hora local), "7/12 13:34" si es otro día. */
export function etiquetaChequeo(isoStr: string, ahora = new Date()): string {
  const d = new Date(isoStr);
  const hora = fmt(d, { hour: "2-digit", minute: "2-digit", hour12: false });
  const mismoDia = fmt(d, { day: "numeric", month: "numeric" }) === fmt(ahora, { day: "numeric", month: "numeric" });
  return mismoDia ? hora : `${fmt(d, { day: "numeric", month: "numeric" })} ${hora}`;
}
export function etiquetaActualizado(isoStr: string): string {
  const d = new Date(isoStr);
  const mes = fmt(d, { month: "short" }).replace(".", "");
  return `${fmt(d, { day: "numeric" })} ${mes} ${fmt(d, { year: "numeric" })} · ${fmt(d, { hour: "2-digit", minute: "2-digit", hour12: false })} (hora local)`;
}
/** "hace 5 min", "hace 3 h", "hace 2 d". */
export function haceCuanto(isoStr: string, ahora: Date): string {
  const min = Math.max(0, Math.round((ahora.getTime() - Date.parse(isoStr)) / 60000));
  if (min < 1) return "recién";
  if (min < 60) return `hace ${min} min`;
  if (min < 48 * 60) return `hace ${Math.round(min / 60)} h`;
  return `hace ${Math.round(min / 1440)} d`;
}

/** Estado real de una tubería según su evidencia. Sin evidencia nunca es verde ni se anima. */
export function estadoTuberia(p: Pipe, ahora: Date, ventanaEventoMin = VENTANA_EVENTO_MIN): EstadoTuberia {
  if (p.falla) return "error";
  if (!p.visto) return "sin_evidencia";
  const edad = (ahora.getTime() - Date.parse(p.visto)) / 60000;
  if (edad < -5) return "sin_evidencia"; // fecha en el futuro: dato dudoso
  if (p.modo === "periodico" && p.cada) return edad <= p.cada ? "fluye" : "atrasado";
  return edad <= ventanaEventoMin ? "fluye" : "reposo";
}

/** Aspecto de la tubería según su estado: verde con paquetes SOLO si fluye; roja con bloqueo SOLO si hay falla explícita (error).
 *  «Atrasada» (dato viejo, sin falla informada) es gris: «sin dato reciente».
 *  La geometría (por dónde pasa, dónde va el cartel) la decide la vista; acá solo van estado, animación y texto. */
export function aspecto(p: Pipe, estado: EstadoTuberia, ahora: Date): Pipe {
  const q: Pipe = { ...p, estado, kind: KIND_TUBERIA[estado] };
  delete q.block; delete q.stop; delete q.flow; delete q.n; delete q.rev; delete q.label; delete q.bloqueo; delete q.etiqueta;
  if (p.visto) { q.ultimo = etiquetaChequeo(p.visto, ahora); q.hace = haceCuanto(p.visto, ahora); }
  if (p.visto) q.etiqueta = `${TEXTO_TUBERIA[estado]} · ${q.hace}`;
  if (estado === "fluye") {
    q.flow = p.w >= 3; q.n = Math.max(1, p.n ?? 2); q.dur = p.dur ?? 4;
  } else if (estado === "error") {
    q.bloqueo = true; q.stop = 0.5; q.n = Math.max(1, p.n ?? 2); q.dur = p.dur ?? 3;
  }
  return q;
}

/** Cuenta fichas por estado y avance desde las listas. */
export function recalcular(b: Board): Board {
  const flowCounts = { ok: 0, risk: 0, stuck: 0 };
  for (const i of b.items) if (i.kind !== "none") flowCounts[i.kind]++;
  const done = b.done.length, pending = b.pending.length, total = done + pending;
  return { ...b, flowCounts, progress: { pct: total ? Math.round((done / total) * 100) : 0, done, pending, total } };
}

/** Conexiones vigiladas → tuberías de conexión (visto = último chequeo en que estaba viva) y fichas. */
function derivarSesiones(b: Board): Board {
  let items = b.items;
  const pipes = b.pipes.map((p) => {
    const sid = p.item.startsWith("ses:") ? p.item.slice(4) : null;
    const s = sid ? b.sessions.find((x) => x.id === sid) : undefined;
    if (!s) return p;
    // Viva → el último chequeo es el último dato. Caída o sin verificar → se conserva la última vez que se la vio viva.
    return s.estado === "viva" && s.lastCheck
      ? { ...p, visto: s.lastCheck, chequeo: s.lastCheck, falla: false, detalle: s.evidencia }
      : { ...p, chequeo: s.lastCheck ?? p.chequeo, falla: s.estado === "caida", detalle: s.evidencia };
  });
  for (const s of b.sessions) {
    const st = ESTADOS_SESION.find((e) => e === s.estado);
    if (!st) continue;
    const { kind, badge } = KIND_SESION[st];
    items = items.map((i) => (i.session === s.id ? { ...i, kind, badge, why: s.evidencia || i.why } : i));
  }
  return { ...b, items, pipes };
}

/**
 * Troncales derivadas (campo `deriva` de la tubería en data/board.json).
 * Una troncal entre hubs (p. ej. Asistente central → Sistema de gestión) no tiene monitor propio: su estado sale SOLO de las
 * tuberías que le traen datos, ya evaluadas con sus propias reglas:
 *   1. si la troncal misma tiene una falla explícita → error (roja);
 *   2. si alguna tubería que la alimenta está `fluye` → fluye (verde), aunque otra esté con error
 *      (hay información pasando; el error se sigue viendo en su propia tubería);
 *   3. si ninguna fluye pero alguna está `error` → error (roja);
 *   4. si no → se queda con su propio estado (gris: sin evidencia, reposo o sin dato reciente).
 * El «último dato» que se muestra es el más reciente entre las tuberías que dieron ese estado.
 * Nunca inventa datos: si ninguna tubería que la alimenta fluye ni falla, la troncal sigue gris.
 */
export function derivarTroncales(b: Board, pipes: Pipe[], ahora: Date): Pipe[] {
  const nombres: Record<string, string> = {};
  for (const p of b.pipes) { const it = b.items.find((i) => i.id === p.item); nombres[p.id] = it ? `${it.title} (${p.id})` : p.id; }
  const res = new Map(pipes.map((p) => [p.id, p]));
  const pendientes = new Set(pipes.filter((p) => p.deriva?.length).map((p) => p.id));
  // Varias pasadas para troncales que se alimentan de otra troncal; un ciclo se corta solo (queda gris).
  for (let vuelta = 0; vuelta < pendientes.size + 1 && pendientes.size; vuelta++) {
    for (const id of [...pendientes]) {
      const p = res.get(id)!;
      const ids = (p.deriva ?? []).filter((f) => f !== id);
      if (ids.some((f) => pendientes.has(f))) continue; // esperar a que se resuelva la troncal que la alimenta
      pendientes.delete(id);
      const fuentes = ids.map((f) => res.get(f)).filter((f): f is Pipe => !!f);
      if (!fuentes.length) continue;
      const propio = p.estado ?? "sin_evidencia";
      const fluyen = fuentes.filter((f) => f.estado === "fluye");
      const fallan = fuentes.filter((f) => f.estado === "error");
      let estado: EstadoTuberia = propio;
      let base: Pipe[] = [];
      if (propio === "error") { /* la falla propia manda */ }
      else if (fluyen.length) { estado = "fluye"; base = fluyen; }
      else if (fallan.length) { estado = "error"; base = fallan; }
      const resumen = fuentes.map((f) => `${nombres[f.id] ?? f.id}: ${TEXTO_TUBERIA[f.estado ?? "sin_evidencia"]}${f.hace ? ` (${f.hace})` : ""}`).join(" · ");
      const derivado = `Estado derivado de las tuberías que la alimentan → ${resumen}.`;
      if (!base.length) { res.set(id, { ...p, derivado }); continue; }
      const q = aspecto(p, estado, ahora);
      const reciente = base.filter((f) => f.visto).sort((a, b) => Date.parse(b.visto!) - Date.parse(a.visto!))[0];
      if (reciente?.visto && (!p.visto || Date.parse(reciente.visto) > Date.parse(p.visto))) {
        q.ultimo = etiquetaChequeo(reciente.visto, ahora); q.hace = haceCuanto(reciente.visto, ahora);
      }
      if (q.hace) q.etiqueta = `${TEXTO_TUBERIA[estado]} · ${q.hace}`;
      q.derivado = derivado;
      res.set(id, q);
    }
  }
  return pipes.map((p) => res.get(p.id)!);
}

/** Una ficha con una tubería con error (falla explícita) no puede figurar como OK. Un dato viejo (atrasada) no marca la ficha. */
export function ficharSegunTuberias(b: Board): Board {
  const mala = new Map<string, Pipe>();
  for (const p of b.pipes) if (p.estado === "error") mala.set(p.item, p);
  return {
    ...b,
    items: b.items.map((i) => {
      const p = mala.get(i.id);
      if (!p || i.kind === "stuck" || i.session) return i;
      return { ...i, kind: "stuck", badge: "CON ERROR", why: `${i.why} ${p.detalle ? `Evidencia: ${p.detalle}.` : `Última evidencia ${p.hace ?? "no hay"}.`}`.trim() };
    }),
  };
}

/** Aplica el overlay (ya validado) sobre el tablero base y evalúa las tuberías. No muta la base. */
export function aplicarOverlay(base: Board, ov: Overlay | null, ahora: Date = new Date()): Board {
  const b: Board = { ...base };
  let ultima = 0;
  const marca = (v?: string) => { if (v) ultima = Math.max(ultima, Date.parse(v)); };
  if (ov) {
    if (ov.sesiones) {
      b.sessions = b.sessions.map((s): Sesion => {
        const o = ov.sesiones![s.id];
        if (!o) return s;
        marca(o.lastCheck);
        return { ...s, estado: o.estado, lastCheck: o.lastCheck, lastCheckLabel: etiquetaChequeo(o.lastCheck, ahora), evidencia: o.evidencia ?? s.evidencia, desde: o.desde ?? s.desde };
      });
    }
    if (ov.tuberias) {
      b.pipes = b.pipes.map((p) => {
        const t = ov.tuberias![p.id];
        if (!t) return p;
        marca(t.visto); marca(t.chequeo);
        return {
          ...p,
          visto: t.visto ?? p.visto, chequeo: t.chequeo ?? p.chequeo,
          falla: t.falla ?? p.falla, detalle: t.detalle ?? p.detalle,
          oks: t.oks ?? p.oks, corridas: t.corridas ?? p.corridas,
        };
      });
    }
    if (ov.fichas) {
      b.items = b.items.map((i) => {
        const f = ov.fichas![i.id];
        if (!f || i.session) return i;
        return {
          ...i,
          kind: f.kind ?? i.kind, badge: f.badge ?? i.badge, why: f.why ?? i.why,
          steps: f.steps ?? i.steps, risk: f.risk ?? i.risk, riskWhy: f.riskWhy ?? i.riskWhy,
        };
      });
    }
    if (ov.contadores) b.contadores = { ...b.contadores, ...ov.contadores };
    const resueltos = new Set(ov.resueltos ?? []);
    const resueltosPend = b.pending.filter((p) => p.item && resueltos.has(p.item));
    b.pending = b.pending.filter((p) => !(p.item && resueltos.has(p.item)));
    const textos = new Set(b.pending.map((p) => p.text));
    for (const p of ov.pendientes ?? []) if (!textos.has(p.text)) { b.pending = [...b.pending, { text: p.text, owner: p.owner, item: p.item }]; textos.add(p.text); }
    const hechosTxt = new Set(b.done.map((d) => d.text));
    const nuevos = (ov.hechos ?? []).filter((h) => !hechosTxt.has(h.text));
    // Un pendiente resuelto sin "hecho" explícito pasa solo a Hecho.
    const cuando = etiquetaChequeo(new Date(ultima || ahora.getTime()).toISOString(), ahora);
    const auto = resueltosPend.filter((p) => !nuevos.some((h) => h.text === p.text) && !hechosTxt.has(p.text))
      .map((p) => ({ area: "general", text: p.text, when: cuando }));
    b.done = [...nuevos, ...auto, ...b.done];
    if (ultima > Date.parse(base.updatedAt || "1970-01-01")) b.updatedAtLabel = etiquetaActualizado(new Date(ultima).toISOString());
  }
  const conSesiones = derivarSesiones(b);
  const pipes = derivarTroncales(conSesiones, conSesiones.pipes.map((p) => aspecto(p, estadoTuberia(p, ahora), ahora)), ahora);
  return recalcular(ficharSegunTuberias({ ...conSesiones, pipes }));
}

/** Reevalúa las tuberías en el navegador con otra ventana de «reposo» (slider del panel) y con la hora de ahora.
 *  Solo cambia el aspecto de las tuberías; las fichas se vuelven a marcar con las mismas reglas que en el servidor. */
export function reevaluarTuberias(b: Board, ahora: Date, ventanaEventoMin: number): Board {
  const pipes = derivarTroncales(b, b.pipes.map((p) => aspecto(p, estadoTuberia(p, ahora, ventanaEventoMin), ahora)), ahora);
  return recalcular(ficharSegunTuberias({ ...b, pipes }));
}
