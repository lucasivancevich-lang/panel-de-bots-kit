import type { Metadata } from "next";
import Link from "next/link";
import AccionesMd, { PromptListo } from "@/components/guia/AccionesMd";
import Rapido from "@/components/guia/Rapido";
import { NOMBRE_GUIA } from "@/lib/guia";

export const metadata: Metadata = { title: `Ya tengo idea · ${NOMBRE_GUIA}` };

export default function Idea() {
  return (
    <>
      <p className="g-migas"><Link href="/guia">← Elegir otro camino</Link></p>
      <section className="g-hero chico">
        <p className="g-sobre">Camino 2 · para quien ya maneja</p>
        <h1>Ya tengo idea</h1>
        <p className="g-bajada">Bajá la guía en Markdown, pasásela a tu IA y que arme el tablero. O seguí la checklist de abajo por tu cuenta.</p>
      </section>

      <section className="g-panel" aria-label="Descargar la guía">
        <h2 className="g-titulo-sec">1 · La guía en Markdown</h2>
        <p className="g-sub">Idea, arquitectura, formato del estado, reglas de colores, publicación, widgets y seguridad, en un solo archivo.</p>
        <AccionesMd />
      </section>

      <section className="g-panel" aria-label="Mensaje para tu IA">
        <h2 className="g-titulo-sec">2 · Pasale este MD a tu IA</h2>
        <p className="g-sub">Pegá este mensaje en tu asistente, adjuntá el archivo (o dejá el link) y que lo arme con vos.</p>
        <PromptListo />
        <p className="g-chico">Tip: si tu IA tiene acceso a la terminal y a tu GitHub, pedile que trabaje sobre tu fork. Los tokens cargalos vos en Vercel, no en el chat.</p>
      </section>

      <section className="g-panel" aria-label="Checklist rápida">
        <h2 className="g-titulo-sec">3 · Checklist compacta</h2>
        <p className="g-sub">Lo mismo que el paso a paso, pero en una línea por punto. Se guarda en este navegador.</p>
        <Rapido />
      </section>

      <p className="g-chico g-centro">¿Preferís que te lleven de la mano? <Link href="/guia/cero">Probá «Arranco de cero» →</Link></p>
    </>
  );
}
