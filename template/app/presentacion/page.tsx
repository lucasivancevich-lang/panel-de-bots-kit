import Presentacion from "@/components/presentacion/Presentacion";
import { PARAM_SALA, SALA_TOKEN } from "@/components/presentacion/musica";

// Dinámica para poder leer el parámetro de la URL en el servidor (así la sala de música no viaja en el HTML estático).
export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const conMusica = sp[PARAM_SALA] === SALA_TOKEN;
  return <Presentacion conMusica={conMusica} />;
}
