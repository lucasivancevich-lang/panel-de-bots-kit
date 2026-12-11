"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Grilla from "./Grilla";
import { REPO_URL } from "@/lib/guia";

// El reproductor (y el script de YouTube) solo se carga si la página lo pide.
const Reproductor = dynamic(() => import("./Reproductor"), { ssr: false });

const GUIA_URL = "https://panel-de-bots-kit.vercel.app/guia";

const SECCIONES = [
  { id: "gancho", nombre: "Inicio", tono: 0 },
  { id: "problema", nombre: "El problema", tono: 1 },
  { id: "idea", nombre: "La idea", tono: 0 },
  { id: "tablero", nombre: "En vivo", tono: 0 },
  { id: "como", nombre: "Cómo anda", tono: 0 },
  { id: "celu", nombre: "En tu celu", tono: 1 },
  { id: "armalo", nombre: "Armalo vos", tono: 0 },
  { id: "cierre", nombre: "Cierre", tono: 1 },
] as const;

/** Grilla de celdas que se «desarman» en píxeles al entrar la sección. Delays deterministas (sin random → sin errores de hidratación). */
function Derezz({ s }: { s: number }) {
  const celdas = Array.from({ length: 96 }, (_, i) => ((i * 37 + s * 53 + ((i * i) % 17) * 7) % 41) / 41);
  return (
    <div className="p-derezz" aria-hidden>
      {celdas.map((d, i) => <i key={i} style={{ animationDelay: `${(d * 0.7).toFixed(2)}s` }} />)}
    </div>
  );
}

/** Estela de moto de luz que se dibuja con el scroll de la sección (usa --p, de 0 a 1). */
function Estela({ d, color = "cel", clase = "" }: { d: string; color?: "cel" | "nar"; clase?: string }) {
  return (
    <svg className={`p-estela ${color} ${clase}`} viewBox="0 0 1000 600" preserveAspectRatio="none" aria-hidden>
      <path d={d} pathLength={1} className="glow" />
      <path d={d} pathLength={1} className="nucleo" />
    </svg>
  );
}

function Titulo({ children, nivel = 2 }: { children: string; nivel?: 1 | 2 }) {
  const T = nivel === 1 ? "h1" : "h2";
  return <T className="p-glitch" data-text={children}>{children}</T>;
}

