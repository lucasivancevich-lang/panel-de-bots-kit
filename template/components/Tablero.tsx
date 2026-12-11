"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { ACCIONES, NOMBRE_ASISTENTE, buscarAccion } from "@/config/actions";
import { board as base, type Board, type Item, type Pipe } from "@/lib/board";
import { COLOR_ESTADO } from "@/lib/colores";
import Red from "@/components/Red";
import { BoardProvider, useBoard } from "@/components/BoardContext";
import { TEXTO_ESTADO, TEXTO_TUBERIA, etiquetaChequeo, reevaluarTuberias } from "@/lib/estado";
import { VENTANA_MIN, useAjustes } from "@/lib/ajustes";
import Panel from "@/components/Panel";
import { useRelojMs } from "@/lib/reloj";
import { esReparable, ordenReparar } from "@/lib/reparar";
import Botonera, { Tarjeta, postOrden, useToast } from "@/components/Botonera";

// La paleta no cambia con el estado en vivo: sale del JSON base.
const { palette } = base;
export { BoardProvider };
const CLASE_RIESGO = { "Sin riesgo": "ok", Bajo: "warn", Alto: "danger" } as const;
/** ¿Están configuradas las órdenes (webhook)? Si no, los botones se muestran desactivados con una explicación. */
const OrdenesCtx = createContext(false);
const SIN_ORDENES = "Las órdenes están desactivadas: configurá ORDEN_WEBHOOK_URL (ver README).";

export function Hoja({ titulo, onCerrar, children, color }: { titulo: ReactNode; onCerrar: () => void; children: ReactNode; color?: string }) {
  return (
    <>
      <div className="fondo" onClick={onCerrar} aria-hidden="true" />
      <section className="hoja" role="dialog" aria-modal="false" style={color ? { borderColor: color } : undefined}>
        <div className="hoja-hd">
          <div className="agarre" aria-hidden="true" />
          <h2>{titulo}</h2>
          <button className="hbtn" onClick={onCerrar} aria-label="Cerrar">✕</button>
        </div>
        <div className="hoja-cuerpo">{children}</div>
      </section>
    </>
  );
}

function cadaTexto(min: number): string {
  if (min % 1440 === 0) return `cada ${min / 1440} d`;
  if (min % 60 === 0) return `cada ${min / 60} h`;
  return `cada ${min} min`;
}

/** Qué evidencia real alimenta cada tubería de esta ficha: último dato, fuente y cada cuánto se espera. */
function Evidencia({ pipes }: { pipes: Pipe[] }) {
  const aj = useAjustes();
  const ms = useRelojMs();
  if (pipes.length === 0) return null;
  return (
    <>
      <h3>Evidencia de la tubería</h3>
      {pipes.map((p) => {
        const est = p.estado ?? "sin_evidencia";
        return (
          <div className={`evid ${est}`} key={p.id}>
            <p>
              <strong>{TEXTO_TUBERIA[est]}</strong>
              {p.visto ? ` · último dato ${p.ultimo} (${p.hace})` : p.derivado && p.hace ? ` · último dato de las tuberías que la alimentan ${p.ultimo} (${p.hace})` : " · todavía no hay ningún dato registrado"}
              {p.visto && ms > 0 && ms - Date.parse(p.visto) > VENTANA_MIN[aj.ventana] * 60_000 ? ` · fuera de la ventana de ${aj.ventana}` : ""}
            </p>
            <p className="mini">
              {p.modo === "periodico" && p.cada ? `Se espera ${cadaTexto(p.cada)}. ` : p.modo === "evento" ? "Solo se mueve cuando hay algo para mandar. " : ""}
              {p.chequeo && p.chequeo !== p.visto ? `Último chequeo ${etiquetaChequeo(p.chequeo)}. ` : ""}
              {p.fuente ? `Fuente: ${p.fuente}.` : ""}
            </p>
            {p.detalle && <p className="mini">{p.detalle}</p>}
            {p.derivado && <p className="mini">{p.derivado}</p>}
          </div>
        );
      })}
    </>
  );
}

