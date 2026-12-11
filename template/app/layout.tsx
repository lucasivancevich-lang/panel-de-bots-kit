import type { Metadata, Viewport } from "next";
import { Barlow_Condensed, Inter } from "next/font/google";
import "./globals.css";

// Fuentes libres (OFL) de Google Fonts. next/font las descarga al compilar y las sirve desde tu propio dominio.
const condensada = Barlow_Condensed({ subsets: ["latin"], weight: ["600", "700", "800"], variable: "--fuente-condensada", display: "swap" });
const texto = Inter({ subsets: ["latin"], variable: "--fuente-texto", display: "swap" });

export const metadata: Metadata = {
  title: "Panel de bots",
  description: "Tablero que muestra qué bots están pasando datos de verdad.",
  robots: { index: false, follow: false },
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [{ url: "/icon-192.png", sizes: "192x192", type: "image/png" }],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  appleWebApp: { capable: true, title: "Panel de bots", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#04080d" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${condensada.variable} ${texto.variable}`}>
      <body>{children}</body>
    </html>
  );
}
