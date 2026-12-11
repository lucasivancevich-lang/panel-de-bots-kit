import type { Metadata } from "next";
import Link from "next/link";
import { BAJADA_GUIA, NOMBRE_GUIA, REPO_URL } from "@/lib/guia";
import "./guia.css";

export const metadata: Metadata = {
  title: `${NOMBRE_GUIA} · Panel de bots`,
  description: BAJADA_GUIA,
};

export default function GuiaLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="g-root">
      <div className="g-grilla" aria-hidden />
      <header className="g-top">
        <Link href="/guia" className="g-marca">
          <span className="g-luz" aria-hidden />
          {NOMBRE_GUIA}
        </Link>
        <span className="g-relleno" />
        <Link href="/" className="g-link-top">← Volver al tablero</Link>
      </header>
      <main className="g-main">{children}</main>
      <footer className="g-pie">
        <p>Hecho con fines educativos. Los bots, sistemas y datos de los ejemplos son inventados.</p>
        <p>
          <a href={REPO_URL} target="_blank" rel="noopener">Código del kit en GitHub</a>
          {" · "}
          <Link href="/">Demo del tablero</Link>
        </p>
      </footer>
    </div>
  );
}
