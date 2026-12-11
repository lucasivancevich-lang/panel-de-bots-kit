# Panel de bots: kit

*Kit para armar un tablero en vivo de tus bots de IA, con widget para iPhone y Android.*

La idea: **verde solo si hay un dato real**. Cada bot reporta cuándo pasó un dato de verdad, y el tablero dibuja la
red de bots como avenidas de neón: verde si fluye, roja si falló, gris si no hay dato reciente.

**Ver demo:** https://panel-de-bots-kit.vercel.app

**Guía interactiva «De cero a verde neón»:** https://panel-de-bots-kit.vercel.app/guia (paso a paso con casillas, o la guía en Markdown para pasársela a tu IA).

![El tablero con datos de ejemplo](shots/demo-1440.png)

## Qué hay en el kit

| Carpeta | Qué contiene |
| --- | --- |
| [`template/`](template/) | Plantilla Next.js para publicar en Vercel (gratis). Funciona con datos de ejemplo sin configurar nada. Login opcional, apagado por defecto. |
| [`widget/`](widget/) | Widget para iPhone (Scriptable) y opciones para Android (app instalable, KWGT, Tasker). |
| [`guia/`](guia/) | Guía paso a paso en PDF y Markdown: [guía en PDF](guia/guia-panel-bots.pdf). |
| [`shots/`](shots/) | Capturas de la demo (escritorio, celu, ficha y widget). |

## Para empezar

1. Leé la [guía](guia/guia-panel-bots.pdf).
2. Subí [`template/`](template/) a un repo tuyo e importalo en Vercel (Root Directory: `template`).
3. Conectá tus bots para que reporten su estado cada hora.

## Licencia

MIT ([template/LICENSE](template/LICENSE)). Los nombres de bots, sistemas y datos de los ejemplos son inventados.
Las fuentes son libres (licencia OFL) y se cargan desde Google Fonts; el kit no incluye archivos de fuentes.
