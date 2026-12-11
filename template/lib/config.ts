/**
 * Configuración por variables de entorno. Todo es opcional: sin nada configurado, el tablero
 * corre con datos de ejemplo, sin login y con las órdenes desactivadas.
 */

/** Usuarios de GitHub que pueden entrar (separados por coma). Vacío = login desactivado. */
export function usuariosPermitidos(): string[] {
  return (process.env.LOGIN_GITHUB_USUARIOS ?? "")
    .split(",")
    .map((u) => u.trim().toLowerCase())
    .filter(Boolean);
}

/** El login está activo solo si hay usuarios permitidos y credenciales de GitHub OAuth. */
export function loginActivo(): boolean {
  return usuariosPermitidos().length > 0 && !!process.env.AUTH_GITHUB_ID && !!process.env.AUTH_GITHUB_SECRET && !!process.env.AUTH_SECRET;
}

/** Las órdenes salen solo si hay webhook y (login activo o permiso explícito para usarlas sin login). */
export function ordenesActivas(): boolean {
  if (!process.env.ORDEN_WEBHOOK_URL) return false;
  return loginActivo() || process.env.ORDEN_SIN_LOGIN === "1";
}
