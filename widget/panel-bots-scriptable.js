// Variables used by Scriptable.
// Widget «Panel de bots» para la pantalla de inicio del iPhone (Scriptable). Tamaños: chico y mediano.
//
// Instalación:
//   1. Instalá Scriptable (App Store) y creá un script nuevo con este contenido.
//   2. Cambiá URL_TABLERO por la dirección de tu proyecto en Vercel.
//   3. (Recomendado) Guardá la clave del widget en el Llavero de Scriptable con el nombre «panel-bots-widget-key».
//      Es la misma que pusiste en Vercel como WIDGET_KEY. NO la escribas en este archivo.
//      Para guardarla, corré una vez en Scriptable:  Keychain.set("panel-bots-widget-key", "TU_CLAVE")
//      y después borrá esa línea.
//   4. Pantalla de inicio: mantené presionado → «+» → Scriptable → elegí el tamaño → tocá el widget → Script: este.
//   Al tocar el widget se abre el tablero.

const URL_TABLERO = "https://TU-PROYECTO.vercel.app";
const URL_DATOS = URL_TABLERO + "/api/widget";
const CLAVE_LLAVERO = "panel-bots-widget-key";

const COLOR = {
  fondo1: new Color("#0b1a2c"),
  fondo2: new Color("#04080d"),
  texto: new Color("#e6f4ff"),
  suave: new Color("#9fb4c8"),
  fluye: new Color("#5dff4a"),
  error: new Color("#ff5a5f"),
  gris: new Color("#7f93ad"),
  riesgo: new Color("#ffb020"),
};

async function leerDatos() {
  const req = new Request(URL_DATOS);
  if (Keychain.contains(CLAVE_LLAVERO)) req.headers = { "x-widget-key": Keychain.get(CLAVE_LLAVERO) };
  req.timeoutInterval = 15;
  try {
    const datos = await req.loadJSON();
    if (req.response && req.response.statusCode === 401) return { error: "Clave incorrecta" };
    if (req.response && req.response.statusCode === 503) return { error: "Widget sin habilitar" };
    if (!datos || !datos.contadores || !datos.tuberias) return { error: "Respuesta inesperada" };
    return { datos };
  } catch (e) {
    return { error: "Sin conexión" };
  }
}

function texto(stack, t, tam, color, negrita) {
  const x = stack.addText(String(t));
  x.font = negrita ? Font.boldSystemFont(tam) : Font.systemFont(tam);
  x.textColor = color;
  x.lineLimit = 1;
  return x;
}

function armarWidget(resultado) {
  const chico = config.widgetFamily === "small";
  const w = new ListWidget();
  const g = new LinearGradient();
  g.colors = [COLOR.fondo1, COLOR.fondo2];
  g.locations = [0, 1];
  w.backgroundGradient = g;
  w.url = URL_TABLERO;
  w.setPadding(12, 14, 12, 14);

  const hd = w.addStack();
  hd.centerAlignContent();
  texto(hd, "PANEL DE BOTS", 12, COLOR.texto, true);
  hd.addSpacer();
  if (resultado.datos && resultado.datos.ultimoDato) texto(hd, resultado.datos.ultimoDato, 11, COLOR.suave, false);
  w.addSpacer(6);

  if (resultado.error) {
    texto(w, resultado.error, 13, COLOR.error, true);
    w.addSpacer(4);
    texto(w, "Tocá para abrir el tablero", 11, COLOR.suave, false);
    return w;
  }

  const d = resultado.datos;
  // Fila de tuberías: verde = fluye, rojo = con error, gris = sin dato reciente
  const fila = w.addStack();
  fila.centerAlignContent();
  for (const [n, color, et] of [[d.tuberias.fluye, COLOR.fluye, "fluyen"], [d.tuberias.error, COLOR.error, "error"], [d.tuberias.gris, COLOR.gris, "grises"]]) {
    const c = fila.addStack();
    c.layoutVertically();
    texto(c, n, chico ? 22 : 26, color, true);
    texto(c, et, 10, COLOR.suave, false);
    fila.addSpacer(chico ? 10 : 16);
  }
  if (!chico) {
    fila.addSpacer();
    const col = fila.addStack();
    col.layoutVertically();
    for (const x of (d.destacados || []).slice(0, 4)) {
      const r = col.addStack();
      r.centerAlignContent();
      texto(r, "●", 9, COLOR[x.estado] || COLOR.gris, true);
      r.addSpacer(4);
      texto(r, x.nombre, 11, COLOR.texto, false);
    }
  }
  w.addSpacer();
  const pie = w.addStack();
  texto(pie, `OK ${d.contadores.ok}`, 10, COLOR.fluye, true);
  pie.addSpacer(8);
  texto(pie, `RIESGO ${d.contadores.riesgo}`, 10, COLOR.riesgo, true);
  pie.addSpacer(8);
  texto(pie, `TRABADOS ${d.contadores.trabados}`, 10, COLOR.error, true);
  if (d.ejemplo) { pie.addSpacer(); texto(pie, "ejemplo", 9, COLOR.suave, false); }

  // Que iOS lo vuelva a pedir en ~15 min (iOS decide el momento exacto).
  w.refreshAfterDate = new Date(Date.now() + 15 * 60 * 1000);
  return w;
}

const widget = armarWidget(await leerDatos());
if (config.runsInWidget) Script.setWidget(widget);
else await widget.presentMedium();
Script.complete();
