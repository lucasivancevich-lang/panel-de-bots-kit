"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { FIN_S, INICIO_S, VIDEO_ID } from "./musica";

/* Tipos mínimos de la IFrame Player API de YouTube. */
interface YTPlayer {
  playVideo(): void; pauseVideo(): void; seekTo(s: number, allowSeekAhead: boolean): void;
  getCurrentTime(): number; getPlayerState(): number; setVolume(v: number): void;
  mute(): void; unMute(): void; isMuted(): boolean; getDuration(): number; getPlayerState(): number; destroy(): void;
}
interface YTNamespace {
  Player: new (el: HTMLElement, opts: {
    videoId: string; width?: string | number; height?: string | number; host?: string;
    playerVars?: Record<string, string | number>;
    events?: { onReady?: (e: { target: YTPlayer }) => void; onStateChange?: (e: { data: number; target: YTPlayer }) => void };
  }) => YTPlayer;
  PlayerState: { ENDED: number; PLAYING: number; PAUSED: number; BUFFERING: number; CUED: number };
}
declare global {
  interface Window { YT?: YTNamespace; onYouTubeIframeAPIReady?: () => void }
}

const CLAVE_VOLUMEN = "panel-bots-presentacion-volumen-v1";
const VOLUMEN_INICIAL = 60;

let promesaAPI: Promise<YTNamespace> | null = null;
function cargarAPI(): Promise<YTNamespace> {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (!promesaAPI) {
    promesaAPI = new Promise((resolve) => {
      const previo = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => { previo?.(); resolve(window.YT!); };
      const s = document.createElement("script");
      s.src = "https://www.youtube.com/iframe_api";
      s.async = true;
      document.head.appendChild(s);
    });
  }
  return promesaAPI;
}

const esCampo = (t: EventTarget | null) => {
  const el = t as HTMLElement | null;
  return !!el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));
};

