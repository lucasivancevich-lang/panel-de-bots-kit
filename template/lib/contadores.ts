import type { Board } from "@/lib/board";
import { VENTANA_MIN, type Ventana } from "@/lib/ajustes";

/**
 * Contadores del panel. Solo muestran datos REALES que ya están en el tablero (conexiones, tuberías, estado en vivo).
 * Si falta el dato, el valor es null y el panel muestra «—» con la ayuda «sin datos todavía»: nunca se inventa un número.
 */
export interface Contador {
  id: string;
  etiqueta: string;
  valor: number | null;
  de?: number;       // «4 / 5»
  unidad?: string;   // «h», «d»
  ayuda: string;     // qué cuenta y de dónde sale
}

const HORA = 3600_000;

export function calcularContadores(b: Board, ahora: Date, ventana: Ventana): Contador[] {
  const ses = b.sessions ?? [];
  const vivas = ses.filter((s) => s.estado === "viva");
  const caidas = ses.filter((s) => s.estado === "caida");
  const todasConDesde = (lista: typeof ses) => lista.length > 0 && lista.every((s) => !!s.desde && Date.parse(s.desde) <= ahora.getTime());
  const desdeMs = (s: (typeof ses)[number]) => ahora.getTime() - Date.parse(s.desde as string);

  // Horas conectadas: la conexión viva más nueva (todas llevan al menos ese tiempo). Requiere `desde` en todas las vivas.
  const horas = vivas.length && todasConDesde(vivas) ? Math.floor(Math.min(...vivas.map(desdeMs)) / HORA) : null;
  // Días sin caída: si hay una caída ahora, 0 (dato real). Si no, hace cuánto empezó la conexión más nueva.
  const dias = caidas.length > 0 ? 0 : ses.length && todasConDesde(ses) ? Math.floor(Math.min(...ses.map(desdeMs)) / (24 * HORA)) : null;

  // Primera tubería que informa corridas (p. ej. un control automático diario).
  const control = b.pipes.find((p) => typeof p.oks === "number");
  const pipesVisibles = b.pipes.filter((p) => p.estado !== undefined);
  const lim = VENTANA_MIN[ventana] * 60_000;
  const conDatos = pipesVisibles.filter((p) => p.visto && ahora.getTime() - Date.parse(p.visto) <= lim).length;

  return [
    { id: "ses", etiqueta: "Conexiones vivas", valor: ses.length ? vivas.length : null, de: ses.length || undefined,
      ayuda: "Conexiones vigiladas que el último chequeo encontró vivas." },
    { id: "horas", etiqueta: "Horas conectadas", valor: horas, unidad: "h",
      ayuda: "Horas que lleva viva la conexión más nueva (necesita el campo «desde» de cada conexión viva)." },
    { id: "alertas", etiqueta: "Alertas (mes)", valor: b.contadores?.alertas_mes ?? null,
      ayuda: "Alertas al celu usadas este mes (lo escribe tu bot en el estado: contadores.alertas_mes)." },
    { id: "control", etiqueta: "Corridas OK", valor: control?.oks ?? null, de: control?.corridas,
      ayuda: "Corridas de un control automático que terminaron bien (campos oks / corridas de una tubería)." },
    { id: "dias", etiqueta: "Días sin caída", valor: dias, unidad: "d",
      ayuda: "Días desde la última caída de una conexión (0 si alguna está caída ahora)." },
    { id: "datos", etiqueta: `Tuberías con datos (${ventana})`, valor: pipesVisibles.length ? conDatos : null, de: pipesVisibles.length || undefined,
      ayuda: `Tuberías que pasaron datos de verdad en la ventana elegida (${ventana}).` },
  ];
}
