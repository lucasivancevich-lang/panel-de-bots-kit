import { buscarAccion, type Accion } from "@/config/actions";

export type Resultado =
  | { ok: true; accion: Accion; target: string }
  | { ok: false; error: string };

/** Valida acción + target contra la config. Se usa en el servidor. */
export function validarOrden(body: unknown): Resultado {
  if (typeof body !== "object" || body === null) return { ok: false, error: "Pedido inválido." };
  const { action, target } = body as Record<string, unknown>;
  const accion = buscarAccion(action);
  if (!accion) return { ok: false, error: "Acción desconocida." };
  const e = accion.entrada;

  if (e.tipo === "ninguna") {
    return { ok: true, accion, target: "" };
  }
  if (typeof target !== "string" && typeof target !== "number") {
    return { ok: false, error: "Falta el dato de la orden." };
  }
  const t = String(target).trim();
  if (e.tipo === "opciones") {
    if (!e.opciones.includes(t)) return { ok: false, error: "Opción no permitida." };
    return { ok: true, accion, target: t };
  }
  if (t.length === 0) return { ok: false, error: "El texto no puede estar vacío." };
  if (t.length > e.maxLargo) {
    return { ok: false, error: `El texto es muy largo (máximo ${e.maxLargo} caracteres).` };
  }
  return { ok: true, accion, target: t };
}
