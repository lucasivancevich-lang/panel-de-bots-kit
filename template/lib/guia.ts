/**
 * Contenido de la guía interactiva (/guia). Todo el texto vive acá, así se edita sin tocar los componentes.
 * Para cambiarle el nombre a la guía, tocá NOMBRE_GUIA.
 */

export const NOMBRE_GUIA = "De cero a verde neón";
export const BAJADA_GUIA = "Armá tu propio tablero de bots con IA, publicalo gratis y llevalo en el celu. Sin saber nada de antes.";

/** Repo público del kit (para el paso del fork). Si lo movés, cambiá solo esta línea. */
export const REPO_URL = "https://github.com/lucasivancevich-lang/panel-de-bots-kit";
/** Demo publicada. */
export const DEMO_URL = "https://panel-de-bots-kit.vercel.app";
/** Guía en Markdown, servida como archivo estático desde public/. */
export const MD_RUTA = "/guia-panel-bots.md";
export const MD_NOMBRE_ARCHIVO = "guia-panel-bots.md";

export const CLAVE_CERO = "panel-bots-guia-cero-v1";
export const CLAVE_IDEA = "panel-bots-guia-idea-v1";

/* ───────────────────────── Tipos ───────────────────────── */

/** Texto con **negrita** y `código` en línea. */
export type Bloque =
  | { t: "p"; x: string }
  | { t: "ul"; items: string[] }
  | { t: "ol"; items: string[] }
  | { t: "code"; x: string; etiqueta?: string }
  | { t: "nota"; x: string; tono?: "tip" | "aviso" };

export interface Paso {
  id: string;
  fase: string;
  emoji: string;
  titulo: string;
  minutos: number;
  /** Los opcionales no cuentan para la barra de progreso. */
  opcional?: boolean;
  /** Qué es esto, en palabras de todos los días. */
  queEs: string;
  hacer: Bloque[];
  listo: string;
  trabado?: string[];
  /** Un detalle extra para el mensaje a la IA de este paso. */
  ayudaIA?: string;
}

/* ───────────────────────── Diccionario de bolsillo ───────────────────────── */

export const GLOSARIO: { palabra: string; emoji: string; def: string }[] = [
  { palabra: "GitHub", emoji: "🐙", def: "Como un Google Drive pero para código: guarda tu proyecto y todo el historial de cambios." },
  { palabra: "Repo (repositorio)", emoji: "📁", def: "Una carpeta de proyecto que vive en GitHub." },
  { palabra: "Fork", emoji: "🍴", def: "Una copia tuya de un repo ajeno. Cambiás lo tuyo sin tocar el original." },
  { palabra: "Vercel", emoji: "▲", def: "Una compañía que presta una computadora prendida 24 h para que tu página esté en internet. Para uso personal es gratis." },
  { palabra: "Deploy", emoji: "🚀", def: "Publicar: agarrar tu código, armar la página y ponerla online. En Vercel pasa solo cada vez que cambiás algo en GitHub." },
  { palabra: "Variable de entorno", emoji: "🔑", def: "Un ajuste (o un secreto) que le pasás a la app desde Vercel sin escribirlo en el código. Como la llave de tu casa: no se deja pegada en la puerta." },
  { palabra: "Token / clave", emoji: "🎟️", def: "Una contraseña para programas. Deja que tu bot escriba sin ser vos. Se trata como una contraseña: nunca en el repo, nunca en un chat." },
  { palabra: "JSON", emoji: "🧾", def: "Una forma de escribir datos con llaves y comillas que las máquinas leen fácil. Ejemplo: {\"bot\": \"ventas\", \"falla\": false}." },
  { palabra: "Edge Config", emoji: "📒", def: "Una libretita chiquita de Vercel donde tus bots anotan cómo les fue y el tablero lee. Gratis, pero con límites." },
  { palabra: "Endpoint JSON", emoji: "🔌", def: "Una dirección web que, al abrirla, devuelve datos en formato JSON. Es la otra manera de darle al tablero el estado de tus bots." },
  { palabra: "Terminal", emoji: "⌨️", def: "Una ventana donde le escribís órdenes a la compu en lugar de hacer clics. Parece de hacker, pero es copiar, pegar y Enter." },
  { palabra: "Scriptable", emoji: "📱", def: "App gratis de iPhone que corre programitas, incluso como widget en la pantalla de inicio." },
  { palabra: "Llavero (Keychain)", emoji: "🗝️", def: "La cajita fuerte del iPhone. Scriptable guarda ahí la clave del widget para que no quede escrita en el script." },
  { palabra: "PWA", emoji: "📲", def: "Una página web que se instala en el celu y se abre a pantalla completa, como si fuera una app." },
];

/* ───────────────────────── Guía desde cero ───────────────────────── */

