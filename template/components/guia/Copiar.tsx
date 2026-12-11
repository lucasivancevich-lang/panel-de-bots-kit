"use client";

import { useState } from "react";

/** Botón que copia un texto al portapapeles. `cargar` permite traer el texto recién al hacer clic (por ejemplo, un archivo). */
export default function Copiar({
  texto,
  cargar,
  etiqueta = "Copiar",
  hecho = "¡Copiado!",
  chico,
  clase = "",
}: {
  texto?: string;
  cargar?: () => Promise<string>;
  etiqueta?: string;
  hecho?: string;
  chico?: boolean;
  clase?: string;
}) {
  const [estado, setEstado] = useState<"" | "ok" | "error">("");

  async function copiar() {
    try {
      const t = texto ?? (cargar ? await cargar() : "");
      try {
        await navigator.clipboard.writeText(t);
      } catch {
        const ta = document.createElement("textarea");
        ta.value = t;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand("copy");
        ta.remove();
        if (!ok) throw new Error("copy");
      }
      setEstado("ok");
    } catch {
      setEstado("error");
    }
    setTimeout(() => setEstado(""), 2200);
  }

  return (
    <button type="button" className={`g-btn ${chico ? "chico" : ""} ${clase}`.trim()} onClick={copiar} aria-live="polite">
      {estado === "ok" ? `✔ ${hecho}` : estado === "error" ? "No se pudo copiar" : etiqueta}
    </button>
  );
}
