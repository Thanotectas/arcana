import "server-only";
import { cache } from "react";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { MERCADOS_MITADES, type MercadoMitades } from "./tipos";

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

export const mitadesEncendidas = async (idioma: string) => (await mercadosEncendidos()).find((m) => m === idioma) ?? null;
