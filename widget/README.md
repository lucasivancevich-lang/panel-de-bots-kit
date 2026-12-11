# Widgets para el celu

Los dos widgets leen el mismo endpoint chico del tablero:

```
GET https://TU-PROYECTO.vercel.app/api/widget
Cabecera:  x-widget-key: TU_CLAVE      (o, si la app no deja mandar cabeceras:  ?key=TU_CLAVE)
```

Respuesta (solo resumen, sin textos de fichas ni evidencias):

```json
{
  "titulo": "Panel de bots",
  "contadores": { "ok": 12, "riesgo": 1, "trabados": 1 },
  "tuberias": { "fluye": 12, "error": 1, "gris": 6, "total": 19 },
  "destacados": [ { "nombre": "Webmail", "estado": "fluye" }, { "nombre": "Bot Precios", "estado": "error" } ],
  "ultimoDato": "10:10",
  "ejemplo": true,
  "generado": "2026-01-01T13:00:00.000Z"
}
```

- Sin `WIDGET_KEY` en Vercel, la ruta responde **503** (apagada). Para una demo con datos de ejemplo podés poner `WIDGET_PUBLICO=1`.
- Usá una clave **solo para el widget**, larga y al azar (por ejemplo `openssl rand -hex 24`). Si se filtra, la cambiás en Vercel y listo.

---

## iPhone: Scriptable

Archivo: [`panel-bots-scriptable.js`](./panel-bots-scriptable.js). Usa solo fuentes del sistema.

1. Instalá **Scriptable** desde la App Store.
2. Creá un script nuevo y pegá el contenido del archivo.
3. Cambiá `URL_TABLERO` por la dirección de tu proyecto.
4. Guardá la clave en el **Llavero** de Scriptable (no en el código). Corré una vez un script con
   `Keychain.set("panel-bots-widget-key", "TU_CLAVE")` y después borrá esa línea.
5. En la pantalla de inicio: mantené presionado → **+** → **Scriptable** → elegí tamaño chico o mediano →
   tocá el widget en modo edición → en **Script** elegí el tuyo.

Al tocar el widget se abre el tablero. iOS decide cada cuánto lo refresca (suele ser cada 15 minutos o más).

## Android

### Opción A: PWA («Agregar a pantalla de inicio»)

La plantilla ya trae `manifest.webmanifest` e íconos (192, 512, maskable y apple-touch).

1. Abrí el tablero en **Chrome** para Android.
2. Menú ⋮ → **Agregar a la pantalla principal** (o **Instalar app**, según la versión).
3. Queda un ícono que abre el tablero a pantalla completa, sin barra del navegador.

No es un widget con datos (es un acceso directo), pero es lo más simple y no necesita apps extra.
Si tenés el login activo, la primera vez te pide entrar con GitHub.

### Opción B: KWGT (widget con datos)

[KWGT Kustom Widget Maker](https://play.google.com/store/apps/details?id=org.kustom.widget) permite armar widgets a medida
y tiene una función de «web get» (`wg`) que baja una URL y lee un campo de un JSON.

Pasos generales (los nombres exactos de los menús cambian entre versiones de la app; guiate por los íconos):

1. Instalá KWGT. Algunas funciones pueden pedir la versión Pro.
2. Agregá un widget de KWGT a la pantalla de inicio, tocalo para editarlo y empezá desde un widget vacío.
3. Agregá elementos de **texto**. En cada uno, en el contenido, usá una fórmula con `wg` apuntando al endpoint con la clave
   en la URL (KWGT no deja mandar cabeceras):

   ```
   $wg("https://TU-PROYECTO.vercel.app/api/widget?key=TU_CLAVE", json, ".tuberias.fluye")$ fluyen
   $wg("https://TU-PROYECTO.vercel.app/api/widget?key=TU_CLAVE", json, ".tuberias.error")$ con error
   $wg("https://TU-PROYECTO.vercel.app/api/widget?key=TU_CLAVE", json, ".contadores.trabados")$ trabados
   Último dato: $wg("https://TU-PROYECTO.vercel.app/api/widget?key=TU_CLAVE", json, ".ultimoDato")$
   ```

4. Para el color, podés usar una fórmula condicional sobre el valor de `.tuberias.error` (rojo si es mayor que 0, verde si no)
   en el color del texto o de una figura. Verde del tablero: `#5dff4a`. Rojo: `#ff5a5f`. Gris: `#7f93ad`.
5. En las opciones del widget, configurá que al tocarlo abra la URL del tablero.
6. Guardá. KWGT refresca los datos web cada cierto tiempo (configurable en sus ajustes).

> Ojo: con `?key=` la clave queda dentro de la configuración del widget. Usá una clave exclusiva para el widget
> (el endpoint solo devuelve el resumen, nada sensible) y no compartas capturas de esa pantalla.

### Opción C (opcional): Tasker o una app de atajos HTTP

Con **Tasker** (acción *HTTP Request*) o una app de atajos HTTP (por ejemplo *HTTP Shortcuts*, de código abierto) podés:

- Hacer un `GET` al endpoint con la cabecera `x-widget-key`.
- Leer el JSON y mostrar una notificación o un *toast* con `tuberias.error` y `contadores.trabados`.
- Programarlo cada hora, o ponerlo como acceso directo/widget de un toque.

Es más trabajo de armar que KWGT, pero permite alertas (por ejemplo, avisar solo si `tuberias.error > 0`).