export function Detalle({ item, avisar }: { item: Item; avisar: (m: string, e?: boolean) => void }) {
  const board = useBoard();
  const ordenes = useContext(OrdenesCtx);
  const [confirmando, setConfirmando] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const reparable = esReparable(item, board.sessions);
  const orden = ordenReparar(item, board.sessions);
  const accionRep = buscarAccion(orden.action);

  const botones = (item.actions ?? []).flatMap((a, i) => {
    const accion = buscarAccion(a.action);
    if (!accion) return [];
    let inicial: string | undefined;
    if (a.action === "revivir_conexion") inicial = a.prefill?.sesion;
    else if (a.prefill?.texto) inicial = a.prefill.texto;
    return [<Tarjeta key={`${item.id}-${i}`} accion={accion} inicial={inicial} avisar={avisar} />];
  });
  const libre = ACCIONES.find((a) => a.id === "free_order");

  async function reparar() {
    setEnviando(true);
    const r = await postOrden(orden.action, orden.target);
    setEnviando(false);
    setConfirmando(false);
    if (r.ok) avisar(`Orden de reparación enviada a ${NOMBRE_ASISTENTE}`);
    else avisar(r.error ?? "No se pudo enviar la orden.", true);
  }

  return (
    <>
      <p className="estado-linea">
        <span className={`badge ${item.kind}`}>{item.badge}</span>
        <span className="resp">Responsable: {item.owner}</span>
      </p>
      <h3>Por qué</h3>
      <p>{item.why}</p>
      <Evidencia pipes={board.pipes.filter((p) => p.item === item.id)} />
      <h3>Riesgo</h3>
      <p className={`riesgo ${CLASE_RIESGO[item.risk]}`}>
        <strong>{item.risk}.</strong> {item.riskWhy}
      </p>
      <h3>Qué hacer</h3>
      <ol>{(item.steps ?? []).map((s, i) => <li key={i}>{s}</li>)}</ol>

      {reparable && !ordenes && <p className="mini">{SIN_ORDENES}</p>}
      {reparable && ordenes && (
        <div className={`reparar ${confirmando ? "conf" : ""}`}>
          {!confirmando ? (
            <button className="btn rep" onClick={() => setConfirmando(true)}>🔧 Intentar reparar</button>
          ) : (
            <>
              <p className="confirma">
                Riesgo: {item.risk}. {item.riskWhy}
                {accionRep && accionRep.riesgo !== "Sin riesgo" ? ` ${accionRep.riesgoTexto}` : ""}
              </p>
              <p className="mini">
                {orden.action === "revivir_conexion"
                  ? `Se le pide a ${NOMBRE_ASISTENTE} revivir esta conexión. Si pide un código o una clave, lo hacés vos.`
                  : `Se le manda a ${NOMBRE_ASISTENTE} una orden para intentar repararlo, informándote el riesgo antes de actuar.`}
              </p>
              <div className="fila">
                <button className="btn rep" disabled={enviando} onClick={reparar}>
                  {enviando ? "Enviando…" : "Sí, intentar reparar"}
                </button>
                <button className="btn ghost" disabled={enviando} onClick={() => setConfirmando(false)}>Cancelar</button>
              </div>
            </>
          )}
        </div>
      )}

      <details className="mas">
        <summary>Más órdenes</summary>
        <div className="ordenes">
          {botones}
          {item.link && (
            <a className="linkbtn" href={item.link} target="_blank" rel="noopener noreferrer">Abrir enlace ↗</a>
          )}
          {libre && <Tarjeta key={`${item.id}-libre`} accion={libre} titulo="Orden libre" avisar={avisar} />}
        </div>
      </details>
    </>
  );
}

function Listas({ mandar, ocupado }: { mandar: (id: string, action: string, target: string) => void; ocupado: string | null }) {
  const board = useBoard();
  const ordenes = useContext(OrdenesCtx);
  const sesiones = board.sessions ?? [];
  const viva = sesiones.filter((s) => s.estado === "viva").length;
  return (
    <>
      <h3>Conexiones vigiladas · {viva} de {sesiones.length} OK</h3>
      {sesiones.map((s) => (
        <div className="fila-s" key={s.id}>
          <div>
            <strong>{s.name}</strong> · {s.bot}
            <small style={{ color: s.estado === "viva" ? palette.done : s.estado === "caida" ? palette.red : palette.pend }}>
              {TEXTO_ESTADO[s.estado] ?? s.estado} · último chequeo {s.lastCheckLabel}
            </small>
          </div>
          <button className="btn ghost" disabled={!ordenes || ocupado === s.id} title={ordenes ? undefined : SIN_ORDENES} onClick={() => mandar(s.id, "revivir_conexion", s.target)}>
            {ocupado === s.id ? "Enviando…" : "Revivir"}
          </button>
        </div>
      ))}
      <h3>Para llegar al 100 % · faltan {(board.pending ?? []).length}</h3>
      {(board.pending ?? []).map((p, i) => (
        <div className="pend" key={i}><span>{p.text}</span><span className="own">{p.owner}</span></div>
      ))}
      <details className="mas">
        <summary>Hecho ({(board.done ?? []).length})</summary>
        {(board.done ?? []).map((d, i) => (
          <div className="pend" key={i}><span>{d.text}</span><span className="own">{d.when}</span></div>
        ))}
      </details>
    </>
  );
}

type Hoja = { t: "item"; id: string } | { t: "acciones" } | { t: "listas" } | null;

/** De dónde salió el estado: Edge Config, endpoint JSON, datos de ejemplo o nada (base sin evidencia). */
export type FuenteEstado = "edge-config" | "json" | "ejemplo" | "base";

export default function Tablero({ salir, board = base, fuente = "ejemplo", ordenes = false }: { salir?: ReactNode; board?: Board; fuente?: FuenteEstado; ordenes?: boolean }) {
  const aj = useAjustes();
  // La hora del navegador arranca después de hidratar (sin diferencias con el HTML del servidor) y se refresca cada 20 s.
  const ms = useRelojMs();
  const ahora = useMemo(() => (ms ? new Date(ms) : null), [ms]);
  // El estado de las tuberías se reevalúa acá con el slider de «reposo» y la hora real (el servidor usa 60 min).
  const vivo = useMemo(() => (ahora ? reevaluarTuberias(board, ahora, aj.reposoMin) : board), [board, ahora, aj.reposoMin]);
  return (
    <BoardProvider value={vivo}>
      <OrdenesCtx.Provider value={ordenes}>
        <TableroInterno salir={salir} ahora={ahora} fuente={fuente} />
      </OrdenesCtx.Provider>
    </BoardProvider>
  );
}

