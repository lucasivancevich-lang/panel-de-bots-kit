import { redirect } from "next/navigation";
import { esUsuarioPermitido, signOut, usuarioActual } from "@/auth";
import AutoRefresco from "@/components/AutoRefresco";
import Tablero from "@/components/Tablero";
import { loginActivo, ordenesActivas } from "@/lib/config";
import { obtenerBoard } from "@/lib/estado-server";

export const dynamic = "force-dynamic";

export default async function Home() {
  const conLogin = loginActivo();
  if (conLogin && !esUsuarioPermitido(await usuarioActual())) redirect("/login");

  const { board, fuente } = await obtenerBoard();

  return (
    <>
      <AutoRefresco />
      <Tablero
        board={board}
        fuente={fuente}
        ordenes={ordenesActivas()}
        salir={
          conLogin ? (
            <form
              action={async () => {
                "use server";
                await signOut({ redirectTo: "/login" });
              }}
            >
              <button className="hbtn" type="submit" aria-label="Salir">Salir</button>
            </form>
          ) : undefined
        }
      />
    </>
  );
}
