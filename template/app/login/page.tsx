import { redirect } from "next/navigation";
import { signIn } from "@/auth";
import { loginActivo } from "@/lib/config";

export default async function Login({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if (!loginActivo()) redirect("/");
  const { error } = await searchParams;
  return (
    <main className="wrap">
      <h1>Panel de bots</h1>
      <p className="sub">Entrá con tu cuenta de GitHub para seguir.</p>
      {error && <p className="error">No pudimos dejarte entrar. Tu usuario no está en la lista de permitidos.</p>}
      <form
        action={async () => {
          "use server";
          await signIn("github", { redirectTo: "/" });
        }}
      >
        <button className="btn primary" type="submit">Entrar con GitHub</button>
      </form>
    </main>
  );
}
