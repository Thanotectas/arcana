import "server-only";
import { esAdmin } from "@/lib/admin";
import { getUsuarioOpcional } from "@/lib/dal";

/**
 * Quién puede ver el tablero. En producción, solo la administración con su cuenta de Arcana. En las vistas previas la
 * puerta es la de Vercel (Deployment Protection), que exige la cuenta del equipo antes de llegar a este código.
 */
export async function puedeVerTablero() {
  if (process.env.VERCEL_ENV === "preview") return true;
  const usuario = await getUsuarioOpcional().catch(() => null);
  return Boolean(usuario && esAdmin(usuario.email));
}