export const PASOS: Paso[] = [
  {
    id: "github",
    fase: "Primero lo primero",
    emoji: "🐙",
    titulo: "Hacete una cuenta en GitHub",
    minutos: 5,
    queEs:
      "GitHub es donde vive el código de tu tablero. Pensalo como un Drive para proyectos: ahí guardás todo y Vercel lo lee para publicarlo.",
    hacer: [
      {
        t: "ol",
        items: [
          "Entrá a **github.com** y tocá **Sign up**.",
          "Poné tu mail, una contraseña larga y un nombre de usuario. Ojo: el usuario es **público** (se ve en las direcciones de tus proyectos), elegí uno que te cierre.",
          "Resolvé el rompecabezas anti-robots y poné el código que te llega por mail.",
          "Recomendado: activá la verificación en dos pasos en **Settings → Password and authentication**.",
        ],
      },
    ],
    listo: "Ves tu perfil en `github.com/TU-USUARIO`.",
    trabado: [
      "No llega el mail de verificación: mirá spam o promociones y pedí que lo reenvíen desde la misma pantalla.",
      "Dice que el usuario ya existe: probá agregarle un número o tu apodo.",
    ],
  },
  {
    id: "vercel",
    fase: "Primero lo primero",
    emoji: "▲",
    titulo: "Hacete una cuenta en Vercel (plan gratis)",
    minutos: 5,
    queEs:
      "Vercel es quien deja tu tablero abierto en internet las 24 horas. Tiene un plan gratis que se llama **Hobby**, pensado para proyectos personales, y no te pide tarjeta.",
    hacer: [
      {
        t: "ol",
        items: [
          "Entrá a **vercel.com** y tocá **Sign Up**.",
          "Cuando te pregunte el plan, elegí **Hobby** (el gratis, para uso personal) y poné tu nombre.",
          "Tocá **Continue with GitHub** y autorizá. Así Vercel puede ver tus repos y publicarlos solo.",
        ],
      },
      {
        t: "nota",
        tono: "aviso",
        x: "Hobby es para uso personal y sin fines comerciales. Si lo vas a usar para el trabajo de una empresa, mirá las condiciones de Vercel antes de seguir.",
      },
    ],
    listo: "Ves el panel de Vercel (Dashboard) con un botón **Add New…**.",
    trabado: [
      "Te pide un nombre de equipo: poné tu nombre, es solo una etiqueta.",
      "Te ofrece un plan pago: ignoralo, todo lo que hacemos entra en Hobby.",
    ],
  },
  {
    id: "herramientas",
    fase: "Primero lo primero",
    emoji: "🧰",
    titulo: "Instalá lo básico en tu compu",
    minutos: 15,
    opcional: true,
    queEs:
      "Para **publicar** el tablero no necesitás instalar nada: todo se hace desde el navegador. Pero para probarlo en tu compu y para correr el script que reporta datos (paso 11) vas a necesitar Node.js y Git. Si vas a pedirle a tu IA que haga esa parte, podés saltearte este paso.",
    hacer: [
      {
        t: "ol",
        items: [
          "Bajá **Node.js** (versión LTS, la 20 o más nueva) desde **nodejs.org** e instalalo con todo por defecto.",
          "Bajá **Git** desde **git-scm.com** e instalalo con todo por defecto.",
          "Abrí la terminal: en Mac, `Cmd + Espacio` y escribí «Terminal». En Windows, buscá «PowerShell» en el menú Inicio.",
          "Chequeá que quedó todo bien escribiendo estos dos comandos (uno por vez, Enter después de cada uno):",
        ],
      },
      { t: "code", x: "node -v\ngit --version", etiqueta: "Terminal" },
      { t: "nota", tono: "tip", x: "Un editor de texto cómodo ayuda mucho: **VS Code** (code.visualstudio.com) es gratis. No es obligatorio." },
    ],
    listo: "Los dos comandos muestran un número de versión (algo como `v22.x.x` y `git version 2.x`).",
    trabado: [
      "«command not found» o «no se reconoce el comando»: cerrá la terminal, abrila de nuevo y reintentá. Si sigue igual, reiniciá la compu.",
    ],
  },
  {
    id: "fork",
    fase: "Tu tablero de ejemplo",
    emoji: "🍴",
    titulo: "Copiá el kit a tu GitHub (fork)",
    minutos: 3,
    queEs:
      "Un **fork** es una copia tuya del kit. Todo lo que cambies queda en tu copia y el original no se toca. El repo trae varias carpetas; el tablero está en la que se llama `template`.",
    hacer: [
      {
        t: "ol",
        items: [
          `Abrí el repo del kit: **${REPO_URL.replace("https://", "")}**.`,
          "Arriba a la derecha tocá **Fork**.",
          "Dejá los datos como están y tocá **Create fork**.",
          "Listo: ahora estás en `github.com/TU-USUARIO/panel-de-bots-kit`, que es **tu** copia.",
        ],
      },
    ],
    listo: "En la esquina superior izquierda de la página del repo dice «TU-USUARIO / panel-de-bots-kit» y, debajo, «forked from…».",
    trabado: ["No ves el botón Fork: confirmá que iniciaste sesión en GitHub (arriba a la derecha tiene que estar tu avatar)."],
  },
  {
    id: "deploy",
    fase: "Tu tablero de ejemplo",
    emoji: "🚀",
    titulo: "Publicá tu tablero en Vercel",
    minutos: 5,
    queEs:
      "Acá pasa la magia: Vercel agarra tu copia, arma la página y te da una dirección pública. Esto se llama **deploy**. Desde ahora, cada cambio que hagas en GitHub se publica solo.",
    hacer: [
      {
        t: "ol",
        items: [
          "En Vercel tocá **Add New… → Project**.",
          "En la lista de repos buscá **panel-de-bots-kit** (tu fork) y tocá **Import**.",
          "**Importante:** buscá el campo **Root Directory**, tocá **Edit** y elegí la carpeta `template`. Si te salteás esto, el deploy falla.",
          "El framework tiene que decir **Next.js** (lo detecta solo). No toques nada más y **no cargues variables de entorno**: el ejemplo no las necesita.",
          "Tocá **Deploy** y esperá uno o dos minutos mirando la pantalla de confeti.",
          "Tocá **Continue to Dashboard** y después **Visit**.",
        ],
      },
    ],
    listo: "Se abre `https://TU-PROYECTO.vercel.app` y ves el tablero con avenidas de neón y una etiqueta amarilla que dice **EJEMPLO**.",
    trabado: [
      "No aparece tu repo en la lista: tocá **Adjust GitHub App Permissions** y dale a Vercel acceso a ese repo.",
      "El deploy falla con un error de «no package.json» o «no app directory», o la página da 404: casi seguro olvidaste el Root Directory. Andá a **Settings → General → Root Directory**, poné `template`, guardá y en **Deployments** tocá ⋯ → **Redeploy**.",
    ],
    ayudaIA: "Estoy en el paso de importar el repo en Vercel y el Root Directory tiene que ser la carpeta template.",
  },
  {
    id: "colores",
    fase: "Tu tablero de ejemplo",
    emoji: "🎨",
    titulo: "Aprendé a leer los colores",
    minutos: 3,
    queEs:
      "El tablero tiene una regla de oro: **verde solo si hay un dato real**. Nada es verde «por las dudas». Si algo no reporta, se ve gris; si falló, rojo. Así el tablero no te miente.",
    hacer: [
      {
        t: "ul",
        items: [
          "🟢 **Verde con corriente:** llegó un dato real a tiempo.",
          "🔴 **Rojo con una ✕:** el último reporte dijo que falló.",
          "⚪ **Gris punteado:** se esperaba un dato y no llegó.",
          "⚪ **Gris liso:** en reposo (no hay nada para mandar) o nadie reportó nunca.",
        ],
      },
      { t: "p", x: "Probalo: tocá una avenida o un bot en tu tablero. Se abre su **ficha** con el porqué del color, la evidencia y qué hacer." },
    ],
    listo: "Abriste al menos una ficha y entendés por qué algo está verde, rojo o gris.",
    trabado: ["No pasa nada al tocar: en el celu probá un toque más largo sobre el círculo del bot, no sobre el nombre."],
  },
  {
    id: "tuyo",
    fase: "Tu tablero de ejemplo",
    emoji: "✏️",
    titulo: "Hacelo tuyo: ponele nombre a tus bots",
    minutos: 15,
    queEs:
      "Los bots del ejemplo son inventados. Los nombres y los textos están en un archivo llamado `board.json`, que se puede editar desde la web de GitHub, sin instalar nada.",
    hacer: [
      {
        t: "ol",
        items: [
          "En tu fork de GitHub abrí la carpeta `template`, después `data`, y el archivo `board.json`.",
          "Tocá el **lápiz** (Edit this file) arriba a la derecha.",
          "Cambiá `title` (el título del tablero) y, en `nodes`, los textos de `lines` (los nombres que se ven en cada círculo). En `items` están las fichas: `title` y `why`.",
          "Tocá **Commit changes…** y, en el cuadrito, **Commit changes** otra vez.",
          "Esperá un minuto: Vercel detecta el cambio y vuelve a publicar solo. Recargá tu tablero.",
        ],
      },
      {
        t: "nota",
        tono: "aviso",
        x: "El JSON es quisquilloso: cada texto va entre comillas dobles y las comas importan. Si te equivocás, el editor de GitHub marca el error en rojo y Vercel no publica el cambio hasta que lo arregles.",
      },
      {
        t: "nota",
        tono: "tip",
        x: "Para **cambiar nombres** alcanza con este paso. Para **agregar bots nuevos** hay que dibujar su lugar en `config/vistas.ts`: eso dejáselo a tu IA (hay un mensaje listo abajo).",
      },
    ],
    listo: "Tu tablero ya muestra tu título y los nombres de tus bots.",
    trabado: [
      "El deploy falló después de editar: en Vercel entrá a **Deployments**, abrí el que dice Error y mirá el mensaje; casi siempre es una coma o una comilla.",
      "Querés volver atrás: en GitHub, **History** del archivo → los tres puntitos del cambio → **Revert**.",
    ],
    ayudaIA:
      "Quiero cambiar los nombres de los bots y agregar uno nuevo en data/board.json y en config/vistas.ts de la carpeta template. Explicame qué tocar, mostrándome el archivo completo ya cambiado para pegarlo.",
  },
  {
    id: "fuente",
    fase: "Datos de verdad",
    emoji: "🧭",
    titulo: "Elegí de dónde sale el estado de tus bots",
    minutos: 5,
    queEs:
      "Hasta ahora el tablero muestra datos de ejemplo. Para que muestre **tu realidad**, tus bots tienen que anotar en algún lado cómo les fue, y el tablero lo lee. Hay dos lugares posibles.",
    hacer: [
      {
        t: "ul",
        items: [
          "**Opción A, Edge Config:** una libretita de Vercel. Es lo más simple de armar y no necesitás servidor propio. Ojo con los límites del plan gratis: **1 sola libreta y unas 100 escrituras por mes incluidas**. Sirve para probar y para bots que reportan pocas veces por día.",
          "**Opción B, tu propio endpoint JSON:** una dirección web tuya (una función, un servidor, lo que tengas) que devuelve el estado. Sin límites de Vercel, pero hay que armarla vos (o tu IA).",
        ],
      },
      {
        t: "nota",
        tono: "aviso",
        x: "Cada vez que un bot reporta con Edge Config cuenta como una escritura. Si tus bots reportan cada hora, 100 escrituras se acaban en unos 4 días. Chequeá los límites vigentes en la documentación de Vercel («Edge Config limits»).",
      },
      { t: "p", x: "**Para arrancar:** elegí A, probá con un solo bot y dale una vuelta. Si después querés algo más pesado, pasás a B." },
    ],
    listo: "Elegiste A o B. Hacé solo el paso que corresponda (el otro lo podés tildar o dejar).",
    ayudaIA: "Quiero decidir entre Edge Config y un endpoint JSON propio. Tengo bots que reportan cada cierto tiempo (contale cada cuánto).",
  },
  {
    id: "edgeconfig",
    fase: "Datos de verdad",
    emoji: "📒",
    titulo: "Opción A: armá tu Edge Config",
    minutos: 15,
    opcional: true,
    queEs:
      "Vas a crear la libretita en Vercel, conectarla a tu proyecto y sacar una «llave de escritura» (token) para que tus bots puedan anotar.",
    hacer: [
      {
        t: "ol",
        items: [
          "En Vercel abrí tu proyecto y entrá a la pestaña **Storage**. Tocá **Create Database** y elegí **Edge Config** (en algunas versiones se llama **Global Config**).",
          "Ponele de nombre `panel-de-bots`, creala y tocá **Connect to Project** para unirla a tu proyecto. Vercel crea sola la variable de entorno `EDGE_CONFIG`.",
          "Abrí la libretita y buscá su **ID**: empieza con `ecfg_`. Copialo en un lugar tuyo (después lo usás como `TU_ID`).",
          "Creá el token de escritura: andá a **vercel.com/account/tokens**, tocá **Create Token**, ponele de nombre `bot-reporta`, elegí vencimiento y copialo **en ese momento**: después no se vuelve a mostrar.",
          "Guardá ese token en un gestor de contraseñas. **Nunca** en el repo, ni en un mensaje, ni se lo pegues a una IA.",
          "Para que el tablero use la variable nueva, hacé un redeploy: **Deployments → ⋯ → Redeploy**.",
        ],
      },
      {
        t: "nota",
        tono: "tip",
        x: "El tablero lee con una conexión de **solo lectura** (`EDGE_CONFIG`). El token que acabás de crear es de **escritura**: vive únicamente donde corre tu bot.",
      },
    ],
    listo: "Tenés una libretita conectada al proyecto, su ID `ecfg_…` anotado y un token guardado a salvo.",
    trabado: [
      "No ves «Storage» en el proyecto: probá desde el menú del equipo, arriba en el Dashboard de Vercel, en **Storage**.",
      "«Only 1 store allowed»: en Hobby solo se puede tener una libretita. Usá la que ya tenés o borrá la que no uses.",
      "Después del redeploy el tablero se ve todo gris con la etiqueta **SIN DATOS EN VIVO**: revisá que la libretita esté conectada a *este* proyecto y que el redeploy terminó.",
    ],
  },
  {
    id: "endpoint",
    fase: "Datos de verdad",
    emoji: "🔌",
    titulo: "Opción B: usá tu propio endpoint JSON",
    minutos: 20,
    opcional: true,
    queEs:
      "Un endpoint es una dirección web que devuelve el estado de tus bots. El tablero la consulta cada vez que se abre. Vos decidís dónde vive (una función, un servidor, lo que tengas).",
    hacer: [
      {
        t: "p",
        x: "Esa dirección tiene que devolver un JSON con esta forma (una entrada por avenida; el nombre de cada entrada es el `id` de la avenida en `board.json`):",
      },
      {
        t: "code",
        etiqueta: "JSON que devuelve tu endpoint",
        x: `{
  "tuberias": {
    "m-ventas": {
      "visto": "2026-01-01T13:00:00Z",
      "chequeo": "2026-01-01T13:05:00Z",
      "falla": false,
      "detalle": "Cargó 6 pedidos sin errores"
    }
  }
}`,
      },
      {
        t: "ul",
        items: [
          "`visto`: la última vez que pasaron datos **de verdad** (fecha en formato ISO, en UTC). De acá sale el verde.",
          "`chequeo`: la última vez que el bot miró, aunque no hubiera nada nuevo.",
          "`falla`: `true` si el último intento falló (rojo).",
          "`detalle`: una frase corta **sin datos personales**.",
        ],
      },
      {
        t: "ol",
        items: [
          "En Vercel: tu proyecto → **Settings → Environment Variables**.",
          "Agregá `ESTADO_URL` con la dirección de tu endpoint (ejemplo: `https://TU-ENDPOINT.example.com/estado`).",
          "Si tu endpoint pide clave, agregá `ESTADO_TOKEN`: el tablero la manda como `Authorization: Bearer …`.",
          "Tocá **Save** y hacé un **Redeploy** desde **Deployments**.",
        ],
      },
      { t: "nota", tono: "tip", x: "Armar el endpoint es un buen trabajo para tu IA: pasale el JSON de arriba y decile dónde querés que viva." },
    ],
    listo: "Tu `ESTADO_URL` abierta en el navegador muestra un JSON con esa forma y el tablero ya no dice EJEMPLO.",
    trabado: [
      "El tablero queda gris con **SIN DATOS EN VIVO**: tu endpoint no respondió a tiempo (el tablero espera 2,5 segundos), dio error o no tiene la forma esperada. Abrilo en el navegador y compará.",
      "Cuando hay una fuente configurada, el tablero **nunca** vuelve a los datos de ejemplo: si falla, muestra todo gris. Es a propósito, para no mentirte.",
    ],
    ayudaIA: "Quiero armar un endpoint JSON que devuelva el estado de mis bots con la forma que te pego (sin datos personales).",
  },
  {
    id: "bot",
    fase: "Datos de verdad",
    emoji: "🤖",
    titulo: "Conectá tu primer bot",
    minutos: 15,
    queEs:
      "Un bot «reporta» cuando termina su tarea: anota la hora del último dato real y si falló. El kit trae un script, `scripts/reportar.mjs`, que hace exactamente eso con la libretita de Vercel (Opción A). Si elegiste la B, tu endpoint ya hace este trabajo.",
    hacer: [
      {
        t: "ol",
        items: [
          "Abrí la terminal y bajá tu fork a la compu (solo la primera vez):",
        ],
      },
      {
        t: "code",
        etiqueta: "Terminal",
        x: `git clone https://github.com/TU-USUARIO/panel-de-bots-kit.git
cd panel-de-bots-kit/template`,
      },
      { t: "p", x: "Ahora hacé que el bot **de ejemplo** `m-ventas` reporte un éxito (reemplazá `TU_TOKEN` y `ecfg_TU_ID` por los tuyos):" },
      {
        t: "code",
        etiqueta: "Mac o Linux",
        x: `VERCEL_API_TOKEN=TU_TOKEN EDGE_CONFIG_ID=ecfg_TU_ID node scripts/reportar.mjs m-ventas ok "Cargó 6 pedidos"`,
      },
      {
        t: "code",
        etiqueta: "Windows (PowerShell)",
        x: `$env:VERCEL_API_TOKEN="TU_TOKEN"; $env:EDGE_CONFIG_ID="ecfg_TU_ID"; node scripts/reportar.mjs m-ventas ok "Cargó 6 pedidos"`,
      },
      {
        t: "ol",
        items: [
          "Si todo sale bien, la terminal responde algo como `OK: m-ventas → fluye (2026-…)`.",
          "Esperá unos 10 segundos (lo que tarda Vercel en propagar el cambio) y recargá tu tablero: la avenida de `m-ventas` tiene que ponerse **verde**.",
          "Ahora probá lo contrario, reportá una falla y mirá cómo se pone **roja**:",
        ],
      },
      {
        t: "code",
        etiqueta: "Mac o Linux",
        x: `VERCEL_API_TOKEN=TU_TOKEN EDGE_CONFIG_ID=ecfg_TU_ID node scripts/reportar.mjs m-ventas falla "No pude entrar al portal"`,
      },
      {
        t: "nota",
        tono: "aviso",
        x: "Al conectar datos reales **desaparece el ejemplo**: todo arranca gris, y eso es lo correcto. Cada avenida se pone verde recién cuando su bot reporta. Si tu equipo de Vercel no es el personal, agregá también `VERCEL_EQUIPO=TU_ID_DE_EQUIPO` (empieza con `team_`).",
      },
      {
        t: "p",
        x: "**Que lo haga solo:** si tu bot es un asistente con IA que corre rutinas programadas, pedile: *«al terminar tu tarea, corré este comando con el id de tu avenida y el resultado (ok o falla)»*. Lo ideal es una rutina por hora.",
      },
    ],
    listo: "Reportaste un `ok` y la avenida se puso verde; reportaste una `falla` y se puso roja.",
    trabado: [
      "`Edge Config respondió 401` o `403`: el token está mal copiado, venció o es de otra cuenta. Creá uno nuevo.",
      "`Edge Config respondió 404`: el ID `ecfg_…` está mal. Copialo de nuevo desde la libretita.",
      "Reporta OK pero no se pone verde: confirmá que el id del bot (`m-ventas`) existe en `data/board.json` como avenida, y que redeployaste después de conectar la libretita.",
      "Lo que escribís en la terminal queda en su historial, token incluido. Por eso conviene que el token tenga vencimiento y que lo cambies si compartís la compu.",
    ],
    ayudaIA: "Quiero que mi bot reporte su estado con scripts/reportar.mjs. Explicame cómo programarlo para que corra solo cada hora, sin pegar mi token en el chat.",
  },
  {
    id: "login",
    fase: "Cuidalo",
    emoji: "🔐",
    titulo: "Prendé el login con GitHub",
    minutos: 15,
    opcional: true,
    queEs:
      "Si dejás el tablero sin login, **cualquiera con el link** ve los nombres de tus bots y lo que escriban. Para algo personal conviene cerrarlo para que solo entres vos (o quien vos dejes) con tu cuenta de GitHub. Es opcional y viene apagado.",
    hacer: [
      {
        t: "ol",
        items: [
          "En GitHub: tu avatar → **Settings → Developer settings → OAuth Apps → New OAuth App**.",
          "Poné un nombre cualquiera. En **Homepage URL**: `https://TU-PROYECTO.vercel.app`. En **Authorization callback URL**: `https://TU-PROYECTO.vercel.app/api/auth/callback/github` (tiene que ser exacta).",
          "Tocá **Register application**. Copiá el **Client ID** y tocá **Generate a new client secret** (se muestra una sola vez).",
          "Generá una clave larga al azar para `AUTH_SECRET` (en Mac o Linux: `openssl rand -base64 32`; o pedile una larga a tu gestor de contraseñas).",
          "En Vercel → **Settings → Environment Variables** cargá estas cuatro: `LOGIN_GITHUB_USUARIOS` (tu usuario de GitHub; si son varios, separados por coma), `AUTH_GITHUB_ID`, `AUTH_GITHUB_SECRET` y `AUTH_SECRET`.",
          "Hacé un **Redeploy**.",
          "Probalo en una ventana de incógnito: tu tablero tiene que mandarte a una pantalla de «Entrá con tu cuenta de GitHub».",
        ],
      },
    ],
    listo: "En incógnito te pide entrar con GitHub, y con tu usuario permitido entrás sin problemas.",
    trabado: [
      "«redirect_uri_mismatch»: la callback URL de GitHub no coincide exacto con tu dirección de Vercel. Revisá que no falte ni sobre nada.",
      "Entrás con GitHub y te dice que tu usuario no está en la lista: revisá que `LOGIN_GITHUB_USUARIOS` tenga tu usuario tal cual (se ignoran mayúsculas) y que redeployaste.",
    ],
  },
  {
    id: "clave-widget",
    fase: "Cuidalo",
    emoji: "🗝️",
    titulo: "Ponele clave al widget",
    minutos: 5,
    opcional: true,
    queEs:
      "Los widgets del celu leen un resumen chiquito del tablero desde `/api/widget`. Esa dirección se protege con una clave propia, `WIDGET_KEY`, que sirve **solo para eso** (si se filtra, la cambiás y listo). Sin clave, el widget responde «apagado».",
    hacer: [
      {
        t: "ol",
        items: [
          "Generá una clave larga al azar (más de 30 caracteres). En Mac o Linux: `openssl rand -hex 24`. En cualquier sistema: el generador de tu gestor de contraseñas.",
          "En Vercel → **Settings → Environment Variables** agregá `WIDGET_KEY` con esa clave.",
          "Hacé un **Redeploy**.",
          "Guardá la clave en tu gestor de contraseñas: la vas a necesitar en el celu.",
        ],
      },
      {
        t: "p",
        x: "Para chequear que anda, abrí `https://TU-PROYECTO.vercel.app/api/widget?key=TU_CLAVE` en el navegador: tiene que mostrar un JSON cortito. Sin `?key=…` tiene que decir «No autorizado».",
      },
    ],
    listo: "Con la clave ves el JSON; sin la clave dice «No autorizado».",
    trabado: ["Dice «Widget no habilitado»: la variable `WIDGET_KEY` no está cargada o falta el redeploy."],
  },
  {
    id: "iphone",
    fase: "En el bolsillo",
    emoji: "📱",
    titulo: "Widget en el iPhone con Scriptable",
    minutos: 15,
    opcional: true,
    queEs:
      "**Scriptable** es una app gratis que corre programitas en tu iPhone, y uno de esos programitas puede ser un widget. El kit trae el script listo. La clave del widget no se escribe en el script: se guarda en el **Llavero** del iPhone.",
    hacer: [
      {
        t: "ol",
        items: [
          "Instalá **Scriptable** desde la App Store.",
          "En GitHub, en tu fork, abrí `widget/panel-bots-scriptable.js` y tocá **Raw** (o el ícono de copiar el archivo). Copiá **todo** el contenido.",
          "En Scriptable tocá **+** y pegá el código. Ponele de nombre «Panel de bots».",
          "Buscá la línea `const URL_TABLERO = …` y reemplazá `TU-PROYECTO` por la dirección de tu tablero.",
          "Para guardar la clave en el Llavero: creá **otro** script nuevo, escribí `Keychain.set(\"panel-bots-widget-key\", \"TU_CLAVE\")` (con tu clave real), tocá ▶ para correrlo **una vez** y después **borrá ese script**. La clave queda en el iPhone, no en ningún archivo.",
          "En la pantalla de inicio mantené apretado un espacio vacío, tocá **+**, buscá **Scriptable** y elegí el tamaño chico o mediano.",
          "Tocá el widget que apareció, y en **Script** elegí «Panel de bots».",
        ],
      },
      { t: "p", x: "El widget cuenta cuántas avenidas fluyen, cuántas fallan y cuántas están grises, y lo que falla aparece primero. Al tocarlo se abre el tablero. iOS decide cada cuánto lo actualiza (en general, cada 15 minutos o más)." },
    ],
    listo: "El widget muestra números y colores (no un mensaje de error) en tu pantalla de inicio.",
    trabado: [
      "Dice «Clave incorrecta»: el valor del Llavero no coincide con `WIDGET_KEY` de Vercel. Volvé a guardarla con `Keychain.set`.",
      "Dice «Widget sin habilitar»: falta cargar `WIDGET_KEY` en Vercel o hacer el redeploy.",
      "Dice «Sin conexión»: revisá `URL_TABLERO` (con `https://` y sin barra al final).",
    ],
  },
  {
    id: "android",
    fase: "En el bolsillo",
    emoji: "🤖",
    titulo: "Android: tres caminos, elegí uno",
    minutos: 10,
    opcional: true,
    queEs:
      "En Android no hay un único widget oficial, pero hay tres maneras, de la más fácil a la más trabajosa.",
    hacer: [
      {
        t: "ul",
        items: [
          "**A. Instalar el tablero como app (PWA).** En Chrome abrí tu tablero, tocá el menú ⋮ → **Agregar a la pantalla principal** (o **Instalar app**). Queda un ícono que abre el tablero a pantalla completa. No muestra números en el ícono, pero es lo más fácil.",
          "**B. KWGT** (app de widgets a medida). Lee el resumen con una fórmula `wg` apuntando a `https://TU-PROYECTO.vercel.app/api/widget?key=TU_CLAVE`. KWGT no puede mandar cabeceras, por eso la clave va en la dirección: usá una clave **exclusiva** para el widget y no compartas capturas de esa configuración.",
          "**C. Tasker o HTTP Shortcuts.** Hacen un pedido cada hora a `/api/widget` con la cabecera `x-widget-key` y te avisan con una notificación solo si hay errores. Es lo más trabajoso pero permite alertas.",
        ],
      },
      { t: "p", x: "Los pasos finos de KWGT y Tasker están en la carpeta `widget/` del kit. Pedile a tu IA que te acompañe con la que elijas." },
    ],
    listo: "Tenés el tablero (o un widget) a un toque en la pantalla de inicio de tu Android.",
    trabado: ["En KWGT los nombres de los menús cambian según la versión: guiate por los íconos, y si algo no aparece puede ser una función de la versión Pro."],
  },
  {
    id: "anda",
    fase: "¿Anda?",
    emoji: "✅",
    titulo: "Cómo saber que anda de verdad",
    minutos: 10,
    queEs:
      "Un tablero que no se puede probar no sirve. Con esta lista de chequeo comprobás que cuenta la verdad, y que no dejaste ningún secreto a la vista.",
    hacer: [
      {
        t: "ol",
        items: [
          "**Verde real:** un bot reporta `ok` y su avenida se pone verde. ✔",
          "**Rojo real:** reportás una `falla` y se pone roja con la ✕. ✔",
          "**Gris real:** dejás pasar más tiempo del que definiste en `cada` (en `board.json`) sin que reporte nada y la avenida pasa a gris punteado. ✔",
          "**Sin ejemplo:** ya no ves la etiqueta amarilla **EJEMPLO**. ✔",
          "**Widget:** el widget del celu muestra los mismos números que el tablero. ✔",
          "**Sin secretos en el repo:** en tu repo de GitHub buscá con la lupa palabras como `token`, `secret` y `ecfg_`. No tiene que aparecer ninguna clave real. Las claves viven solo en Vercel o en tu gestor de contraseñas. ✔",
          "**Login (si lo prendiste):** una ventana de incógnito te manda a la pantalla de entrada. ✔",
        ],
      },
      {
        t: "nota",
        tono: "aviso",
        x: "Si alguna vez subiste una clave al repo por error, **cambiala**: borrarla del archivo no alcanza, queda guardada en el historial de GitHub.",
      },
      { t: "p", x: "Y recordá: en `detalle` escribí frases genéricas («Cargó 6 pedidos»), **nunca** nombres de clientes, mails, teléfonos ni montos." },
    ],
    listo: "Pasaste las pruebas de verde, rojo y gris, y no hay secretos en el repo. ¡Tablero oficialmente vivo!",
    trabado: [
      "Una avenida que debería estar verde está gris: mirá su ficha, dice por qué. Seguramente el bot no corrió, o corrió hace más tiempo que su `cada`.",
      "Todo gris con **SIN DATOS EN VIVO**: la fuente de estado (Edge Config o `ESTADO_URL`) no respondió. Revisá las variables de entorno y el redeploy.",
    ],
  },
];

