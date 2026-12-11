import type { Metadata, Viewport } from "next";
import { Orbitron, Rajdhani } from "next/font/google";
import "./presentacion.css";

// Fuentes libres (SIL Open Font License) de Google Fonts, cargadas con next/font.
const titulos = Orbitron({ subsets: ["latin"], weight: ["400", "500", "700", "900"], variable: "--p-fuente-titulos", display: "swap" });
const texto = Rajdhani({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--p-fuente-texto", display: "swap" });

export const metadata: Metadata = {
  title: "Panel de bots · la presentación",
  description: "Un tablero en vivo para saber si tus bots de IA funcionan de verdad.",
};

export const viewport: Viewport = { themeColor: "#000000" };

export default function PresentacionLayout({ children }: { children: React.ReactNode }) {
  return <div className={`${titulos.variable} ${texto.variable}`}>{children}</div>;
}