function TableroInterno({ salir, ahora, fuente }: { salir?: ReactNode; ahora: Date | null; fuente: FuenteEstado }) {
  const ordenes = useContext(OrdenesCtx);
  const aj = useAjustes();
  const board = useBoard();
  const itemPorId = useMemo(() => new Map(board.items.map((i) => [i.id, i])), [board.items]);
  const [hoja, setHoja] = useState<Hoja>(null);
  const [ocupado, setOcupado] = useState<string | null>(null);
  const { avisar, nodo } = useToast();
  const { progress: pr, flowCounts: fc } = board;
  const sel = hoja?.t === "item" ? hoja.id : null;
  const item = sel ? itemPorId.get(sel) : undefined;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setHoja(null); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  async function mandar(id: string, action: string, target: string) {
    setOcupado(id);
    const r = await postOrden(action, target);
    setOcupado(null);
    if (r.ok) avisar(`Orden enviada a ${NOMBRE_ASISTENTE}`);
    else avisar(r.error ?? "No se pudo enviar la orden.", true);
  }

  const colItem = item ? COLOR_ESTADO[item.kind] : undefined;

  return (
    <main className={`fs lc${aj.solo ? " solo" : ""}${aj.noche ? " noche" : ""}${aj.anim ? "" : " sin-anim"}`}>
      <header className="fs-hd">
        <h1>PANEL DE BOTS</h1>
        <div className="pct" aria-label={`Avance ${pr.pct} por ciento`}>
          {pr.pct} %
          <div className="bar"><i style={{ width: `${pr.pct}%` }} /></div>
        </div>
        <span className="relleno" />
        {fuente === "ejemplo" && (
          <a className="hbtn guia-btn" href="/guia" title="Guía interactiva para armar tu propio tablero">
            <span className="largo">Armá el tuyo: guía paso a paso →</span><span className="corto">Guía</span>
          </a>
        )}
        {fuente === "ejemplo" && <span className="chip warn demo" title="No hay estado en vivo configurado: se muestran datos de ejemplo.">EJEMPLO</span>}
        {fuente === "base" && <span className="chip danger" title="La fuente de estado configurada no respondió: todo se ve gris.">SIN DATOS EN VIVO</span>}
        <button className="hbtn" disabled={!ordenes || ocupado === "refresh"} onClick={() => mandar("refresh", "refresh_board", "")}
          title={ordenes ? "Actualizar el tablero" : SIN_ORDENES} aria-label="Actualizar el tablero">{ocupado === "refresh" ? "…" : "↻"}</button>
        <button className="hbtn" onClick={() => setHoja({ t: "listas" })}>Listas</button>
        <button className="hbtn" onClick={() => setHoja({ t: "acciones" })}>Acciones</button>
        {salir}
        <span className="chips">
          <span className="chip ok">OK {fc.ok}</span>
          <span className="chip warn">RIESGO {fc.risk}</span>
          <span className="chip danger">TRABADOS {fc.stuck}</span>
        </span>
      </header>

      <div className="red-wrap">
        <Red sel={sel} onSel={(id) => setHoja({ t: "item", id })} />
      </div>

      <footer className="lc-pie">
        <ul className="lc-leyenda" aria-label="Estados de las tuberías">
          <li><i className="sw fluye" />Fluye</li>
          <li><i className="sw error" />Con error</li>
          <li><i className="sw viejo" />Sin dato reciente</li>
          <li><i className="sw reposo" />Reposo</li>
          <li><i className="sw sin" />Sin evidencia</li>
        </ul>
        <Panel ahora={ahora} />
        <p className="lc-act">Tocá un nodo o una tubería · {fuente === "ejemplo" ? "datos de ejemplo · " : ""}{board.updatedAtLabel.replace(/ \d{4}/, "").replace(/ \(.*\)/, "")}</p>
      </footer>

      {hoja?.t === "item" && item && (
        <Hoja titulo={item.title} onCerrar={() => setHoja(null)} color={colItem}>
          <Detalle key={item.id} item={item} avisar={avisar} />
        </Hoja>
      )}
      {hoja?.t === "listas" && (
        <Hoja titulo="Listas" onCerrar={() => setHoja(null)}>
          <Listas mandar={mandar} ocupado={ocupado} />
        </Hoja>
      )}
      {hoja?.t === "acciones" && (
        <Hoja titulo="Acciones" onCerrar={() => setHoja(null)}>
          <p className="sub">{ordenes ? `Tocá un botón y ${NOMBRE_ASISTENTE} se encarga.` : SIN_ORDENES}</p>
          <Botonera acciones={ACCIONES} />
        </Hoja>
      )}
      {nodo}
    </main>
  );
}
