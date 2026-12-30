import "server-only";
import { cache } from "react";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { esAdmin } from "@/lib/admin";
import { getUsuarioOpcional } from "@/lib/dal";
import { MERCADOS_MITADES, mercadoMitades, type MercadoMitades, type Par } from "./tipos";

/** Fila de `ajustes` con los mercados encendidos («es,ar»). Sin la fila, la página no existe para nadie. */
export const AJUSTE_MITADES = "mitades";

/**
 * Vista previa: todo encendido y los pares se guardan en la caché de datos del despliegue, nunca en la base real.
 * En producción esto es siempre falso.
 */
export const enPrueba = () => process.env.VERCEL_ENV === "preview" || (process.env.VERCEL_ENV === undefined && process.env.MITADES_PRUEBA === "1");

export const mercadosEncendidos = cache(async (): Promise<MercadoMitades[]> => {
  if (enPrueba()) return [...MERCADOS_MITADES];
  const { data, error } = await getSupabaseAdmin().from("ajustes").select("valor").eq("clave", AJUSTE_MITADES).maybeSingle();
  if (error) console.error("[mitades]", error.message);
  const valores = (data?.valor ?? "").split(",");
  return MERCADOS_MITADES.filter((m) => valores.includes(m));
});

/** Con el mercado apagado, la administración sí la ve: así se prueba en la página real antes de abrirla al público. */
const pruebaPropia = cache(async () => !enPrueba() && esAdmin((await getUsuarioOpcional())?.email));

/** El mercado de ese idioma, si esta persona puede abrir pares nuevos en él. */
export async function mitadesEncendidas(idioma: string): Promise<MercadoMitades | null> {
  const m = mercadoMitades(idioma);
  if (!m) return null;
  return (await mercadosEncendidos()).includes(m) || (await pruebaPropia()) ? m : null;
}

/** ¿Se puede ver este par? Con el mercado apagado, solo los que abrió una cuenta propia, para probar con otra persona. */
export async function parAbierto(par: Pick<Par, "idioma" | "usuarioA">): Promise<boolean> {
  if ((await mercadosEncendidos()).includes(par.idioma)) return true;
  if (!par.usuarioA) return false;
  const { data, error } = await getSupabaseAdmin().from("perfiles").select("ilimitado").eq("id", par.usuarioA).maybeSingle();
  if (error) console.error("[mitades]", error.message);
  return data?.ilimitado === true;
}