export const FASES = Array.from(new Set(PASOS.map((p) => p.fase)));
export const OBLIGATORIOS = PASOS.filter((p) => !p.opcional);
export const OPCIONALES = PASOS.filter((p) => p.opcional);

/** Mensaje listo para pegarle a tu IA, específico de cada paso. */
export function promptPaso(p: Paso, n: number): string {
  return [
    `Estoy armando mi propio «panel de bots» (un tablero hecho con Next.js que publico gratis en Vercel, plan Hobby) siguiendo la guía «${NOMBRE_GUIA}».`,
    `Soy principiante y voy por el paso ${n}: «${p.titulo}».`,
    p.ayudaIA ?? "",
    "Guiame de a un clic o un comando por vez, explicado en palabras simples, y esperá a que te cuente qué veo antes de seguir.",
    "Regla importante: no me pidas que te pegue claves, tokens ni contraseñas. Si necesitás un valor así, usá un nombre de relleno como TU_TOKEN.",
    "Lo que me pasa ahora es: [contá acá qué ves en pantalla, sin datos secretos].",
  ]
    .filter(Boolean)
    .join("\n");
}

/* ───────────────────────── Guía para quien ya tiene idea ───────────────────────── */

export const PROMPT_AVANZADO = `Te paso una guía en Markdown para armar un «panel de bots»: un tablero Next.js que publico en Vercel (plan Hobby, gratis) y que muestra en verde, rojo o gris si mis bots de IA están pasando datos de verdad.

Leela completa y ayudame a armarlo de punta a punta, un paso por vez:
1. Arrancá preguntándome qué bots tengo y cada cuánto corren.
2. Pedime confirmación antes de crear, borrar o publicar cualquier cosa.
3. Nunca me pidas que te pegue claves ni tokens: usá nombres de relleno (TU_TOKEN, TU-PROYECTO) y decime dónde cargarlos yo.
4. Después de cada paso decime cómo verificar que anduvo (verde si reporta ok, rojo si falla, gris si no llega nada).

La guía está acá: ${DEMO_URL}${MD_RUTA}
Si no podés abrir links, te la pego a continuación:

[pegá acá el contenido de ${MD_NOMBRE_ARCHIVO}]`;

