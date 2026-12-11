// Rate limit simple en memoria (por instancia). Suficiente para uso personal.
const ventanas = new Map<string, number[]>();

export function limitar(clave: string, max = 10, ventanaMs = 60_000): boolean {
  const ahora = Date.now();
  const recientes = (ventanas.get(clave) ?? []).filter((t) => ahora - t < ventanaMs);
  if (recientes.length >= max) {
    ventanas.set(clave, recientes);
    return false;
  }
  recientes.push(ahora);
  ventanas.set(clave, recientes);
  return true;
}
