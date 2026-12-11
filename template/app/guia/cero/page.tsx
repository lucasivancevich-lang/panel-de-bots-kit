import type { Metadata } from "next";
import Link from "next/link";
import PasoAPaso from "@/components/guia/PasoAPaso";
import { GLOSARIO, NOMBRE_GUIA } from "@/lib/guia";

export const metadata: Metadata = { title: `Arranco de cero · ${NOMBRE_GUIA}` };

export default function Cero() {
  return (
    <>
      <p className="g-migas"><Link href="/guia">← Elegir otro camino</Link></p>
      <section className="g-hero chico">
        <p className="g-sobre">Camino 1 · cero conocimiento</p>
        <h1>Arranco de cero</h1>
        <p className="g-bajada">Vas a ir tildando casillas, de a una. Si algo no se entiende, abrí «¿Se trabó?» o pedile ayuda a tu IA con el mensaje listo de cada paso.</p>
      </section>

      <section className="g-caja-info" aria-label="Cómo usar esta guía">
        <div>
          <h2>🧭 Cómo se usa</h2>
          <ul className="g-lista">
            <li>Hacé los pasos en orden. Cada uno dice <strong>qué es</strong>, <strong>qué hacer</strong> y <strong>cómo saber que salió bien</strong>.</li>
            <li>Los pasos <strong>opcionales</strong> no cuentan para la barra: hacelos solo si los necesitás.</li>
            <li>Tu progreso se guarda en <strong>este navegador</strong>. Si cambiás de compu o de navegador, arrancás de nuevo (no se sube a ningún lado).</li>
            <li>Los nombres de los botones en Vercel y GitHub cambian de vez en cuando. Si no encontrás uno igual, buscá uno parecido.</li>
          </ul>
        </div>
        <div>
          <h2>🤖 Tu IA como copiloto</h2>
          <ul className="g-lista">
            <li>Cada paso tiene un botón <strong>«Pedile ayuda a tu IA»</strong> con un mensaje ya escrito. Pegalo en ChatGPT, Claude, Grok o el que uses.</li>
            <li>Contale qué ves en pantalla (o pegale el mensaje de error) y que te guíe de a un clic.</li>
            <li><strong>Nunca</strong> le pegues claves, tokens ni contraseñas. Usá siempre un relleno como <code className="g-cod">TU_TOKEN</code>.</li>
          </ul>
        </div>
      </section>

      <section aria-label="Diccionario de bolsillo">
        <h2 className="g-titulo-sec">📖 Diccionario de bolsillo</h2>
        <p className="g-sub">Las palabras raras, en criollo. Volvé acá cuando una te suene a chino.</p>
        <div className="g-glosario">
          {GLOSARIO.map((g) => (
            <details key={g.palabra} className="g-term">
              <summary><span aria-hidden>{g.emoji}</span> {g.palabra}</summary>
              <p>{g.def}</p>
            </details>
          ))}
        </div>
      </section>

      <PasoAPaso />
    </>
  );
}
