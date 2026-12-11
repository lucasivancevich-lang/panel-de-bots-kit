"use client";

import { useState } from "react";
import { CHECKLIST_RAPIDO, CLAVE_IDEA } from "@/lib/guia";
import { useTildados } from "@/lib/guia-store";
import { EnLinea } from "./Texto";

const IDS = CHECKLIST_RAPIDO.map((i) => i.id);

export default function Rapido() {
  const { tildados, alternar, reiniciar } = useTildados(CLAVE_IDEA, IDS);
  const [confirmar, setConfirmar] = useState(false);
  const pct = Math.round((tildados.size / CHECKLIST_RAPIDO.length) * 100);
  return (
    <div>
      <div className="g-progreso estatico">
        <div className="g-progreso-fila">
          <strong className="g-prog-num">{pct}%</strong>
          <span className="g-prog-txt">{tildados.size} de {CHECKLIST_RAPIDO.length}</span>
          <span className="g-relleno" />
          {confirmar ? (
            <span className="g-confirma">
              ¿Borrar todo?{" "}
              <button type="button" className="g-link peligro" onClick={() => { reiniciar(); setConfirmar(false); }}>Sí</button>{" "}
              <button type="button" className="g-link" onClick={() => setConfirmar(false)}>No</button>
            </span>
          ) : (
            <button type="button" className="g-link" onClick={() => setConfirmar(true)} disabled={tildados.size === 0}>Reiniciar</button>
          )}
        </div>
        <div className="g-barra" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Progreso de la checklist"><i style={{ width: `${pct}%` }} /></div>
      </div>
      <ul className="g-rapido">
        {CHECKLIST_RAPIDO.map((it) => (
          <li key={it.id} className={tildados.has(it.id) ? "hecho" : ""}>
            <label>
              <span className="g-check">
                <input type="checkbox" checked={tildados.has(it.id)} onChange={() => alternar(it.id)} />
                <span className="g-caja" aria-hidden>✔</span>
              </span>
              <span className="g-rapido-txt">
                <strong><EnLinea x={it.titulo} /></strong>
                <span><EnLinea x={it.detalle} /></span>
              </span>
            </label>
          </li>
        ))}
      </ul>
    </div>
  );
}