export interface ItemRapido { id: string; titulo: string; detalle: string }

export const CHECKLIST_RAPIDO: ItemRapido[] = [
  { id: "r-fork", titulo: "Fork del kit y deploy en Vercel", detalle: "Importá tu fork con **Root Directory = `template`** (plan Hobby). Sin variables de entorno ves el tablero con datos de EJEMPLO." },
  { id: "r-board", titulo: "Definí tu red", detalle: "Editá `data/board.json` (nodos, avenidas, fichas) y `config/vistas.ts` (posiciones y recorridos, escritorio y celu)." },
  { id: "r-fuente", titulo: "Elegí la fuente de estado", detalle: "Edge Config (`EDGE_CONFIG`, límite Hobby: 1 store y ~100 escrituras/mes) o un endpoint propio (`ESTADO_URL` + `ESTADO_TOKEN` opcional)." },
  { id: "r-bots", titulo: "Hacé que cada bot reporte", detalle: "Leer `tuberias` → cambiar solo tu entrada → escribir el objeto completo (`upsert`). Ejemplo: `scripts/reportar.mjs <id> ok|falla \"detalle\"`." },
  { id: "r-cada", titulo: "Ajustá `modo` y `cada` de cada avenida", detalle: "Periódica (`cada` con margen: horario → 90, diario → 1500) o por evento. Verde solo con dato real." },
  { id: "r-widget", titulo: "Cargá `WIDGET_KEY`", detalle: "Clave larga y exclusiva para widgets. Sin clave, `/api/widget` responde 503." },
  { id: "r-login", titulo: "Login opcional con GitHub", detalle: "`LOGIN_GITHUB_USUARIOS`, `AUTH_GITHUB_ID`, `AUTH_GITHUB_SECRET`, `AUTH_SECRET`. Callback: `/api/auth/callback/github`." },
  { id: "r-ios", titulo: "iPhone: Scriptable", detalle: "Pegá `widget/panel-bots-scriptable.js`, cambiá `URL_TABLERO` y guardá la clave con `Keychain.set(\"panel-bots-widget-key\", …)`." },
  { id: "r-android", titulo: "Android: PWA, KWGT o Tasker", detalle: "PWA = acceso directo; KWGT = `$wg(…/api/widget?key=…)$`; Tasker = GET con cabecera `x-widget-key`." },
  { id: "r-verificar", titulo: "Verificá", detalle: "Verde con `ok`, rojo con `falla`, gris sin dato a tiempo, sin etiqueta EJEMPLO y sin secretos en el repo." },
];
