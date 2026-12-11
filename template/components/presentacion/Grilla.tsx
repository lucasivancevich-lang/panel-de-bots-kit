"use client";

import { useEffect, useRef } from "react";

/**
 * Piso de grilla infinita en perspectiva + dos «motos de luz» que dejan estela en ángulos rectos.
 * Canvas 2D (sin librerías). Se pausa con la pestaña oculta y queda quieto con prefers-reduced-motion.
 * `tono` (0 = celeste, 1 = naranja) cambia el color del piso según la sección.
 */

type Punto = { x: number; z: number };
interface Moto { x: number; z: number; dir: 0 | 1 | 2 | 3; giro: number; estela: Punto[]; color: string; vel: number }

const DIRS = [
  { x: 0, z: -1 }, // hacia la cámara
  { x: 1, z: 0 },
  { x: 0, z: 1 }, // hacia el horizonte
  { x: -1, z: 0 },
];
const X_MAX = 9, Z_MIN = 1.4, Z_MAX = 22, LARGO_ESTELA = 16;

function nuevaMoto(color: string, x: number, z: number, dir: Moto["dir"]): Moto {
  return { x, z, dir, giro: 1 + Math.random() * 1.5, estela: [{ x, z }], color, vel: 3.2 + Math.random() };
}

export default function Grilla({ tono }: { tono: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const tonoRef = useRef(tono);
  useEffect(() => { tonoRef.current = tono; }, [tono]);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 0, H = 0, dpr = 1, raf = 0, ultimo = performance.now(), fase = 0, tonoActual = tonoRef.current;
    const motos: Moto[] = [nuevaMoto("0,229,255", -3, 14, 0), nuevaMoto("255,122,0", 4, 6, 2)];

    function medir() {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      W = cv!.clientWidth; H = cv!.clientHeight;
      cv!.width = Math.round(W * dpr); cv!.height = Math.round(H * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    const horizonte = () => H * 0.52;
    const pantalla = (x: number, z: number) => {
      const hz = horizonte(), f = (H - hz) * 1.0;
      return { sx: W / 2 + (x * f) / z * (W / H) * 0.55, sy: hz + f / z };
    };

    function mover(m: Moto, dt: number) {
      const d = DIRS[m.dir];
      m.x += d.x * m.vel * dt;
      m.z += d.z * m.vel * dt * 1.4;
      m.giro -= dt;
      const fuera = m.x > X_MAX || m.x < -X_MAX || m.z < Z_MIN || m.z > Z_MAX;
      if (m.giro <= 0 || fuera) {
        m.x = Math.max(-X_MAX, Math.min(X_MAX, m.x));
        m.z = Math.max(Z_MIN, Math.min(Z_MAX, m.z));
        m.estela.push({ x: m.x, z: m.z });
        let nd = ((m.dir + (Math.random() < 0.5 ? 1 : 3)) % 4) as Moto["dir"];
        // Si el giro lo saca de la zona, que doble para el otro lado.
        const p = DIRS[nd];
        if (m.x + p.x * 2 > X_MAX || m.x + p.x * 2 < -X_MAX || m.z + p.z * 2 < Z_MIN || m.z + p.z * 2 > Z_MAX) nd = ((nd + 2) % 4) as Moto["dir"];
        m.dir = nd;
        m.giro = 0.7 + Math.random() * 1.8;
      }
      // Recortar la estela por largo total.
      let largo = 0, prev: Punto = { x: m.x, z: m.z };
      for (let i = m.estela.length - 1; i >= 0; i--) {
        const q = m.estela[i];
        largo += Math.abs(prev.x - q.x) + Math.abs(prev.z - q.z);
        if (largo > LARGO_ESTELA) { m.estela.splice(0, i); break; }
        prev = q;
      }
    }

    function color(alpha: number) {
      // celeste (0,229,255) ↔ naranja (255,122,0)
      const t = tonoActual;
      const r = Math.round(0 + 255 * t), g = Math.round(229 - 107 * t), b = Math.round(255 - 255 * t);
      return `rgba(${r},${g},${b},${alpha})`;
    }

    function dibujar(dt: number) {
      tonoActual += (tonoRef.current - tonoActual) * Math.min(1, dt * 2.5);
      ctx!.clearRect(0, 0, W, H);
      const hz = horizonte();

      // Resplandor del horizonte
      const g = ctx!.createLinearGradient(0, hz - 140, 0, hz + 60);
      g.addColorStop(0, "rgba(0,0,0,0)");
      g.addColorStop(0.7, color(0.16));
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx!.fillStyle = g;
      ctx!.fillRect(0, hz - 140, W, 200);

      // Líneas que van al punto de fuga
      ctx!.lineWidth = 1;
      for (let i = -24; i <= 24; i++) {
        const a = pantalla(i, Z_MAX * 2), b = pantalla(i, 0.6);
        const grad = ctx!.createLinearGradient(0, hz, 0, H);
        grad.addColorStop(0, color(0));
        grad.addColorStop(1, color(0.45));
        ctx!.strokeStyle = grad;
        ctx!.beginPath(); ctx!.moveTo(a.sx, a.sy); ctx!.lineTo(b.sx, b.sy); ctx!.stroke();
      }
      // Líneas horizontales que avanzan hacia vos
      for (let k = 0; k < 40; k++) {
        const z = 0.6 + k - fase;
        if (z <= 0.5) continue;
        const { sy } = pantalla(0, z);
        const alpha = Math.max(0, Math.min(0.5, 1.4 / z));
        ctx!.strokeStyle = color(alpha);
        ctx!.beginPath(); ctx!.moveTo(0, sy); ctx!.lineTo(W, sy); ctx!.stroke();
      }

      // Motos de luz
      for (const m of motos) {
        const pts = [...m.estela, { x: m.x, z: m.z }].map((p) => pantalla(p.x, p.z));
        for (const [ancho, alpha] of [[9, 0.12], [4, 0.35], [1.6, 1]] as const) {
          ctx!.strokeStyle = `rgba(${m.color},${alpha})`;
          ctx!.lineWidth = ancho;
          ctx!.lineJoin = "miter";
          ctx!.beginPath();
          pts.forEach((p, i) => (i ? ctx!.lineTo(p.sx, p.sy) : ctx!.moveTo(p.sx, p.sy)));
          ctx!.stroke();
        }
        const cab = pts[pts.length - 1];
        const r = Math.max(2, 10 / m.z * 3);
        ctx!.fillStyle = `rgba(${m.color},1)`;
        ctx!.beginPath(); ctx!.arc(cab.sx, cab.sy, r, 0, Math.PI * 2); ctx!.fill();
        ctx!.fillStyle = `rgba(${m.color},.25)`;
        ctx!.beginPath(); ctx!.arc(cab.sx, cab.sy, r * 3, 0, Math.PI * 2); ctx!.fill();
      }
    }

    function cuadro(t: number) {
      const dt = Math.min(0.05, (t - ultimo) / 1000);
      ultimo = t;
      fase = (fase + dt * 0.55) % 1;
      motos.forEach((m) => mover(m, dt));
      dibujar(dt);
      raf = requestAnimationFrame(cuadro);
    }

    medir();
    window.addEventListener("resize", medir);
    if (reducido) {
      dibujar(1);
    } else {
      raf = requestAnimationFrame(cuadro);
    }
    const visibilidad = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden && !reducido) { ultimo = performance.now(); raf = requestAnimationFrame(cuadro); }
    };
    document.addEventListener("visibilitychange", visibilidad);
    // Con movimiento reducido, redibujar cuando cambia el tono.
    const iv = reducido ? window.setInterval(() => dibujar(1), 400) : 0;
    return () => {
      cancelAnimationFrame(raf);
      window.clearInterval(iv);
      window.removeEventListener("resize", medir);
      document.removeEventListener("visibilitychange", visibilidad);
    };
  }, []);

  return <canvas ref={ref} className="p-grilla" aria-hidden />;
}
