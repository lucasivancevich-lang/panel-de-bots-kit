import raw from "@/data/board.json";

export type Kind = "ok" | "risk" | "stuck" | "none";

export interface Label { x: number; y: number; t: string; anchor?: "start" | "middle" | "end" }
export interface Accion { action: string; prefill?: { sesion?: string; texto?: string } }
export interface Item {
  id: string; title: string; kind: Kind; badge: string; why: string; steps: string[];
  risk: "Sin riesgo" | "Bajo" | "Alto"; riskWhy: string; owner: string;
  actions: Accion[]; link?: string; session?: string;
}
export interface Group { id: string; label: string; colorKey: string; x: number; y: number; w: number; h: number; lx: number; ly: number }
export interface Node { id: string; x: number; y: number; r: number; lines: string[]; colorKey?: string; item: string; letter?: string }
export type EstadoTuberia = "fluye" | "atrasado" | "error" | "reposo" | "sin_evidencia";
export interface Pipe {
  id: string; d: string; kind: Kind; item: string; w: number; colorKey?: string;
  n?: number; dur?: number; rev?: string; flow?: boolean; stop?: number; block?: { x: number; y: number }; label?: Label;
  // Evidencia real de que pasó algo por la tubería (el color y las animaciones salen SOLO de acá).
  modo?: "periodico" | "evento"; // periodico: se espera tráfico cada `cada` min; evento: solo cuando hay algo que mover
  cada?: number;                 // minutos entre datos esperados (periodico)
  visto?: string;                // ISO: última vez que pasaron datos de verdad
  chequeo?: string;              // ISO: última vez que un monitor miró esta tubería
  falla?: boolean;               // el último dato fue un error
  fuente?: string;               // de dónde sale la evidencia
  detalle?: string;              // qué se vio
  oks?: number;                  // contador opcional: corridas exitosas (p. ej. un control diario) · se muestra en el panel
  corridas?: number;             // contador opcional: corridas totales sobre las que se contó `oks`
  deriva?: string[];             // troncal: ids de las tuberías que le traen datos. Ver README «Tuberías derivadas»
  derivado?: string;             // calculado: de qué tuberías salió el estado derivado de esta troncal
  // Calculado en el servidor al mostrar el tablero:
  estado?: EstadoTuberia; ultimo?: string; hace?: string;
  bloqueo?: boolean;             // rojo: dibujar la marca de bloqueo (la posición la decide la vista)
  etiqueta?: string;             // texto corto del cartel («Fluye · hace 12 min»); vacío si no hay evidencia
}
export interface Sesion { id: string; target: string; name: string; bot: string; estado: string; lastCheck?: string; lastCheckLabel: string; evidencia: string; desde?: string }
export interface Board {
  updatedAt: string;
  updatedAtLabel: string;
  progress: { pct: number; done: number; pending: number; total: number };
  flowCounts: { ok: number; risk: number; stuck: number };
  palette: Record<string, string>;
  viewBox: string;
  groups: Group[]; nodes: Node[]; pipes: Pipe[]; items: Item[]; sessions: Sesion[];
  done: { area: string; text: string; when: string }[];
  pending: { text: string; owner: string; item?: string }[];
  /** Contadores reales del panel (solo vienen del estado en vivo; si falta alguno el panel muestra «—»). */
  contadores?: { alertas_mes?: number };
}

function arr<T>(v: unknown): T[] {
  return Array.isArray(v) ? (v as T[]) : [];
}

function kind(v: unknown): Kind {
  return v === "ok" || v === "risk" || v === "stuck" || v === "none" ? v : "none";
}

export function normalizar(rawBoard: unknown): Board {
  const r = (rawBoard && typeof rawBoard === "object" ? rawBoard : {}) as Record<string, unknown>;
  const progress = (r.progress && typeof r.progress === "object" ? r.progress : {}) as Record<string, unknown>;
  const flowCounts = (r.flowCounts && typeof r.flowCounts === "object" ? r.flowCounts : {}) as Record<string, unknown>;
  const palette = (r.palette && typeof r.palette === "object" ? r.palette : {}) as Record<string, string>;

  const items: Item[] = arr<Record<string, unknown>>(r.items).map((i) => ({
    id: String(i.id ?? ""),
    title: String(i.title ?? i.id ?? ""),
    kind: kind(i.kind),
    badge: String(i.badge ?? ""),
    why: String(i.why ?? ""),
    steps: arr<string>(i.steps),
    risk: i.risk === "Alto" || i.risk === "Bajo" || i.risk === "Sin riesgo" ? i.risk : "Sin riesgo",
    riskWhy: String(i.riskWhy ?? ""),
    owner: String(i.owner ?? ""),
    actions: arr<Accion>(i.actions ?? i.acciones),
    link: typeof i.link === "string" ? i.link : undefined,
    session: typeof i.session === "string" ? i.session : undefined,
  }));

  const nodes: Node[] = arr<Record<string, unknown>>(r.nodes).map((n) => ({
    id: String(n.id ?? ""),
    x: Number(n.x ?? 0),
    y: Number(n.y ?? 0),
    r: Number(n.r ?? 11),
    lines: arr<string>(n.lines),
    colorKey: typeof n.colorKey === "string" ? n.colorKey : undefined,
    item: String(n.item ?? ""),
    letter: typeof n.letter === "string" && n.letter.length > 0 ? n.letter : undefined,
  }));

  return {
    updatedAt: String(r.updatedAt ?? ""),
    updatedAtLabel: String(r.updatedAtLabel ?? ""),
    progress: {
      pct: Number(progress.pct ?? 0),
      done: Number(progress.done ?? 0),
      pending: Number(progress.pending ?? 0),
      total: Number(progress.total ?? 0),
    },
    flowCounts: {
      ok: Number(flowCounts.ok ?? 0),
      risk: Number(flowCounts.risk ?? 0),
      stuck: Number(flowCounts.stuck ?? 0),
    },
    palette,
    viewBox: String(r.viewBox ?? "0 0 1000 600"),
    groups: arr<Group>(r.groups),
    nodes,
    pipes: arr<Pipe>(r.pipes),
    items,
    sessions: arr<Sesion>(r.sessions).map((s) => ({
      ...s,
      lastCheckLabel: s.lastCheckLabel ?? "",
      evidencia: s.evidencia ?? "",
      estado: s.estado ?? "",
      name: s.name ?? s.id,
      bot: s.bot ?? "",
      target: s.target ?? "",
      id: s.id ?? "",
    })),
    done: arr(r.done),
    pending: arr(r.pending),
  };
}

/** Tablero base: el JSON del repo (se usa de respaldo y como base del estado en vivo). */
export const board = normalizar(raw);
