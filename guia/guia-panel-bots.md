# Panel de bots: un tablero que muestra la realidad

*Guía para armar tu propio tablero de bots con IA, publicarlo gratis y verlo en el celu.*

**Ver demo:** https://panel-de-bots-kit.vercel.app

**Guía interactiva (paso a paso, con casillas para tildar):** https://panel-de-bots-kit.vercel.app/guia

---

## 1. La idea

Cuando empezás a usar asistentes de IA en serio, enseguida tenés **varios bots** haciendo cosas: uno lee facturas
del mail, otro carga pedidos que llegan por WhatsApp, otro revisa precios, otro arma reportes. El problema aparece
rápido: **¿cómo sabés si de verdad están andando?**

Un bot puede decirte "listo" en el chat y no haber hecho nada. Una sesión en un portal se cierra sola a la madrugada.
Una rutina deja de correr y nadie se entera hasta que falta un dato.

La propuesta de este kit es simple:

1. **Cada bot reporta.** Al terminar su tarea, escribe en un lugar compartido: *cuándo pasó un dato real*, *si falló*
   y *un detalle corto*.
2. **Un tablero muestra la realidad.** Dibuja la red de bots como avenidas de neón y pinta cada una según lo que
   reportaron.
3. **Verde solo si hay dato real.** Ninguna avenida es verde "por defecto". Si no llegó un dato a tiempo, queda gris.
   Si el último intento falló, queda roja. Así el tablero no te miente.

![El tablero con datos de ejemplo](../shots/demo-1440.png)

Tocás cualquier bot o avenida y se abre su **ficha**: por qué está así, de dónde sale la evidencia, qué riesgo hay y
qué hacer.

![Ficha de un bot con error](../shots/demo-ficha-1440.png)

## 2. Arquitectura

```mermaid
flowchart TB
  subgraph bots["Tus bots (cada uno con una rutina por hora)"]
    direction LR
    V["Bot Ventas"]
    F["Bot Facturas"]
    T["Bot Taller"]
  end
  F -- "cada bot escribe visto · falla · detalle" --> EC[("Estado en vivo<br/>Edge Config o endpoint JSON")]
  V --> EC
  T --> EC
  EC -- "solo lectura" --> APP["Tablero Next.js en Vercel<br/>board.json + vistas.ts = la red y el dibujo"]
  APP --> WEB["Navegador / PWA<br/>avenidas verdes, rojas y grises"]
  APP -- "/api/widget + clave" --> WID["Widget iPhone · Android"]
  WEB -. "botón orden (opcional)" .-> APP
  APP -. "POST al webhook" .-> AS["Tu asistente"]
```

![Arquitectura](arquitectura.png)

- **Tus bots** (asistentes con IA, scripts, automatizaciones) tienen cada uno una **rutina por hora** que escribe su
  estado.
- El **estado en vivo** vive en **Vercel Edge Config** (un almacén chiquito de clave/valor, gratis) o en cualquier
  **endpoint JSON** tuyo.
- El **tablero** es una app **Next.js** publicada en **Vercel**. Lee el estado (solo lectura), lo combina con la
  definición de la red (`data/board.json`) y el dibujo (`config/vistas.ts`), y aplica las reglas.
- El **widget** del celu lee un resumen chico (`/api/widget`) protegido con una clave.
- Opcional: un **botón de órdenes** que manda un `POST` a un webhook de tu asistente ("intentá reparar esto").

## 3. Cómo reporta cada bot

El estado es un JSON. La parte central es `tuberias`: una entrada por cada avenida del tablero.

```json
{
  "tuberias": {
    "m-ventas": {
      "visto": "2026-01-01T13:00:00Z",
      "chequeo": "2026-01-01T13:05:00Z",
      "falla": false,
      "detalle": "Cargó 6 pedidos sin errores"
    }
  }
}
```

| Campo | Qué es |
| --- | --- |
| `visto` | Última vez que pasaron **datos de verdad** (fecha ISO, en UTC). De acá sale el verde. |
| `chequeo` | Última vez que el bot miró, aunque no hubiera nada nuevo. |
| `falla` | `true` si el último intento falló. Pinta la avenida de rojo. |
| `detalle` | Una frase corta y **sin datos personales**: "Cargó 6 pedidos", "3 precios no coinciden". |

**La receta para cada bot:**

1. Al final de su tarea (o en una rutina que corra cada hora), el bot arma su entrada.
2. **Lee** la clave `tuberias` actual, **cambia solo su entrada** y **escribe el objeto completo** de vuelta.
   En Edge Config, la operación `upsert` reemplaza la clave entera: si no leés antes, borrás lo de los otros bots.
