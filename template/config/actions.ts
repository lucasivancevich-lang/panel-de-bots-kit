// ÚNICO lugar donde se definen las acciones (órdenes). El servidor valida contra este archivo.
// Las órdenes se mandan por POST al webhook que configures (ORDEN_WEBHOOK_URL). Si no hay webhook, quedan desactivadas.

export type Riesgo = "Sin riesgo" | "Bajo" | "Alto";

export type Entrada =
  | { tipo: "ninguna" }
  | { tipo: "texto"; etiqueta: string; maxLargo: number }
  | { tipo: "opciones"; etiqueta: string; opciones: readonly string[] };

export interface Accion {
  id: string;
  label: string;
  descripcion: string;
  riesgo: Riesgo;
  /** UNA frase de qué podría romperse */
  riesgoTexto: string;
  /** Aviso extra que se muestra en la tarjeta */
  aviso?: string;
  entrada: Entrada;
}

/** Cómo se llama tu asistente central en los textos de la interfaz. */
export const NOMBRE_ASISTENTE = "Asistente";
export const MAX_TEXTO = 500;
/** Conexiones que un bot mantiene vivas (logins a portales). Tienen que coincidir con `target` de las sesiones en board.json. */
export const CONEXIONES = ["webmail", "portal-proveedores"] as const;

export const ACCIONES: readonly Accion[] = [
  {
    id: "refresh_board",
    label: "Actualizar el tablero",
    descripcion: "Pide a tus bots que vuelvan a reportar su estado ahora.",
    riesgo: "Sin riesgo",
    riesgoTexto: "Solo vuelve a leer y mostrar datos; no cambia nada más.",
    entrada: { tipo: "ninguna" },
  },
  {
    id: "revivir_conexion",
    label: "Revivir una conexión",
    descripcion: "Pide revivir la conexión que elijas (por ejemplo, volver a iniciar sesión en un portal).",
    riesgo: "Bajo",
    riesgoTexto: "Puede cortar una sesión que estabas usando en ese momento.",
    entrada: { tipo: "opciones", etiqueta: "Conexión", opciones: CONEXIONES },
  },
  {
    id: "free_order",
    label: "Orden libre",
    descripcion: `Mandale a ${NOMBRE_ASISTENTE} una orden con tus palabras.`,
    riesgo: "Alto",
    riesgoTexto: "El asistente podría interpretar mal la orden y hacer algo que no querías.",
    aviso: "El asistente te pide confirmación antes de actuar",
    entrada: { tipo: "texto", etiqueta: "Tu orden", maxLargo: MAX_TEXTO },
  },
];

export function buscarAccion(id: unknown): Accion | undefined {
  return ACCIONES.find((a) => a.id === id);
}
