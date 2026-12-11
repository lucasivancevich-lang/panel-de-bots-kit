import { NextResponse } from "next/server";
import { esUsuarioPermitido, usuarioActual } from "@/auth";
import { loginActivo, ordenesActivas } from "@/lib/config";
import { validarOrden } from "@/lib/validar";
import { limitar } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

/**
 * Botón «orden»: valida la acción contra config/actions.ts y la reenvía por POST a tu webhook
 * (ORDEN_WEBHOOK_URL, con ORDEN_WEBHOOK_SECRET como Bearer si lo definís). Sin webhook → desactivado.
 * Por seguridad, sin login solo funciona si además definís ORDEN_SIN_LOGIN=1.
 */
export async function POST(req: Request) {
  if (!ordenesActivas()) {
    return NextResponse.json({ error: "Las órdenes están desactivadas (falta configurar el webhook)." }, { status: 501 });
  }
  const login = await usuarioActual();
  if (loginActivo() && !esUsuarioPermitido(login)) return NextResponse.json({ error: "No autorizado." }, { status: 401 });

  const quien = login ?? req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "anonimo";
  if (!limitar(`orden:${quien}`)) {
    return NextResponse.json({ error: "Demasiadas órdenes seguidas. Esperá un minuto." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Pedido inválido." }, { status: 400 });
  }
  const v = validarOrden(body);
  if (!v.ok) return NextResponse.json({ error: v.error }, { status: 400 });

  const payload = { action: v.accion.id, target: v.target, description: v.accion.descripcion, requested_at: new Date().toISOString() };
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (process.env.ORDEN_WEBHOOK_SECRET) headers.Authorization = `Bearer ${process.env.ORDEN_WEBHOOK_SECRET}`;

  try {
    const r = await fetch(process.env.ORDEN_WEBHOOK_URL as string, {
      method: "POST", headers, body: JSON.stringify(payload), cache: "no-store", signal: AbortSignal.timeout(10_000),
    });
    if (!r.ok) {
      // Solo se loguea el estado; nunca headers ni secretos.
      console.error(`El webhook respondió ${r.status} para la acción ${payload.action}.`);
      return NextResponse.json({ error: "El asistente no recibió la orden. Probá de nuevo." }, { status: 502 });
    }
  } catch {
    console.error(`No se pudo contactar el webhook para la acción ${payload.action}.`);
    return NextResponse.json({ error: "No se pudo contactar al asistente." }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
