import type { ReactNode } from "react";
import type { Bloque } from "@/lib/guia";

/** Convierte **negrita**, *cursiva* y `código` en elementos de React (sin HTML crudo). */
export function EnLinea({ x }: { x: string }) {
  const partes = x.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g).filter(Boolean);
  return (
    <>
      {partes.map((t, i) => {
        if (t.startsWith("**") && t.endsWith("**")) return <strong key={i}>{t.slice(2, -2)}</strong>;
        if (t.startsWith("`") && t.endsWith("`")) return <code key={i} className="g-cod">{t.slice(1, -1)}</code>;
        if (t.startsWith("*") && t.endsWith("*") && t.length > 2) return <em key={i}>{t.slice(1, -1)}</em>;
        return t;
      })}
    </>
  );
}

export function Bloques({ bloques, copiar }: { bloques: Bloque[]; copiar: (x: string) => ReactNode }) {
  return (
    <>
      {bloques.map((b, i) => {
        switch (b.t) {
          case "p":
            return <p key={i}><EnLinea x={b.x} /></p>;
          case "ul":
            return <ul key={i} className="g-lista">{b.items.map((it, j) => <li key={j}><EnLinea x={it} /></li>)}</ul>;
          case "ol":
            return <ol key={i} className="g-lista g-num">{b.items.map((it, j) => <li key={j}><EnLinea x={it} /></li>)}</ol>;
          case "code":
            return (
              <div key={i} className="g-bloque-cod">
                <div className="g-bloque-cab">
                  <span>{b.etiqueta ?? "Código"}</span>
                  {copiar(b.x)}
                </div>
                <pre><code>{b.x}</code></pre>
              </div>
            );
          case "nota":
            return (
              <div key={i} className={`g-nota ${b.tono === "aviso" ? "aviso" : "tip"}`}>
                <span aria-hidden>{b.tono === "aviso" ? "⚠️" : "💡"}</span>
                <p><EnLinea x={b.x} /></p>
              </div>
            );
        }
      })}
    </>
  );
}
