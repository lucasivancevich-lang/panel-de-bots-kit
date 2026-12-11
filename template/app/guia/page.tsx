import Link from "next/link";
import { BAJADA_GUIA, NOMBRE_GUIA, OBLIGATORIOS, PASOS } from "@/lib/guia";

export default function GuiaInicio() {
  return (
    <>
      <section className="g-hero">
        <p className="g-sobre">Kit «Panel de bots»</p>
        <h1>{NOMBRE_GUIA}</h1>
        <p className="g-bajada">{BAJADA_GUIA}</p>
        <div className="g-tuberia" aria-hidden>
          <i /><i className="roja" /><i className="gris" />
        </div>
        <p className="g-chico">🟢 verde = hay un dato real &nbsp;·&nbsp; 🔴 rojo = falló &nbsp;·&nbsp; ⚪ gris = no llegó nada</p>
      </section>

      <section className="g-caminos" aria-label="Elegí tu camino">
        <h2 className="g-titulo-sec">¿Cómo venís vos con esto?</h2>
        <div className="g-dos">
          <Link href="/guia/cero" className="g-camino verde">
            <span className="g-camino-emoji" aria-hidden>🌱</span>
            <h3>Arranco de cero</h3>
            <p>No sé qué es GitHub, ni Vercel, ni un deploy. Quiero que me lleven de la mano, con palabras de todos los días.</p>
            <ul>
              <li>{OBLIGATORIOS.length} pasos obligatorios y {PASOS.length - OBLIGATORIOS.length} opcionales</li>
              <li>Casillas «ya lo hice» y barra de progreso</li>
              <li>Tu avance queda guardado en este navegador</li>
            </ul>
            <span className="g-ir">Empezar el paso a paso →</span>
          </Link>

          <Link href="/guia/idea" className="g-camino celeste">
            <span className="g-camino-emoji" aria-hidden>⚡</span>
            <h3>Ya tengo idea</h3>
            <p>Manejo GitHub y Vercel. Quiero el resumen y la guía en Markdown para pasársela a mi IA y que lo arme.</p>
            <ul>
              <li>Descarga de la guía en .md con un clic</li>
              <li>Mensaje listo para pegarle a tu IA</li>
              <li>Checklist compacta de 10 puntos</li>
            </ul>
            <span className="g-ir">Ir directo al grano →</span>
          </Link>
        </div>
      </section>

      <section className="g-queesto">
        <h2 className="g-titulo-sec">¿Qué vas a tener al final?</h2>
        <div className="g-tres">
          <div><span aria-hidden>🛰️</span><h3>Un tablero en vivo</h3><p>Una red de bots dibujada con avenidas de neón que muestra si de verdad están pasando datos.</p></div>
          <div><span aria-hidden>💸</span><h3>Gratis</h3><p>Todo entra en el plan Hobby de Vercel y en una cuenta de GitHub. Sin tarjeta.</p></div>
          <div><span aria-hidden>📱</span><h3>En tu celu</h3><p>Un widget para iPhone (Scriptable) y tres opciones para Android.</p></div>
        </div>
      </section>
    </>
  );
}