export default function Presentacion({ conMusica = false }: { conMusica?: boolean }) {
  const [actual, setActual] = useState(0);
  const [progreso, setProgreso] = useState(0);
  const raiz = useRef<HTMLDivElement>(null);
  const secciones = useRef<HTMLElement[]>([]);
  const actualRef = useRef(0);

  // Progreso por sección (--p) y sección actual.
  useEffect(() => {
    secciones.current = Array.from(raiz.current?.querySelectorAll<HTMLElement>(".p-sec") ?? []);
    let raf = 0;
    const calcular = () => {
      raf = 0;
      const vh = window.innerHeight;
      let act = 0;
      secciones.current.forEach((el, i) => {
        if (!el) return;
        const r = el.getBoundingClientRect();
        const p = Math.max(0, Math.min(1, 1 - r.top / vh));
        el.style.setProperty("--p", p.toFixed(3));
        if (r.top <= vh * 0.45) act = i;
      });
      if (act !== actualRef.current) { actualRef.current = act; setActual(act); }
      const max = document.documentElement.scrollHeight - vh;
      setProgreso(max > 0 ? window.scrollY / max : 0);
    };
    const pedir = () => { if (!raf) raf = requestAnimationFrame(calcular); };
    calcular();
    window.addEventListener("scroll", pedir, { passive: true });
    window.addEventListener("resize", pedir);
    return () => { window.removeEventListener("scroll", pedir); window.removeEventListener("resize", pedir); cancelAnimationFrame(raf); };
  }, []);

  // Clase .activa cuando la sección entra (dispara derezz y animaciones de entrada).
  useEffect(() => {
    const io = new IntersectionObserver(
      (entradas) => entradas.forEach((e) => { if (e.isIntersecting) e.target.classList.add("activa"); }),
      { threshold: 0.35 },
    );
    secciones.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  const ir = useCallback((i: number) => {
    const n = Math.max(0, Math.min(SECCIONES.length - 1, i));
    const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    secciones.current[n]?.scrollIntoView({ behavior: reducido ? "auto" : "smooth", block: "start" });
  }, []);

  // Atajos de teclado para presentar.
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      const enSlider = t instanceof HTMLInputElement && t.type === "range";
      if (t && !enSlider && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const a = actualRef.current;
      if (["ArrowDown", "ArrowRight", "PageDown"].includes(e.key) || (e.key === " " && !e.shiftKey)) { e.preventDefault(); ir(a + 1); }
      else if (["ArrowUp", "ArrowLeft", "PageUp"].includes(e.key) || (e.key === " " && e.shiftKey)) { e.preventDefault(); ir(a - 1); }
      else if (e.key === "Home") { e.preventDefault(); ir(0); }
      else if (e.key === "End") { e.preventDefault(); ir(SECCIONES.length - 1); }
    };
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, [ir]);

  return (
    <div className="p-root" ref={raiz}>
      <Grilla tono={SECCIONES[actual].tono} />
      <div className="p-scan" aria-hidden />
      <div className="p-vineta" aria-hidden />

      {/* Indicador de progreso */}
      <nav className="p-nav" aria-label="Secciones">
        <span className="p-cont">{String(actual + 1).padStart(2, "0")}<em>/{String(SECCIONES.length).padStart(2, "0")}</em></span>
        <ol>
          {SECCIONES.map((s, i) => (
            <li key={s.id}>
              <button type="button" onClick={() => ir(i)} className={i === actual ? "on" : i < actual ? "paso" : ""} aria-label={`Ir a ${s.nombre}`} aria-current={i === actual ? "step" : undefined}>
                <span>{s.nombre}</span>
              </button>
            </li>
          ))}
        </ol>
      </nav>
      <div className="p-barra" aria-hidden><i style={{ transform: `scaleX(${progreso})` }} /></div>
      <p className="p-ayuda" aria-hidden>↑ ↓ · espacio</p>
      {conMusica && <Reproductor />}

      {/* 1 · Gancho */}
      <section className="p-sec p-gancho" id="gancho">
        <Derezz s={0} />
        <Estela d="M0 520 H260 V380 H620 V140 H1000" />
        <div className="p-cont-sec centro">
          <p className="p-kicker">{"// transmisión 01 · curso de IA"}</p>
          <Titulo nivel={1}>Tus bots trabajan mientras dormís…</Titulo>
          <p className="p-gran">¿pero cómo sabés si <strong>de verdad</strong> funcionan?</p>
          <button type="button" className="p-bajar" onClick={() => ir(1)}>Entrar a la grilla <span aria-hidden>↓</span></button>
        </div>
      </section>

      {/* 2 · Problema */}
      <section className="p-sec p-problema" id="problema">
        <Derezz s={1} />
        <Estela d="M1000 80 H700 V300 H300 V560 H0" color="nar" />
        <div className="p-cont-sec">
          <p className="p-kicker nar">{"// 02 · el problema"}</p>
          <Titulo>Las automatizaciones fallan en silencio</Titulo>
          <div className="p-terminal" role="img" aria-label="Registro de un bot que falla sin avisar">
            <div className="p-term-cab"><i /><i /><i /><span>bot-facturas.log</span></div>
            <pre>
              <span className="l1">[23:58:02] bot-facturas → <b className="ok">«¡Listo!»</b></span>
              <span className="l2">[03:12:44] sesión del portal ........ <b className="nar">cerrada</b></span>
              <span className="l3">[07:00:00] rutina diaria ............ <b className="nar">no corrió</b></span>
              <span className="l4">[día 4]    nadie se enteró ......... <b className="rojo">█ SILENCIO █</b></span>
            </pre>
          </div>
          <div className="p-tres">
            <div><b>«Listo»</b><span>El bot te dice que terminó… y no hizo nada.</span></div>
            <div><b>3:12 AM</b><span>Una sesión se cierra sola a la madrugada.</span></div>
            <div><b>4 días</b><span>Una rutina dejó de correr y nadie lo notó.</span></div>
          </div>
        </div>
      </section>

      {/* 3 · Idea */}
      <section className="p-sec p-idea" id="idea">
        <Derezz s={2} />
        <Estela d="M0 100 H400 V500 H1000" />
        <div className="p-cont-sec">
          <p className="p-kicker">{"// 03 · la idea"}</p>
          <Titulo>Una red de luz que no te miente</Titulo>
          <p className="p-texto">Cada bot es un <strong>nodo</strong>. Cada flujo de datos es una <strong>tubería de luz</strong>. Cada bot reporta cómo le fue, y el tablero pinta la realidad.</p>
          <div className="p-leyenda">
            <div className="verde"><svg viewBox="0 0 200 20" aria-hidden><line x1="0" y1="10" x2="200" y2="10" /></svg><b>Verde</b><span>pasan datos de verdad</span></div>
            <div className="rojo"><svg viewBox="0 0 200 20" aria-hidden><line x1="0" y1="10" x2="200" y2="10" /></svg><b>Rojo</b><span>el último intento falló</span></div>
            <div className="gris"><svg viewBox="0 0 200 20" aria-hidden><line x1="0" y1="10" x2="200" y2="10" /></svg><b>Gris</b><span>no llegó nada reciente</span></div>
          </div>
          <p className="p-regla">Regla de oro: <strong>verde solo si hay un dato real</strong>.</p>
        </div>
      </section>

      {/* 4 · Tablero en vivo */}
      <section className="p-sec p-tablero" id="tablero">
        <Derezz s={3} />
        <div className="p-cont-sec ancho">
          <p className="p-kicker">{"// 04 · en vivo · datos de ejemplo"}</p>
          <Titulo>Así se ve la red</Titulo>
          <MiniTablero />
        </div>
      </section>

      {/* 5 · Cómo funciona */}
      <section className="p-sec p-como" id="como">
        <Derezz s={4} />
        <Estela d="M0 560 H180 V60 H820 V560 H1000" />
        <div className="p-cont-sec ancho">
          <p className="p-kicker">{"// 05 · cómo funciona"}</p>
          <Titulo>Del bot a tu bolsillo</Titulo>
          <ol className="p-cadena">
            {[
              ["◈", "Tu bot", "Termina su tarea"],
              ["⟩_", "reportar", "Anota visto · falla · detalle"],
              ["▣", "Estado en vivo", "Edge Config o endpoint JSON"],
              ["⬡", "Tablero", "Pinta la red en Vercel"],
              ["▮", "Widget", "iPhone o Android"],
            ].map(([ico, t, d], i) => (
              <li key={t} style={{ ["--i" as string]: i }}>
                <span className="p-nodo">{ico}</span>
                <b>{t}</b>
                <span>{d}</span>
              </li>
            ))}
          </ol>
          <div className="p-cmd"><span>$</span> node scripts/reportar.mjs m-ventas ok &quot;Cargó 6 pedidos&quot;<i aria-hidden /></div>
          <p className="p-texto chico">Leer → mezclar → escribir. Un JSON, una línea por bot. Nada de magia.</p>
        </div>
      </section>

      {/* 6 · Celu */}
      <section className="p-sec p-celu" id="celu">
        <Derezz s={5} />
        <Estela d="M1000 520 H640 V120 H0" color="nar" />
        <div className="p-cont-sec dos">
          <div>
            <p className="p-kicker nar">{"// 06 · en tu celu"}</p>
            <Titulo>La red, en la pantalla de inicio</Titulo>
            <p className="p-texto">En el <strong>iPhone</strong>, un widget de Scriptable lee un resumen chiquito protegido con clave (guardada en el Llavero, no en el código).</p>
            <div className="p-android">
              <span>Android</span>
              <b>PWA</b><b>KWGT</b><b>Tasker</b>
            </div>
          </div>
          <div className="p-telefono" aria-label="Maqueta de widget con datos de ejemplo" role="img">
            <div className="p-isla" />
            <div className="p-hora">9:41</div>
            <div className="p-widget">
              <div className="p-w-tit">PANEL DE BOTS</div>
              <div className="p-w-nums">
                <div className="v"><b>12</b><span>fluyen</span></div>
                <div className="r"><b>1</b><span>error</span></div>
                <div className="g"><b>6</b><span>grises</span></div>
              </div>
              <ul>
                <li className="r">Bot Precios</li>
                <li className="v">Bot Ventas</li>
                <li className="v">Bot Facturas</li>
              </ul>
              <div className="p-w-pie">último dato 10:10</div>
            </div>
            <div className="p-apps">{Array.from({ length: 8 }, (_, i) => <i key={i} />)}</div>
          </div>
        </div>
      </section>

      {/* 7 · Armalo */}
      <section className="p-sec p-armalo" id="armalo">
        <Derezz s={6} />
        <Estela d="M0 300 H1000" />
        <div className="p-cont-sec ancho">
          <p className="p-kicker">{"// 07 · armalo vos"}</p>
          <Titulo>Cuatro pasos, cero pesos</Titulo>
          <ol className="p-pasos">
            <li><b>01</b><h3>Fork</h3><p>Copiá el kit a tu GitHub.</p></li>
            <li><b>02</b><h3>Deploy</h3><p>Publicalo en Vercel, plan gratis.</p></li>
            <li><b>03</b><h3>Reportá</h3><p>Que cada bot anote cómo le fue.</p></li>
            <li><b>04</b><h3>Widget</h3><p>Llevalo en el celu.</p></li>
          </ol>
          <div className="p-botones">
            <a className="p-btn cel" href="/guia">Guía paso a paso →</a>
            <a className="p-btn nar" href={REPO_URL} target="_blank" rel="noopener">Código en GitHub ↗</a>
          </div>
        </div>
      </section>

      {/* 8 · Cierre */}
      <section className="p-sec p-cierre" id="cierre">
        <Derezz s={7} />
        <Estela d="M500 600 V420 H80 V80 H920 V420 H500" />
        <div className="p-cont-sec centro">
          <p className="p-kicker nar">{"// 08 · tu turno"}</p>
          <a className="p-link-final" href={GUIA_URL}>
            <span>panel-de-bots-kit.vercel.app</span><strong>/guia</strong>
          </a>
          <p className="p-gran">Que tus bots brillen.<br />Y si se apagan, <strong>que te enteres</strong>.</p>
          <p className="p-chau">Fin de la transmisión · nos vemos en la grilla</p>
        </div>
      </section>
    </div>
  );
}

/** Mini tablero recreado en SVG con nodos de ejemplo. */
function MiniTablero() {
  const tubos: { d: string; e: "v" | "r" | "g"; id: string }[] = [
    { id: "t1", d: "M130 110 H260 V250 H380", e: "v" },
    { id: "t2", d: "M130 300 H380", e: "v" },
    { id: "t3", d: "M130 490 H260 V350 H380", e: "g" },
    { id: "t4", d: "M480 300 H640", e: "v" },
    { id: "t5", d: "M860 110 H760 V250 H720", e: "v" },
    { id: "t6", d: "M860 490 H760 V350 H720", e: "r" },
  ];
  const nodos = [
    { x: 100, y: 110, n: "Bot Ventas", c: "v" },
    { x: 100, y: 300, n: "Bot Facturas", c: "v" },
    { x: 100, y: 490, n: "Bot Stock", c: "g" },
    { x: 890, y: 110, n: "WhatsApp", c: "v" },
    { x: 890, y: 490, n: "Bot Precios", c: "r" },
  ];
  return (
    <div className="p-mini">
      <svg viewBox="0 0 1000 600" role="img" aria-label="Tablero de ejemplo: cinco bots, un asistente y un sistema de gestión">
        <defs>
          <filter id="p-brillo" filterUnits="userSpaceOnUse" x="0" y="0" width="1000" height="600">
            <feGaussianBlur stdDeviation="6" result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        {tubos.map((t) => (
          <g key={t.id} className={`p-tubo ${t.e}`}>
            <path d={t.d} className="base" />
            <path d={t.d} className="luz" filter={t.e === "v" ? "url(#p-brillo)" : undefined} />
          </g>
        ))}
        <g className="p-x" transform="translate(760 420)"><circle r="16" /><path d="M-6 -6 L6 6 M6 -6 L-6 6" /></g>
        <rect x="380" y="240" width="100" height="120" rx="50" className="p-hub cel" />
        <text x="430" y="306" className="p-hub-t">ASISTENTE</text>
        <rect x="640" y="240" width="80" height="120" rx="40" className="p-hub nar" />
        <text x="680" y="306" className="p-hub-t">GESTIÓN</text>
        {nodos.map((n) => (
          <g key={n.n} className={`p-n ${n.c}`} transform={`translate(${n.x} ${n.y})`}>
            <circle r="26" className="aro" />
            <circle r="16" className="cen" />
            <text y="52">{n.n.toUpperCase()}</text>
          </g>
        ))}
        <g className="p-etq v" transform="translate(255 80)"><rect x="-62" y="-16" width="124" height="32" rx="16" /><text>FLUYE · 8 MIN</text></g>
        <g className="p-etq r" transform="translate(800 560)"><rect x="-62" y="-16" width="124" height="32" rx="16" /><text>ERROR · 3 H</text></g>
        <g className="p-etq g" transform="translate(255 560)"><rect x="-80" y="-16" width="160" height="32" rx="16" /><text>SIN DATO · 2 D</text></g>
      </svg>
      <div className="p-chips"><span className="v">OK 4</span><span className="r">TRABADOS 1</span><span className="g">GRISES 1</span></div>
    </div>
  );
}
