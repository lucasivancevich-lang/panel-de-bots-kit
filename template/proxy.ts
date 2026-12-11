import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";
import { auth, esUsuarioPermitido } from "@/auth";
import { loginActivo } from "@/lib/config";

// Middleware (en Next 16 se llama "proxy"). Si el login está apagado, deja pasar todo.
const conLogin = auth((req) => {
  const login = (req.auth?.user as { login?: string } | undefined)?.login;
  if (esUsuarioPermitido(login)) return NextResponse.next();
  // El widget valida su propia clave (WIDGET_KEY) dentro de /api/widget.
  if (req.nextUrl.pathname === "/api/widget") return NextResponse.next();
  if (req.nextUrl.pathname.startsWith("/api/")) return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  return NextResponse.redirect(new URL("/login", req.nextUrl.origin));
}) as unknown as (req: NextRequest, ev: NextFetchEvent) => Promise<Response> | Response;

export default function proxy(req: NextRequest, ev: NextFetchEvent) {
  if (!loginActivo()) return NextResponse.next();
  return conLogin(req, ev);
}

export const config = {
  matcher: ["/((?!api/auth|login|_next/static|_next/image|favicon.ico|apple-touch-icon[^/]*\\.png|icon-[^/]*\\.png|manifest\\.webmanifest).*)"],
};
