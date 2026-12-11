"use client";

import { useRef, useState } from "react";
import { NOMBRE_ASISTENTE, type Accion } from "@/config/actions";

const CLASE: Record<Accion["riesgo"], string> = {
  "Sin riesgo": "ok",
  Bajo: "warn",
  Alto: "danger",
};

/** Envío compartido por todo el tablero: siempre por POST /api/orden. */
export async function postOrden(action: string, target: string): Promise<{ ok: boolean; error?: string }> {
  try {
    const r = await fetch("/api/orden", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, target }),
    });
    const data = (await r.json().catch(() => ({}))) as { error?: string };
    return r.ok ? { ok: true } : { ok: false, error: data.error ?? "No se pudo enviar la orden." };
  } catch {
    return { ok: false, error: "No hay conexión. Probá de nuevo." };
  }
}

export function Tarjeta({
  accion,
  avisar,
  inicial,
  titulo,
}: {
  accion: Accion;
  avisar: (m: string, error?: boolean) => void;
  /** Valor prefijado de la entrada (editable antes de enviar). */
  inicial?: string;
  titulo?: string;
}) {
  const e = accion.entrada;
  const [valor, setValor] = useState(inicial ?? (e.tipo === "opciones" ? e.opciones[0] : ""));
  const [confirmando, setConfirmando] = useState(false);
  const [enviando, setEnviando] = useState(false);

  async function enviar() {
    setEnviando(true);
    try {
      const r = await fetch("/api/orden", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: accion.id, target: valor }),
      });
      const data = (await r.json().catch(() => ({}))) as { error?: string };
      if (!r.ok) {
        avisar(data.error ?? "No se pudo enviar la orden.", true);
      } else {
        avisar(`Orden enviada a ${NOMBRE_ASISTENTE}`);
        if (e.tipo === "texto" && inicial === undefined) setValor("");
      }
    } catch {
      avisar("No hay conexión. Probá de nuevo.", true);
    } finally {
      setEnviando(false);
      setConfirmando(false);
    }
  }

  function tocar() {
    if (accion.riesgo === "Alto" && !confirmando) setConfirmando(true);
    else void enviar();
  }

  const vacio = e.tipo !== "ninguna" && valor.trim() === "";

  return (
    <section className={`card ${CLASE[accion.riesgo]}`}>
      <h2>{titulo ?? accion.label}</h2>
      <p>{accion.descripcion}</p>
      <p className={`riesgo ${CLASE[accion.riesgo]}`}>
        <strong>Riesgo: {accion.riesgo}.</strong> {accion.riesgoTexto}
      </p>
      {accion.aviso && <p className="aviso">{accion.aviso}</p>}

      {e.tipo === "texto" && (
        <textarea
          aria-label={e.etiqueta}
          placeholder={e.etiqueta}
          maxLength={e.maxLargo}
          rows={3}
          value={valor}
          onChange={(ev) => { setValor(ev.target.value); setConfirmando(false); }}
        />
      )}
      {e.tipo === "opciones" && (
        <select aria-label={e.etiqueta} value={valor} onChange={(ev) => setValor(ev.target.value)}>
          {e.opciones.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
      )}

      {confirmando && (
        <p className="confirma">¿Seguro? {accion.riesgoTexto} Tocá de nuevo para mandarla.</p>
      )}
      <div className="fila">
        <button className={`btn ${CLASE[accion.riesgo]}`} disabled={enviando || vacio} onClick={tocar}>
          {enviando ? "Enviando…" : confirmando ? "Sí, mandala" : "Mandar orden"}
        </button>
        {confirmando && !enviando && (
          <button className="btn ghost" onClick={() => setConfirmando(false)}>Cancelar</button>
        )}
      </div>
    </section>
  );
}

export function useToast() {
  const [toast, setToast] = useState<{ m: string; error: boolean } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  function avisar(m: string, error = false) {
    setToast({ m, error });
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), 4000);
  }

  const nodo = toast && (
    <div role="status" className={`toast ${toast.error ? "danger" : "ok"}`}>{toast.m}</div>
  );
  return { avisar, nodo };
}

export default function Botonera({ acciones }: { acciones: readonly Accion[] }) {
  const { avisar, nodo } = useToast();

  return (
    <>
      <div className="grid">
        {acciones.map((a) => <Tarjeta key={a.id} accion={a} avisar={avisar} />)}
      </div>
      {nodo}
    </>
  );
}
