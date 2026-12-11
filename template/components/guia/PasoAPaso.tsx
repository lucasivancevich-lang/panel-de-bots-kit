"use client";

import { useState } from "react";
import { CLAVE_CERO, FASES, OBLIGATORIOS, OPCIONALES, PASOS, promptPaso } from "@/lib/guia";
import { useTildados } from "@/lib/guia-store";
import { Bloques, EnLinea } from "./Texto";
import Copiar from "./Copiar";

const IDS = PASOS.map((p) => p.id);

export default function PasoAPaso() {
  const { tildados, alternar, reiniciar } = useTildados(CLAVE_CERO, IDS);
  const [manual, setManual] = useState<Record<string, boolean>>({});
  const [confirmar, setConfirmar] = useState(false);

  const hechosObl = OBLIGATORIOS.filter((p) => tildados.has(p.id)).length;
  const hechosOpc = OPCIONALES.filter((p) => tildados.has(p.id)).length;
  const pct = Math.round((hechosObl / OBLIGATORIOS.length) * 100);
  const completo = hechosObl === OBLIGATORIOS.length;
  const primerPendiente = OBLIGATORIOS.find((p) => !tildados.has(p.id))?.id;

  const abierto = (id: string) => manual[id] ?? id === primerPendiente;
  const abrir = (id: string, v: boolean) => setManual((m) => ({ ...m, [id]: v }));

  return (
    <div className="g-cero">
      <div className="g-progreso" role="region" aria-label="Tu progreso">
        <div className="g-progreso-fila">
          <strong className="g-prog-num">{pct}%</strong>
          <span className="g-prog-txt">
            {hechosObl} de {OBLIGATORIOS.length} pasos
            {OPCIONALES.length > 0 && <span className="g-mut"> · opcionales {hechosOpc}/{OPCIONALES.length}</span>}
          </span>
          <span className="g-relleno" />
          {confirmar ? (
            <span className="g-confirma">
              ¿Borrar todo?{" "}
              <button type="button" className="g-link peligro" onClick={() => { reiniciar(); setManual({}); setConfirmar(false); }}>Sí, empezar de nuevo</button>{" "}
              <button type="button" className="g-link" onClick={() => setConfirmar(false)}>No</button>
            </span>
          ) : (
            <button type="button" className="g-link" onClick={() => setConfirmar(true)} disabled={tildados.size === 0}>Reiniciar progreso</button>
          )}
        </div>
        <div className="g-barra" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Progreso de la guía">
          <i style={{ width: `${pct}%` }} />
        </div>
      </div>

      <div className="g-cuerpo">
        <nav className="g-indice" aria-label="Índice de pasos">
          <ol>
            {PASOS.map((p, i) => (
              <li key={p.id}>
                <a href={`#paso-${p.id}`} onClick={() => abrir(p.id, true)} className={tildados.has(p.id) ? "hecho" : ""}>
                  <span className="g-punto" aria-hidden>{tildados.has(p.id) ? "✔" : i + 1}</span>
                  <span>{p.titulo}</span>
                  {p.opcional && <em>opc.</em>}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="g-pasos">
          {FASES.map((fase) => (
            <section key={fase} aria-label={fase}>
              <h2 className="g-fase">{fase}</h2>
              {PASOS.map((p, i) =>
                p.fase !== fase ? null : (
                  <article key={p.id} id={`paso-${p.id}`} className={`g-paso${tildados.has(p.id) ? " hecho" : ""}${abierto(p.id) ? " abierto" : ""}`}>
                    <header className="g-paso-cab">
                      <label className="g-check">
                        <input type="checkbox" checked={tildados.has(p.id)} onChange={() => alternar(p.id)} aria-label={`Ya hice el paso ${i + 1}: ${p.titulo}`} />
                        <span className="g-caja" aria-hidden>✔</span>
                      </label>
                      <button type="button" className="g-paso-tit" aria-expanded={abierto(p.id)} onClick={() => abrir(p.id, !abierto(p.id))}>
                        <span className="g-n">{i + 1}</span>
                        <span className="g-tit">
                          <span aria-hidden>{p.emoji}</span> {p.titulo}
                        </span>
                        <span className="g-meta">
                          {p.opcional && <span className="g-chip opc">opcional</span>}
                          <span className="g-chip">~{p.minutos} min</span>
                          <span className="g-flecha" aria-hidden>▾</span>
                        </span>
                      </button>
                    </header>

                    {abierto(p.id) && (
                      <div className="g-paso-cuerpo">
                        <div className="g-que"><span>¿Qué es esto?</span><p><EnLinea x={p.queEs} /></p></div>
                        <h3>Qué hacer</h3>
                        <Bloques bloques={p.hacer} copiar={(x) => <Copiar texto={x} chico />} />
                        <div className="g-listo"><span aria-hidden>🟢</span> <p><strong>Sabés que está listo cuando:</strong> <EnLinea x={p.listo} /></p></div>

                        {p.trabado && (
                          <details className="g-trabado">
                            <summary>¿Se trabó?</summary>
                            <ul className="g-lista">{p.trabado.map((t, k) => <li key={k}><EnLinea x={t} /></li>)}</ul>
                          </details>
                        )}

                        <details className="g-ia">
                          <summary>🤖 Pedile ayuda a tu IA</summary>
                          <p>Copiá este mensaje, pegalo en tu asistente (ChatGPT, Claude, Grok, el que uses) y completá la última línea. <strong>No le pegues claves ni tokens.</strong></p>
                          <pre className="g-prompt">{promptPaso(p, i + 1)}</pre>
                          <Copiar texto={promptPaso(p, i + 1)} etiqueta="Copiar mensaje" chico />
                        </details>

                        <div className="g-paso-pie">
                          <button type="button" className={`g-btn ${tildados.has(p.id) ? "" : "primario"}`} onClick={() => alternar(p.id)}>
                            {tildados.has(p.id) ? "↩ Desmarcar" : "✔ Ya lo hice"}
                          </button>
                        </div>
                      </div>
                    )}
                  </article>
                ),
              )}
            </section>
          ))}

          <section className={`g-final${completo ? " listo" : ""}`} aria-live="polite">
            {completo ? (
              <>
                <h2>🟢 ¡Tu tablero está vivo!</h2>
                <p>Hiciste todos los pasos obligatorios. Ahora tus bots tienen un lugar donde decir la verdad. Si te quedaron opcionales, están en el índice.</p>
              </>
            ) : (
              <>
                <h2>Falta poco</h2>
                <p>Te quedan {OBLIGATORIOS.length - hechosObl} pasos obligatorios. Cada vez que tildes uno, la barra de arriba se pone más verde.</p>
              </>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