3. Escribe siempre un **objeto JSON**, nunca un texto con JSON adentro.
4. Si falló, pone `falla: true` y **no** actualiza `visto` (el último dato bueno sigue siendo el de antes).

En la plantilla, `scripts/reportar.mjs` hace exactamente eso con la API de Vercel. Si tu bot es un asistente con
IA que corre rutinas programadas, le podés pedir: *"al terminar, corré este script con el id de tu tubería y el
resultado"*.

> **Ojo con los límites del plan gratis.** En Vercel Hobby, Edge Config permite **1 sola libreta** y trae **unas 100 escrituras
> por mes incluidas** (cada reporte de un bot es una escritura). Si tus bots reportan cada hora, no alcanza. Para
> probar sirve; para algo en serio, usá tu propio endpoint JSON (`ESTADO_URL`). Chequeá los límites vigentes en la
> documentación de Vercel («Edge Config limits»).

Además de `tuberias`, hay claves opcionales: `sesiones` (conexiones a portales que un bot mantiene abiertas),
`fichas` (cambiar a mano el estado de una ficha), `contadores` y `listas` (pendientes y hechos).
Todo se valida: si un bot escribe algo raro, se ignora sin romper el tablero.

## 4. Reglas de las avenidas

| Estado | Color | Cuándo |
| --- | --- | --- |
| **Fluye** | Verde `#5dff4a` con corriente animada | Llegó un dato real dentro del tiempo esperado |
| **Con error** | Rojo con una ✕ | El último reporte tiene `falla: true` |
| **Sin dato reciente** | Gris punteado | Se esperaba un dato y no llegó a tiempo |
| **En reposo** | Gris | Avenida por evento sin movimiento reciente |
| **Sin evidencia** | Gris tenue | Nadie reportó nunca nada |

**Periódicas y por evento.** Cada avenida se define en `data/board.json`:

- **Periódica** (`"modo": "periodico", "cada": 90`): se espera un dato cada 90 minutos. Dejá margen: un bot que corre
  cada hora → `cada: 90`; uno diario → `cada: 1500` (25 h).
- **Por evento** (`"modo": "evento"`): solo se mueve cuando hay algo que mandar (por ejemplo, un envío despachado).
  Queda verde 60 minutos después del último dato y después pasa a reposo. Que esté gris no es un problema.

**Avenidas derivadas.** Una troncal entre dos hubs (por ejemplo, *Asistente central → Sistema de gestión*) muchas
veces no tiene monitor propio. Con `"deriva": ["m-fact", "m-taller"]` su color sale solo de las avenidas que la
alimentan: verde si alguna fluye, roja si ninguna fluye y alguna falla, gris si no. **Nunca se inventa un dato.**

**Las fichas siguen a las avenidas.** Un bot cuya avenida está en error no puede figurar como OK.

## 5. Publicarlo en Vercel (gratis), paso a paso

Necesitás una cuenta de **GitHub** y una de **Vercel** (el plan *Hobby* es gratis para uso personal).

1. **Fork / repo propio.** Subí la carpeta `template/` a un repo nuevo en tu GitHub (o hacé un *fork* si alguien la
   publicó).
2. **Probalo local** (opcional): `npm install` y `npm run dev`, y abrí `http://localhost:3000`. Sin configurar nada
   ves los datos de ejemplo, con la etiqueta **EJEMPLO**.
3. **Import.** En Vercel: *Add New → Project → Import* tu repo. Detecta Next.js solo. No toques nada más.
4. **Variables de entorno.** Para una demo no hace falta ninguna. Para datos reales:
   - *Storage → Create → Edge Config* y conectalo al proyecto: Vercel crea la variable `EDGE_CONFIG` sola.
   - `WIDGET_KEY`: una clave larga al azar para el widget.
   - Opcional: login con GitHub (`LOGIN_GITHUB_USUARIOS`, `AUTH_GITHUB_ID`, `AUTH_GITHUB_SECRET`, `AUTH_SECRET`).
   - Opcional: órdenes (`ORDEN_WEBHOOK_URL`, `ORDEN_WEBHOOK_SECRET`).
5. **Deploy.** En un minuto tenés tu tablero en `https://TU-PROYECTO.vercel.app`. Cada `git push` lo vuelve a publicar.
6. **Conectá un bot.** Elegí uno, dale el id de su avenida (por ejemplo `m-ventas`) y hacé que escriba su estado
   cada hora. Mirá cómo su avenida se pone verde.

