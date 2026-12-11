"use client";

import { MD_NOMBRE_ARCHIVO, MD_RUTA, PROMPT_AVANZADO } from "@/lib/guia";
import Copiar from "./Copiar";

export default function AccionesMd() {
  return (
    <div className="g-acciones">
      <a className="g-btn primario grande" href={MD_RUTA} download={MD_NOMBRE_ARCHIVO}>⬇ Bajar la guía (.md)</a>
      <Copiar
        etiqueta="Copiar todo el MD"
        hecho="MD copiado"
        clase="grande"
        cargar={async () => {
          const r = await fetch(MD_RUTA);
          if (!r.ok) throw new Error("md");
          return r.text();
        }}
      />
      <a className="g-btn grande" href={MD_RUTA} target="_blank" rel="noopener">Verla en el navegador</a>
    </div>
  );
}

export function PromptListo() {
  return (
    <div className="g-bloque-cod grande">
      <div className="g-bloque-cab">
        <span>Mensaje para tu IA</span>
        <Copiar texto={PROMPT_AVANZADO} etiqueta="Copiar mensaje" chico />
      </div>
      <pre>{PROMPT_AVANZADO}</pre>
    </div>
  );
}
