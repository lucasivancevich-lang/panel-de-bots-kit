# Panel de bots

Plantilla de un tablero para ver, de un vistazo, **qué bots están pasando datos de verdad**.

Cada bot (un asistente con IA, un script, una rutina) reporta su estado. El tablero lo dibuja como una red de
«avenidas» de neón entre los bots y los sistemas:

| Color | Qué significa |
| --- | --- |
| 🟢 Verde `#5dff4a`, con corriente animada | **Fluye**: llegó un dato real dentro del tiempo esperado |
| 🔴 Rojo, con una ✕ | **Con error**: el último reporte dijo que falló |
| ⚪ Gris punteado | **Sin dato reciente**: se esperaba un dato y no llegó a tiempo |
| ⚪ Gris | **En reposo** o **sin evidencia**: no hay nada que mostrar |

La regla de oro: **verde solo si hay un dato real**. Nada se pinta de verde «por defecto».

![Demo en escritorio](docs/demo-1440.png)

<img src="docs/demo-390.png" alt="Demo en el celu" width="260">

## Arrancar en 1 minuto (sin configurar nada)

```bash
npm install
npm run dev
# abrí http://localhost:3000
```

Sin variables de entorno, el tablero usa **datos de ejemplo** (`data/ejemplo-estado.json`), el login está apagado y
el botón de órdenes está desactivado. Arriba aparece la etiqueta **EJEMPLO** para que nadie lo confunda con datos reales.

## Guía interactiva (`/guia`)

La plantilla incluye una página con dos guías: **«Arranco de cero»** (paso a paso con casillas, progreso guardado en el
navegador) y **«Ya tengo idea»** (descarga del Markdown, mensaje para tu IA y checklist compacta).

- Textos: `lib/guia.ts`. El nombre de la guía es la constante `NOMBRE_GUIA`.
- Rutas: `app/guia/` (`/guia`, `/guia/cero`, `/guia/idea`). Estilos: `app/guia/guia.css`.
- El Markdown descargable es `public/guia-panel-bots.md`. Es una copia de `../guia/guia-panel-bots.md`: si editás uno, copialo al otro.
- El botón «Armá el tuyo» del tablero aparece solo con datos de ejemplo; con datos en vivo no se muestra.

## Cómo está armado

```
data/board.json            → la red: nodos (bots, hubs, fuentes), tuberías y fichas (textos de cada bot)
config/vistas.ts           → la geometría: posición de cada nodo y recorrido de cada tubería (escritorio y celu)
data/ejemplo-estado.json   → estado de ejemplo (horarios relativos: "-12m", "-3h", "-2d")
lib/estado.ts              → reglas: cuándo una tubería fluye, está atrasada, en error o en reposo
lib/estado-server.ts       → de dónde sale el estado en vivo (Edge Config, un JSON propio o el ejemplo)
app/api/widget             → resumen chico para widgets del celu (protegido con WIDGET_KEY)
app/api/orden              → botón «orden»: reenvía la orden a tu webhook (opcional)
config/actions.ts          → qué órdenes existen
scripts/reportar.mjs       → ejemplo de cómo un bot escribe su estado en Edge Config
```

### Tuberías: periódicas y por evento

Cada tubería en `data/board.json` puede tener:

- `"modo": "periodico", "cada": 90` → se espera un dato cada 90 minutos. Si llegó a tiempo, **fluye**; si no, queda
  **sin dato reciente** (gris punteado). Poné algo de margen: un bot que corre cada hora → `cada: 90`; uno diario → `cada: 1500`.
- `"modo": "evento"` → solo se mueve cuando hay algo para mandar. Fluye durante 60 minutos después del último dato
  (ajustable con el slider «reposo» del panel) y después queda **en reposo**.
- Sin `modo` → se trata como evento.

### Tuberías derivadas (`deriva`)

Una tubería troncal entre dos hubs (por ejemplo, Asistente central → Sistema de gestión) muchas veces no tiene un
monitor propio. Con `"deriva": ["m-fact", "m-taller"]` su estado sale **solo** de las tuberías que la alimentan:

1. Si la troncal tiene su propia falla → roja.
2. Si alguna tubería que la alimenta fluye → verde.
3. Si ninguna fluye pero alguna falla → roja.
4. Si no → gris. Nunca se inventa un dato.

La ficha de la troncal muestra de qué tuberías salió el estado.

### Conexiones vigiladas

Si un bot mantiene abierta una sesión en un portal (webmail, portal de proveedores, etc.), definila en `sessions`
de `data/board.json` y hacé que su tubería use `"item": "ses:<id>"`. El estado de la conexión (`viva`, `sin_verificar`,
`caida`) pinta la tubería y alimenta los contadores «Conexiones vivas», «Horas conectadas» y «Días sin caída».

## Estado en vivo: cómo reporta cada bot

El estado es un JSON con estas claves (todas opcionales):

```jsonc
{
  "tuberias": {
    "m-ventas": { "visto": "2026-01-01T13:00:00Z", "chequeo": "2026-01-01T13:05:00Z", "falla": false, "detalle": "Cargó 6 pedidos" },
    "p:ctl":    { "visto": "2026-01-01T12:00:00Z", "falla": false, "oks": 28, "corridas": 30 }
  },
  "sesiones":   { "webmail": { "estado": "viva", "lastCheck": "2026-01-01T13:00:00Z", "desde": "2025-12-31T07:00:00Z", "evidencia": "Bandeja abierta" } },
  "fichas":     { "stock": { "kind": "stuck", "badge": "TRABADO", "why": "La planilla no abre" } },
  "contadores": { "alertas_mes": 7 },
  "listas":     { "resueltos": ["stock"], "pendientes": [{ "text": "Algo nuevo", "owner": "Vos" }], "hechos": [] }
}
```

