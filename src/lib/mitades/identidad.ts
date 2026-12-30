import "server-only";
import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import type { Lado, Par } from "./tipos";
import { CODIGO } from "./tipos";

/**
 * Quién es quién en un enlace, sin cuenta: una cookie con un identificador al azar y, si la persona lo dijo a mano
 * («Soy Laura»), con qué lado mira cada par. El enlace casi siempre se abre en otro navegador que el de Instagram donde se
 * creó, así que el identificador solo no alcanza.
 */
const COOKIE = "arcana_mitades";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

interface Identidad {
  persona: string | null;
  vistas: Record<string, Lado>;
}

export async function leerIdentidad(): Promise<Identidad> {
  const crudo = (await cookies()).get(COOKIE)?.value;
  try {
    const d = JSON.parse(crudo ?? "{}") as { p?: unknown; v?: Record<string, unknown> };
    const vistas: Record<string, Lado> = {};
    for (const [c, l] of Object.entries(d.v ?? {})) if (CODIGO.test(c) && (l === "a" || l === "b")) vistas[c] = l;
    return { persona: typeof d.p === "string" && UUID.test(d.p) ? d.p : null, vistas };
  } catch {
    return { persona: null, vistas: {} };
  }
}

async function guardar(i: Identidad) {
  const vistas = Object.fromEntries(Object.entries(i.vistas).slice(-20));
  (await cookies()).set(COOKIE, JSON.stringify({ p: i.persona, v: vistas }), { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax", httpOnly: true, secure: process.env.NODE_ENV === "production" });
}

/** El identificador de este navegador; lo crea si no hay (solo en acciones). */
export async function personaActual(): Promise<string> {
  const i = await leerIdentidad();
  if (i.persona) return i.persona;
  const persona = randomUUID();
  await guardar({ ...i, persona });
  return persona;
}

/** Recuerda con qué lado mira este navegador un par (null: olvidarlo). */
export async function mirarComo(codigo: string, lado: Lado | null) {
  const i = await leerIdentidad();
  const vistas = { ...i.vistas };
  delete vistas[codigo];
  if (lado) vistas[codigo] = lado;
  await guardar({ ...i, vistas });
}

/** ¿Es suya esa mitad? Por el navegador donde la abrió o por su cuenta. Solo así se puede borrar o vincular. */
export function ladoPropio(par: Par, persona: string | null, usuario: string | null): Lado | null {
  if ((persona && par.personaA === persona) || (usuario && par.usuarioA === usuario)) return "a";
  if ((persona && par.personaB === persona) || (usuario && par.usuarioB === usuario)) return "b";
  return null;
}
