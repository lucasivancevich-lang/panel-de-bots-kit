"use client";

import { useEffect, useRef, useState } from "react";
import { useBoard } from "@/components/BoardContext";
import { LIMITES, guardarAjustes, restaurarAjustes, useAjustes, type Ventana } from "@/lib/ajustes";
import { calcularContadores, type Contador } from "@/lib/contadores";

const VENTANAS: Ventana[] = ["1h", "24h", "7d"];

/** Número con dígitos de panel que «corre» hasta el valor nuevo. Sin dato real: «—». */
function Digitos({ valor, anim }: { valor: number | null; anim: boolean }) {
  const [n, setN] = useState(valor ?? 0); // el HTML del servidor ya trae el valor real; al montar, cuenta desde 0
  const previo = useRef(0);
  useEffect(() => {
    if (valor === null || !anim) { previo.current = valor ?? 0; return; }
    const desde = previo.current, t0 = performance.now(), dur = 900;
    let id = 0;
    const paso = (t: number) => {
      const k = Math.min(1, (t - t0) / dur);
      const v = Math.round(desde + (valor - desde) * (1 - Math.pow(1 - k, 3)));
      previo.current = v; setN(v);
      if (k < 1) id = requestAnimationFrame(paso);
    };
    id = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(id);
  }, [valor, anim]);
  if (valor === null) return <span className="dg dg-vacio" aria-label="sin datos">—</span>;
  const mostrado = anim ? n : valor;
  return <>{String(mostrado).split("").map((d, i) => <span className="dg" key={i}>{d}</span>)}</>;
}

function Cont({ c, anim, i }: { c: Contador; anim: boolean; i: number }) {
  const sinDato = c.valor === null;
  return (
    <div className={`lc-cont c${i % 6}${sinDato ? " sin" : ""}`} title={sinDato ? `sin datos todavía · ${c.ayuda}` : c.ayuda} tabIndex={0}
      aria-label={`${c.etiqueta}: ${sinDato ? "sin datos todavía" : `${c.valor}${c.de !== undefined ? ` de ${c.de}` : ""}${c.unidad ?? ""}`}`}>
      <span className="lc-cont-et">{c.etiqueta}</span>
      <span className="lc-cont-v" aria-hidden="true">
        <Digitos valor={c.valor} anim={anim} />
        {!sinDato && c.unidad ? <em>{c.unidad}</em> : null}
        {!sinDato && c.de !== undefined ? <em>/ {c.de}</em> : null}
      </span>
    </div>
  );
}

function Interruptor({ on, onChange, texto, clase }: { on: boolean; onChange: (v: boolean) => void; texto: string; clase: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} className={`lc-sw ${clase}${on ? " on" : ""}`} onClick={() => onChange(!on)}>
      <span className="lc-sw-t">{texto}</span>
      <span className="lc-sw-i" aria-hidden="true"><i /></span>
      <span className="lc-sw-e" aria-hidden="true">{on ? "SÍ" : "NO"}</span>
    </button>
  );
}

function Deslizador({ etiqueta, valor, texto, min, max, step, onChange, ayuda, clase }: {
  etiqueta: string; valor: number; texto: string; min: number; max: number; step: number; onChange: (v: number) => void; ayuda: string; clase: string;
}) {
  return (
    <label className={`lc-sl ${clase}`} title={ayuda}>
      <span className="lc-sl-hd"><span>{etiqueta}</span><b>{texto}</b></span>
      <input type="range" min={min} max={max} step={step} value={valor} onChange={(e) => onChange(Number(e.target.value))} aria-valuetext={texto} />
      <small>{ayuda}</small>
    </label>
  );
}

const textoRefresco = (s: number) => (s >= 60 && s % 60 === 0 ? `${s / 60} min` : `${s} s`);
const textoReposo = (m: number) => (m >= 60 && m % 60 === 0 ? `${m / 60} h` : `${m} min`);

export default function Panel({ ahora }: { ahora: Date | null }) {
  const board = useBoard();
  const aj = useAjustes();
  const [abierto, setAbierto] = useState(false);
  // Hasta que el navegador tenga hora propia, los contadores salen con la hora del tablero (sin diferencias al hidratar).
  const t = ahora ?? new Date(board.updatedAt && !Number.isNaN(Date.parse(board.updatedAt)) ? board.updatedAt : 0);
  const contadores = calcularContadores(board, t, aj.ventana);

  useEffect(() => {
    if (!abierto) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setAbierto(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [abierto]);

  return (
    <div className="pc" aria-label="Panel de control">
      <button type="button" className={`pc-btn${abierto ? " on" : ""}`} aria-expanded={abierto} aria-controls="lc-cajon" onClick={() => setAbierto((v) => !v)}>
        Panel <span aria-hidden="true">{abierto ? "▾" : "▴"}</span>
      </button>

      {abierto && (
        <div className="lc-cajon" id="lc-cajon" role="group" aria-label="Controles del tablero">
          <div className="lc-cajon-hd">
            <strong>Controles</strong>
            <span>Se guardan solo en este navegador. No cambian el estado real.</span>
            <button type="button" className="lc-mini" onClick={restaurarAjustes}>Restaurar</button>
            <button type="button" className="lc-mini x" onClick={() => setAbierto(false)} aria-label="Cerrar controles">✕</button>
          </div>
          <div className="pc-conts" role="list">
            {contadores.map((c, i) => <div role="listitem" key={c.id} className="lc-it"><Cont c={c} i={i} anim={aj.anim} /></div>)}
          </div>
          <div className="lc-cajon-sl">
            <Deslizador clase="s1" etiqueta="Actualizar cada" valor={aj.refresco} texto={textoRefresco(aj.refresco)} min={LIMITES.refresco[0]} max={LIMITES.refresco[1]} step={5}
              onChange={(v) => guardarAjustes({ refresco: v })} ayuda="Cada cuánto pide datos nuevos (15 s a 5 min)." />
            <Deslizador clase="s2" etiqueta="Reposo tras" valor={aj.reposoMin} texto={textoReposo(aj.reposoMin)} min={LIMITES.reposoMin[0]} max={LIMITES.reposoMin[1]} step={5}
              onChange={(v) => guardarAjustes({ reposoMin: v })} ayuda="Una tubería «por evento» deja de verse viva sin datos nuevos después de este tiempo." />
            <Deslizador clase="s3" etiqueta="Ventana de historia" valor={VENTANAS.indexOf(aj.ventana)} texto={aj.ventana} min={0} max={2} step={1}
              onChange={(v) => guardarAjustes({ ventana: VENTANAS[v] ?? "24h" })} ayuda="1 h · 24 h · 7 d: qué tan viejo puede ser un dato para contarlo." />
          </div>
          <div className="lc-cajon-sw">
            <Interruptor clase="w1" texto="Solo problemas" on={aj.solo} onChange={(v) => guardarAjustes({ solo: v })} />
            <Interruptor clase="w2" texto="Animaciones" on={aj.anim} onChange={(v) => guardarAjustes({ anim: v })} />
            <Interruptor clase="w3" texto="Modo noche" on={aj.noche} onChange={(v) => guardarAjustes({ noche: v })} />
          </div>
        </div>
      )}
    </div>
  );
}