> Si el tablero queda abierto sin login, cualquiera con el link ve los nombres de tus bots y los detalles que
> escriban. Para algo personal, prendé el login.

## 6. Widget en el iPhone (Scriptable)

1. Instalá **Scriptable** (gratis, App Store).
2. Creá un script nuevo con el contenido de `widget/panel-bots-scriptable.js`.
3. Cambiá `URL_TABLERO` por `https://TU-PROYECTO.vercel.app`.
4. Guardá la clave en el **Llavero** de Scriptable, no en el código:
   corré una vez `Keychain.set("panel-bots-widget-key", "TU_CLAVE")` y borrá esa línea.
5. Pantalla de inicio → mantener presionado → **+** → **Scriptable** → tamaño chico o mediano → elegí tu script.

Muestra cuántas avenidas fluyen, cuántas fallan y cuántas están grises, más los bots destacados.
Lo que falla aparece primero. Al tocarlo se abre el tablero.

![Widget (maqueta con datos de ejemplo)](../shots/widget-mock.png)

## 7. Android

- **A. PWA ("Agregar a la pantalla principal").** La plantilla ya trae manifest e íconos. En Chrome: menú ⋮ →
  *Agregar a la pantalla principal* / *Instalar app*. Es un acceso directo a pantalla completa, sin datos en el ícono.
- **B. KWGT.** Widget a medida que puede leer un JSON de una URL con la función `wg`. Como KWGT no manda cabeceras,
  la clave va en la URL: `.../api/widget?key=TU_CLAVE`. Usá una clave solo para el widget. Ejemplo de fórmula:
  `$wg("https://TU-PROYECTO.vercel.app/api/widget?key=TU_CLAVE", json, ".tuberias.error")$`.
- **C. Tasker o una app de atajos HTTP** (opcional). Un `GET` con la cabecera `x-widget-key` cada hora, y una
  notificación solo si `tuberias.error > 0`.

Los pasos detallados están en `widget/README.md`.

## 8. Seguridad (leelo antes de publicar)

- **Nunca subas claves al repo.** Van en las variables de entorno de Vercel o en `.env.local` (que git ignora).
  Si subiste una por error, **cambiala**: borrarla del repo no alcanza, queda en el historial.
- **Protegé el endpoint del widget** con `WIDGET_KEY`. Sin clave, la ruta responde 503 (apagada).
- **Nada de datos personales en el tablero:** ni nombres de clientes, ni mails, ni teléfonos, ni montos. Los
  `detalle` tienen que ser frases genéricas.
- **El token de escritura** (el que usan tus bots para escribir en Edge Config) queda solo donde corre el bot.
  El tablero usa una conexión de **solo lectura**.
- **Las órdenes** (botón que habla con tu asistente) solo funcionan con login activo, salvo que lo cambies a propósito.
  Tu webhook tiene que verificar el secreto y pedir confirmación antes de hacer algo importante.
- Si usás fuentes o logos de una marca, revisá su licencia. La plantilla usa solo fuentes libres (Barlow Condensed e
  Inter, licencia OFL) y no incluye archivos de fuentes.

## 9. Ideas para extender

- **Alertas al celu** cuando una avenida pasa a rojo (ntfy, Telegram o cualquier servicio de notificaciones push), con un contador de alertas del mes
  (`contadores.alertas_mes`).
- **Historial**: guardar cada reporte en una base (por ejemplo, Postgres o un archivo) y mostrar un gráfico de las
  últimas 24 h por avenida.
- **Control de calidad del dato**: además de "pasó algo", validar el contenido (que la factura tenga monto, que el
  pedido tenga cliente).
- **Más hubs y salas**: agrupar bots por área (operaciones, personal, finanzas) y dibujar cada sala.
- **Botón "reparar" con IA**: que el asistente lea la ficha, proponga un arreglo y te pida OK antes de tocar nada.
- **Modo TV**: una pantalla en la oficina con el tablero en "solo problemas".
- **Varios usuarios**: login con lista de permitidos y permisos por sala.

## 10. Qué trae el kit

| Carpeta | Qué hay |
| --- | --- |
| `template/` | La plantilla Next.js lista para subir a GitHub y publicar en Vercel (MIT). |
| `widget/` | Script de Scriptable para iPhone y guía de Android (PWA, KWGT, Tasker). |
| `guia/` | Esta guía en Markdown y en PDF, con el diagrama. |
| `shots/` | Capturas de la demo (escritorio, celu, ficha y widget). |

*Hecho con fines educativos. Los bots, sistemas y datos de los ejemplos son inventados.*