- `visto`: última vez que pasaron datos **de verdad** (fecha ISO). De acá sale el verde.
- `chequeo`: última vez que el bot miró, aunque no hubiera nada nuevo.
- `falla`: `true` si el último intento falló (pinta rojo).
- Todo se valida: claves desconocidas, fechas inválidas o tipos raros se ignoran sin romper el tablero.

Lo típico: **cada bot tiene una rutina por hora** que, al terminar, escribe su entrada (`visto`/`falla`/`detalle`).

### Opción A: Vercel Edge Config (recomendada, gratis)

1. En Vercel: **Storage → Create → Edge Config**, y conectalo a tu proyecto. Vercel crea la variable `EDGE_CONFIG`
   (cadena de conexión de solo lectura) en el proyecto.
2. Tus bots escriben con la API de Vercel (leer → mezclar → escribir). Mirá `scripts/reportar.mjs`.
3. Escribí siempre **objetos JSON**, no texto. `upsert` reemplaza la clave entera: leé, cambiá tu entrada y escribí todo.
4. Si dos rutinas escriben la misma clave al mismo tiempo, una puede pisar a la otra. Separá claves por rutina
   (`sesiones` para una, `tuberias` para otra) o escribí desde un solo lugar.

### Opción B: tu propio endpoint JSON

Poné `ESTADO_URL` con cualquier URL que devuelva el JSON de arriba (un servidor tuyo, una función, un archivo
estático privado). Si necesita autenticación, `ESTADO_TOKEN` se manda como `Authorization: Bearer ...`.

Si la fuente configurada falla, el tablero se muestra **todo gris** con la etiqueta «SIN DATOS EN VIVO». Nunca vuelve
a los datos de ejemplo cuando hay una fuente configurada.

## Publicar en Vercel (plan gratis)

1. Subí esta carpeta a un repo tuyo en GitHub (o hacé un *fork*).
2. En [vercel.com](https://vercel.com): **Add New → Project → Import** tu repo. Framework: Next.js (lo detecta solo).
3. **Environment Variables**: cargá solo lo que uses (ver `.env.example`). Para una demo no hace falta nada.
4. **Deploy**. Cada `git push` a la rama principal vuelve a publicar.

### Login opcional (GitHub)

Apagado por defecto. Para prenderlo:

1. GitHub → Settings → Developer settings → **OAuth Apps → New OAuth App**.
   *Homepage URL*: tu dominio. *Authorization callback URL*: `https://TU-PROYECTO.vercel.app/api/auth/callback/github`.
2. En Vercel: `AUTH_GITHUB_ID`, `AUTH_GITHUB_SECRET`, `AUTH_SECRET` (generalo con `npx auth secret`) y
   `LOGIN_GITHUB_USUARIOS` con tu usuario (o varios separados por coma).

### Botón «orden» opcional

Cada ficha puede tener órdenes («Intentar reparar», «Orden libre», etc.). El servidor las valida contra
`config/actions.ts` y las manda por `POST` a `ORDEN_WEBHOOK_URL` con este cuerpo:

```json
{ "action": "free_order", "target": "texto de la orden", "description": "...", "requested_at": "2026-01-01T13:00:00.000Z" }
```

Si definís `ORDEN_WEBHOOK_SECRET`, va como `Authorization: Bearer ...` para que tu webhook pueda verificarlo.
Por seguridad, las órdenes **solo funcionan con el login activo**, salvo que pongas `ORDEN_SIN_LOGIN=1` a propósito.

## Widgets del celu

`GET /api/widget` devuelve un resumen chico (contadores, cuántas tuberías fluyen/fallan/están grises y hasta 6
destacados). Necesita `WIDGET_KEY` (cabecera `x-widget-key` o `?key=`). Sin clave responde 503, salvo
`WIDGET_PUBLICO=1` para demos. Instrucciones para iPhone (Scriptable) y Android (PWA, KWGT, Tasker) en la carpeta
`widget/`.

La plantilla ya es una **PWA**: en Android, Chrome → «Agregar a la pantalla principal»; en iPhone, Safari → Compartir →
«Agregar a inicio».

## Personalizar

- **Bots y textos**: `data/board.json` (`nodes`, `pipes`, `items`).
- **Dibujo**: `config/vistas.ts`. Las tuberías son polilíneas con ángulos de 90°; la corriente va del primer punto al
  último. Cada nodo y cada tubería necesita lugar en las dos vistas (`ancho` y `alto`), o figurar en `sinDibujar`.
- **Colores de identidad**: `COLORES_IDENTIDAD` en `config/vistas.ts`. Los colores de estado están en `lib/colores.ts`.
- **Nombre del asistente** en los textos: `NOMBRE_ASISTENTE` en `config/actions.ts`.
- **Zona horaria**: `NEXT_PUBLIC_ZONA_HORARIA`.
- **Íconos**: `scripts/icono/icono.svg` → `python3 scripts/iconos.py`.

## Seguridad

- Nunca subas claves al repo: van en las variables de entorno de Vercel o en `.env.local` (ignorado por git).
- El tablero no muestra datos personales si no los ponés vos: escribí detalles cortos y genéricos.
- Protegé `/api/widget` con `WIDGET_KEY` y, si el tablero muestra algo sensible, prendé el login.
- El token que usan tus bots para escribir en Edge Config es de escritura: guardalo solo donde corre el bot.

## Comandos

```bash
npm run dev        # desarrollo
npm run typecheck  # TypeScript
npm run lint       # ESLint
npm run build      # build de producción
```

## Licencia

MIT. Las fuentes (Barlow Condensed e Inter) son libres (SIL Open Font License) y se cargan desde Google Fonts con
`next/font` al compilar; el repo no incluye archivos de fuentes.
