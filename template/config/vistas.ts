/**
 * Geometría del tablero (estilo paneles de nave espacial).
 * Cada vista es un plano completo de la red: ancho (escritorio/horizontal) y alto (celu en vertical).
 * Las tuberías son polilíneas ortogonales (con esquinas redondeadas al dibujarlas); los nodos tienen tamaños
 * consistentes y los «núcleos» (hubs como el asistente central) son píldoras con puertos.
 * El estado (color, animación) NO está acá: sale de la evidencia (lib/estado.ts).
 */
export type Pt = [number, number];
export type Lado = "abajo" | "arriba" | "izq" | "der";

export interface NodoG {
  x: number; y: number; r?: number;
  rotuloVista?: Partial<Record<NombreVista, string[]>>;         // rótulo distinto según la vista (p. ej. nombre completo en el celu)
  pill?: { w: number; h: number; vertical?: boolean }; // núcleo: píldora centrada en x,y
  lado?: Lado;                                        // dónde va el rótulo (por defecto abajo)
  rotulo?: string[];                                  // rótulo propio (si no, el de board.json)
}
export interface TuberiaG {
  pts: Pt[];
  cartel?: 1 | -1;     // dibuja el cartel de estado al lado de la tubería (1 = arriba/derecha, -1 = abajo/izquierda)
  segmento?: number;   // índice del tramo donde va el cartel (por defecto el más largo)
}
export interface GrupoG { id: string; label: string; colorKey: string; x: number; y: number; w: number; h: number; tab?: "start" | "end"; rot?: Pt; rotAnchor?: "start" | "middle" | "end" }
export interface Vista {
  viewBox: string; w: number; h: number;
  grupos: GrupoG[];
  nodos: Record<string, NodoG>;
  tuberias: Record<string, TuberiaG>;
  /** Tuberías de board.json que esta vista no dibuja a propósito (no aportan: no tienen datos ni destino claro). */
  sinDibujar: string[];
}

/** Colores de identidad (marcos y anillos). El ESTADO se ve en las tuberías y en el anillo interior de cada nodo. */
export const COLORES_IDENTIDAD: Record<string, string> = {
  ope: "#ff9c40", ges: "#cc99ff", per: "#6fb7ff", gh: "#ffcc99", code: "#ffcc99", agente: "#e88a6a", core: "#ffd6a0",
  vos: "#ff7fb0", dim: "#9aa8c7",
};

const ancho: Vista = {
  viewBox: "0 0 1000 630", w: 1000, h: 630,
  grupos: [
    { id: "ope", label: "OPERACIONES", colorKey: "ope", x: 20, y: 56, w: 300, h: 448 },
    { id: "ges", label: "GESTIÓN", colorKey: "ges", x: 700, y: 116, w: 285, h: 388, tab: "end" },
    { id: "per", label: "PERSONAL", colorKey: "per", x: 20, y: 540, w: 500, h: 86 },
    { id: "sec", label: "BOTS SIN SALA", colorKey: "dim", x: 560, y: 540, w: 425, h: 86 },
  ],
  nodos: {
    central: { x: 500, y: 300, pill: { w: 150, h: 100 } },
    // Fila superior: control automático, repositorio, agente de código y vos
    control: { x: 400, y: 80, r: 16, lado: "arriba" },
    repo: { x: 500, y: 80, r: 16, lado: "arriba" },
    agente: { x: 610, y: 80, r: 16, lado: "arriba" },
    vos: { x: 720, y: 80, r: 16, lado: "arriba" },
    // Operaciones: fuente → bot → asistente
    webmail: { x: 75, y: 170, r: 10 }, fact: { x: 235, y: 170, r: 16 },
    portal: { x: 75, y: 300, r: 10 }, taller: { x: 235, y: 300, r: 16 },
    plan: { x: 75, y: 440, r: 10 }, stock: { x: 235, y: 440, r: 16 },
    // Gestión
    gestion: { x: 800, y: 300, pill: { w: 130, h: 80 } },
    wa: { x: 800, y: 165, r: 14 }, ventas: { x: 940, y: 170, r: 16 }, envios: { x: 940, y: 300, r: 16 },
    precios: { x: 790, y: 450, r: 16 }, reportes: { x: 880, y: 450, r: 16 },
    conect: { x: 500, y: 450, r: 16 },
    // Personal y sin sala
    personal: { x: 60, y: 585, r: 16 }, salud: { x: 170, y: 585, r: 11 }, agenda: { x: 270, y: 585, r: 11 }, gastos: { x: 370, y: 585, r: 11 }, viajes: { x: 470, y: 585, r: 11 },
    ideas: { x: 620, y: 585, r: 11 }, lecturas: { x: 730, y: 585, r: 11 }, musica: { x: 840, y: 585, r: 11 }, recetas: { x: 950, y: 585, r: 11 },
  },
  tuberias: {
    // El sentido de la corriente va del primer punto al último.
    "p:ctl": { pts: [[400, 96], [400, 200], [452, 200], [452, 264]], cartel: 1, segmento: 0 },
    "p:repo": { pts: [[500, 250], [500, 96]] },
    "p:cod": { pts: [[516, 80], [594, 80]] },
    "p:apr": { pts: [[626, 80], [704, 80]] },
    "p:vuelta": { pts: [[610, 96], [610, 200], [548, 200], [548, 264]], cartel: 1 },
    "p:email": { pts: [[85, 170], [219, 170]] },
    "m-fact": { pts: [[251, 170], [350, 170], [350, 272], [425, 272]] },
    "p:portal": { pts: [[85, 300], [219, 300]], cartel: 1 },
    "m-taller": { pts: [[251, 300], [425, 300]] },
    "p:plan": { pts: [[85, 440], [219, 440]] },
    "m-stock": { pts: [[251, 440], [350, 440], [350, 328], [425, 328]] },
    "m-gest": { pts: [[575, 300], [735, 300]] },
    "p:con": { pts: [[500, 350], [500, 434]], cartel: -1 },
    "p:wa": { pts: [[814, 165], [862, 165], [862, 146], [940, 146], [940, 154]] },
    "m-ventas": { pts: [[924, 170], [900, 170], [900, 280], [865, 280]] },
    "p:env": { pts: [[924, 300], [865, 300]] },
    "p:prec": { pts: [[790, 340], [790, 434]], cartel: -1 },
    "p:rep": { pts: [[845, 340], [845, 395], [880, 395], [880, 434]] },
    "m-perbus": { pts: [[76, 585], [459, 585]] },
  },
  sinDibujar: [],
};

