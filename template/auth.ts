import NextAuth from "next-auth";
import GitHub from "next-auth/providers/github";
import { loginActivo, usuariosPermitidos } from "@/lib/config";

/** Login OPCIONAL con GitHub. Está apagado salvo que definas LOGIN_GITHUB_USUARIOS + AUTH_GITHUB_ID/SECRET + AUTH_SECRET. */
export function esUsuarioPermitido(login: unknown): boolean {
  if (!loginActivo()) return true;
  return typeof login === "string" && usuariosPermitidos().includes(login.toLowerCase());
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [GitHub],
  session: { strategy: "jwt" },
  pages: { signIn: "/login", error: "/login" },
  callbacks: {
    signIn({ profile }) {
      return esUsuarioPermitido(profile?.login);
    },
    jwt({ token, profile }) {
      if (profile?.login) token.login = profile.login;
      return token;
    },
    session({ session, token }) {
      (session.user as { login?: string }).login = token.login as string | undefined;
      return session;
    },
  },
});

/** Login del usuario actual, o null si el login está apagado o no hay sesión. */
export async function usuarioActual(): Promise<string | null> {
  if (!loginActivo()) return null;
  const session = await auth();
  return (session?.user as { login?: string } | undefined)?.login ?? null;
}
