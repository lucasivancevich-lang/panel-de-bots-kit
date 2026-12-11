// Ejemplo de cómo un bot reporta su estado en Vercel Edge Config (leer → mezclar → escribir).
// Uso:
//   VERCEL_API_TOKEN=... EDGE_CONFIG_ID=... node scripts/reportar.mjs m-ventas ok "Cargó 6 pedidos"
//   VERCEL_API_TOKEN=... EDGE_CONFIG_ID=... node scripts/reportar.mjs p:prec falla "3 precios no coinciden"
// Variables: VERCEL_API_TOKEN (token de tu cuenta, con permiso sobre el store), EDGE_CONFIG_ID (id del store),
//            VERCEL_EQUIPO (opcional, si el store es de un equipo). NUNCA las escribas en el código ni las subas al repo.
//
// Importante: `upsert` reemplaza el valor ENTERO de la clave. Por eso primero se lee `tuberias`, se cambia SOLO la
// entrada de esta tubería y se escribe el objeto completo de vuelta (como objeto JSON, no como texto).

const [id, resultado = "ok", detalle = ""] = process.argv.slice(2);
const token = process.env.VERCEL_API_TOKEN;
const store = process.env.EDGE_CONFIG_ID;
if (!id || !token || !store) {
  console.error("Uso: VERCEL_API_TOKEN=... EDGE_CONFIG_ID=... node scripts/reportar.mjs <id-tuberia> <ok|falla> [detalle]");
  process.exit(1);
}
const equipo = process.env.VERCEL_EQUIPO ? `?teamId=${encodeURIComponent(process.env.VERCEL_EQUIPO)}` : "";
const base = `https://api.vercel.com/v1/edge-config/${encodeURIComponent(store)}`;
const headers = { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };

// 1) Leer la clave actual (si no existe todavía, arrancamos de cero).
const r = await fetch(`${base}/item/tuberias${equipo}`, { headers });
const actual = r.ok ? ((await r.json())?.value ?? {}) : {};

// 2) Mezclar SOLO esta tubería.
const ahora = new Date().toISOString();
const falla = resultado === "falla";
const previa = actual[id] ?? {};
actual[id] = {
  ...previa,
  chequeo: ahora,
  falla,
  detalle: detalle.slice(0, 200) || (falla ? "Falló." : "OK."),
  // `visto` = última vez que pasaron datos DE VERDAD. Si falló, se conserva el último visto bueno.
  ...(falla ? {} : { visto: ahora }),
};

// 3) Escribir el objeto completo de vuelta.
const w = await fetch(`${base}/items${equipo}`, {
  method: "PATCH",
  headers,
  body: JSON.stringify({ items: [{ operation: "upsert", key: "tuberias", value: actual }] }),
});
if (!w.ok) {
  console.error(`Edge Config respondió ${w.status}`);
  process.exit(1);
}
console.log(`OK: ${id} → ${falla ? "falla" : "fluye"} (${ahora})`);