const alto: Vista = {
  viewBox: "0 0 400 760", w: 400, h: 760,
  grupos: [
    { id: "ope", label: "OPERACIONES", colorKey: "ope", x: 6, y: 168, w: 168, h: 380, rot: [8, 214] },
    { id: "ges", label: "GESTIÓN", colorKey: "ges", x: 232, y: 168, w: 148, h: 340, rot: [314, 226], rotAnchor: "middle" },
    { id: "per", label: "PERSONAL", colorKey: "per", x: 6, y: 596, w: 388, h: 74 },
    { id: "sec", label: "BOTS SIN SALA", colorKey: "dim", x: 6, y: 684, w: 388, h: 74 },
  ],
  nodos: {
    central: { x: 200, y: 345, pill: { w: 56, h: 330, vertical: true } },
    control: { x: 40, y: 40, r: 14, lado: "arriba", rotulo: ["Control"] }, repo: { x: 120, y: 44, r: 14, lado: "arriba", rotulo: ["Repo"] },
    agente: { x: 260, y: 44, r: 14, lado: "arriba", rotulo: ["Agente"] }, vos: { x: 340, y: 44, r: 14, lado: "arriba" },
    webmail: { x: 28, y: 250, r: 8 }, fact: { x: 110, y: 250, r: 14, rotulo: ["Bot", "Facturas"] },
    portal: { x: 28, y: 350, r: 8, rotulo: ["Portal", "web"] }, taller: { x: 110, y: 350, r: 14, rotulo: ["Bot", "Taller"] },
    plan: { x: 28, y: 450, r: 8 }, stock: { x: 110, y: 450, r: 14, rotulo: ["Bot", "Stock"] },
    gestion: { x: 275, y: 345, pill: { w: 50, h: 190, vertical: true } },
    wa: { x: 352, y: 184, r: 11, lado: "izq" }, ventas: { x: 352, y: 262, r: 14, rotulo: ["Bot", "Ventas"] },
    envios: { x: 352, y: 332, r: 14, rotulo: ["Bot", "Envíos"] },
    precios: { x: 300, y: 556, r: 14, rotulo: ["Bot", "Precios"] }, reportes: { x: 362, y: 556, r: 14, rotulo: ["Bot", "Reportes"] },
    conect: { x: 200, y: 552, r: 14, lado: "abajo", rotulo: ["Calendario", "y archivos"] },
    personal: { x: 32, y: 632, r: 13 }, salud: { x: 118, y: 632, r: 9, rotulo: ["Salud"] }, agenda: { x: 204, y: 632, r: 9, rotulo: ["Agenda"] },
    gastos: { x: 290, y: 632, r: 9, rotulo: ["Gastos"] }, viajes: { x: 366, y: 632, r: 9, rotulo: ["Viajes"] },
    ideas: { x: 48, y: 720, r: 9, rotulo: ["Ideas"] }, lecturas: { x: 146, y: 720, r: 9, rotulo: ["Lecturas"] },
    musica: { x: 254, y: 720, r: 9, rotulo: ["Música"] }, recetas: { x: 352, y: 720, r: 9, rotulo: ["Recetas"] },
  },
  tuberias: {
    "p:ctl": { pts: [[40, 54], [40, 122], [180, 122], [180, 182]] },
    "p:repo": { pts: [[200, 182], [200, 104], [120, 104], [120, 58]] },
    "p:cod": { pts: [[134, 44], [246, 44]] },
    "p:apr": { pts: [[274, 44], [326, 44]] },
    "p:vuelta": { pts: [[260, 58], [260, 122], [220, 122], [220, 182]], cartel: 1, segmento: 0 },
    "p:email": { pts: [[36, 250], [96, 250]] }, "m-fact": { pts: [[124, 250], [172, 250]] },
    "p:portal": { pts: [[36, 350], [96, 350]] }, "m-taller": { pts: [[124, 350], [172, 350]] },
    "p:plan": { pts: [[36, 450], [96, 450]] }, "m-stock": { pts: [[124, 450], [172, 450]] },
    "m-gest": { pts: [[228, 345], [250, 345]] },
    "p:con": { pts: [[200, 510], [200, 538]] },
    "p:wa": { pts: [[352, 195], [352, 248]] },
    "m-ventas": { pts: [[338, 262], [300, 262]] }, "p:env": { pts: [[338, 332], [300, 332]] },
    "p:prec": { pts: [[276, 440], [276, 520], [300, 520], [300, 542]] },
    "p:rep": { pts: [[292, 440], [292, 490], [362, 490], [362, 542]] },
    "m-perbus": { pts: [[45, 632], [357, 632]] },
  },
  sinDibujar: [],
};

export const VISTAS = { ancho, alto } as const;
export type NombreVista = keyof typeof VISTAS;