export default function Reproductor() {
  const contenedor = useRef<HTMLDivElement>(null);
  const player = useRef<YTPlayer | null>(null);
  const quisoPlay = useRef(false);
  const [listo, setListo] = useState(false);
  const [sonando, setSonando] = useState(false);
  const [volumen, setVolumen] = useState(VOLUMEN_INICIAL);
    const [error, setError] = useState("");
  const volRef = useRef(volumen);

  // Volumen guardado (se aplica en el primer play).
  useEffect(() => {
    let v = VOLUMEN_INICIAL;
    try {
      const g = window.localStorage.getItem(CLAVE_VOLUMEN);
      if (g !== null && g !== "") { const n = Number(g); if (Number.isFinite(n)) v = Math.max(0, Math.min(100, n)); }
    } catch { /* sin localStorage */ }
    volRef.current = v;
    const id = window.setTimeout(() => setVolumen(v), 0);
    return () => window.clearTimeout(id);
  }, []);

  // Reproductor de YouTube.
  useEffect(() => {
    let vivo = true;
    cargarAPI().then((YT) => {
      if (!vivo || !contenedor.current) return;
      const origen = window.location.origin;
      player.current = new YT.Player(contenedor.current, {
        videoId: VIDEO_ID,
        width: 24,
        height: 24,
        host: "https://www.youtube.com",
        playerVars: { start: INICIO_S, controls: 1, playsinline: 1, rel: 0, modestbranding: 1, origin: origen },
        events: {
          onReady: (e) => { e.target.seekTo(INICIO_S, true); setListo(true); },
          onStateChange: (e) => {
            const S = YT.PlayerState;
            if (e.data === S.PLAYING) { quisoPlay.current = true; setSonando(true); }
            if (e.data === S.PAUSED) { quisoPlay.current = false; setSonando(false); }
            if (e.data === S.ENDED) { e.target.seekTo(INICIO_S, true); if (quisoPlay.current) e.target.playVideo(); }
          },
        },
      });
    }).catch(() => setError("No se pudo cargar YouTube"));
    return () => { vivo = false; try { player.current?.destroy(); } catch { /* ya destruido */ } player.current = null; };
  }, []);

  // Loop del fragmento: al pasar FIN_S vuelve a INICIO_S.
  useEffect(() => {
    const iv = window.setInterval(() => {
      const p = player.current;
      if (!p) return;
      try {
        // Estado real del reproductor (por si un evento de YouTube no llega).
        if (typeof p.getPlayerState === "function") {
          const st = p.getPlayerState();
          if (st === 1 && !sonando) { quisoPlay.current = true; setSonando(true); }
          if (st === 2 && sonando) { quisoPlay.current = false; setSonando(false); }
        }
        if (!sonando) return;
        const t = p.getCurrentTime();
        if (t >= FIN_S || t < INICIO_S - 2) p.seekTo(INICIO_S, true);
      } catch { /* aún no listo */ }
    }, 500);
    return () => window.clearInterval(iv);
  }, [sonando]);

  const alternar = useCallback(() => {
    const p = player.current;
    if (!p) return;
    try {
      if (sonando) { quisoPlay.current = false; p.pauseVideo(); return; }
      // Primer play = gesto del usuario: ahí se activa el sonido con el volumen guardado.
      if (p.isMuted()) p.unMute();
      p.setVolume(volRef.current);
      const t = p.getCurrentTime();
      if (t < INICIO_S - 1 || t >= FIN_S) p.seekTo(INICIO_S, true);
      quisoPlay.current = true;
      p.playVideo();
    } catch { setError("No se pudo controlar el reproductor"); }
  }, [sonando]);

  function cambiarVolumen(v: number) {
    const n = Math.max(0, Math.min(100, Math.round(v)));
    volRef.current = n;
    setVolumen(n);
    try {
      const p = player.current;
      if (p) { p.setVolume(n); if (n > 0 && p.isMuted()) p.unMute(); }
      window.localStorage.setItem(CLAVE_VOLUMEN, String(n));
    } catch { /* ignorar */ }
  }

  // Panel abierto/cerrado. Se cierra solo a los 4 s sin interacción (la música sigue sonando).
  const [abierto, setAbierto] = useState(false);
  const temporizador = useRef<number>(0);
  const arrastrando = useRef(false);
  const raizMus = useRef<HTMLElement>(null);
  const reprogramarRef = useRef<() => void>(() => {});
  const reprogramar = useCallback(() => reprogramarRef.current(), []);
  useEffect(() => {
    reprogramarRef.current = () => {
    window.clearTimeout(temporizador.current);
    if (arrastrando.current) return;
    temporizador.current = window.setTimeout(() => {
      const foco = document.activeElement as HTMLElement | null;
      // Si se está usando el slider con el teclado, esperar un poco más.
      if (foco && foco.tagName === "INPUT" && raizMus.current?.contains(foco) && foco.matches(":focus-visible")) { reprogramarRef.current(); return; }
      setAbierto(false);
    }, 4000);
  };
  }, []);
  useEffect(() => {
    if (abierto) reprogramar();
    else window.clearTimeout(temporizador.current);
    return () => window.clearTimeout(temporizador.current);
  }, [abierto, reprogramar]);

  // «M»: play/pausa. Las flechas y el espacio siempre cambian de sección, esté el foco donde esté.
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || (e.target as HTMLElement | null)?.isContentEditable) return;
      if (e.key === "m" || e.key === "M") {
        if (esCampo(e.target) && (e.target as HTMLElement).tagName !== "INPUT") return;
        e.preventDefault();
        alternar();
        return;
      }
      const el = e.target;
      if (el instanceof HTMLInputElement && el.type === "range" && ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End", "PageUp", "PageDown", " "].includes(e.key)) {
        e.preventDefault(); // el slider no usa las flechas para el volumen (se mueve con el mouse o el dedo)
      }
    };
    window.addEventListener("keydown", tecla, true); // captura: corre antes que el manejador de la presentación
    return () => window.removeEventListener("keydown", tecla, true);
  }, [alternar]);

  return (
    <aside ref={raizMus} className={`p-mus${sonando ? " on" : ""}${abierto ? " abierto" : ""}`} aria-label="Música de fondo"
      onPointerMove={() => abierto && reprogramar()} onPointerDown={() => abierto && reprogramar()} onKeyDown={() => abierto && reprogramar()}>
      {/* El iframe de YouTube sigue en el DOM con tamaño real (24 px) aunque el panel esté cerrado. */}
      <div className="p-mus-marco" aria-hidden={!abierto}>
        <div ref={contenedor} className="p-mus-video" />
      </div>

      <button type="button" className="p-mus-nota" onClick={() => setAbierto(true)} aria-expanded={abierto}
        aria-label="Abrir controles de música" title="Música">
        <span aria-hidden>♪</span>
      </button>

      <div className="p-mus-panel" inert={!abierto}>
        <button type="button" className="p-mus-play" onClick={() => { alternar(); reprogramar(); }} disabled={!listo} aria-pressed={sonando}
          aria-label={sonando ? "Pausar música (M)" : "Reproducir música (M)"} title="M">
          {sonando ? "❚❚" : "▶"}
        </button>
        <label className="p-mus-vol">
          <input type="range" min={0} max={100} step={1} value={volumen}
            onPointerDown={() => { arrastrando.current = true; }}
            onPointerUp={() => { arrastrando.current = false; reprogramar(); }}
            onPointerCancel={() => { arrastrando.current = false; reprogramar(); }}
            onChange={(e) => { cambiarVolumen(Number(e.target.value)); reprogramar(); }} aria-label={`Volumen ${volumen}`} />
          <span className="p-mus-n">{volumen}</span>
        </label>
        <button type="button" className="p-mus-cerrar" onClick={() => setAbierto(false)} aria-label="Cerrar controles de música">✕</button>
      </div>
      {error && abierto && <span className="p-mus-err">{error}</span>}
    </aside>
  );
}
