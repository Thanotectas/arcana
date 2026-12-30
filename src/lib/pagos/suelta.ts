import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { formatoCOP, formatoUSD, PAQUETES, PAQUETE_SUELTA } from "@/lib/creditos";
import { getHaComprado } from "@/lib/dal";
import { getIdioma } from "@/lib/i18n/servidor";
import { comprasVisibles } from "@/lib/plataforma";
import { descontarCOP, descontarUSD, tieneDescuentoDiciembre } from "@/lib/promo-diciembre";
import { proveedorInternacional } from "./internacional";
import { precioUSDPara } from "./paridad";
import { playConfigurado } from "./play";
import { convieneSuelta, esGolfo, mercadoSuelta, MERCADOS_SUELTA, type MercadoSuelta } from "./suelta-reglas";

/** Interruptor de la prueba: fila de la tabla ajustes con lo encendido («ar,es», y «golfo» si también va en el Golfo). Sin la fila, nadie ve la oferta. */
export const AJUSTE_SUELTA = "oferta_suelta";
/** La página desde la que se compró, para volver a ella tras pagar. */
export const COOKIE_RUTA_SUELTA = "arcana_suelta_ruta";

export async function estadoSuelta(): Promise<{ mercados: MercadoSuelta[]; golfo: boolean }> {
  const { data, error } = await getSupabaseAdmin().from("ajustes").select("valor").eq("clave", AJUSTE_SUELTA).maybeSingle();
  if (error) console.error("[lectura suelta]", error.message);
  const valores = (data?.valor ?? "").split(",");
  return { mercados: MERCADOS_SUELTA.filter((m) => valores.includes(m)), golfo: valores.includes("golfo") };
}

/**
 * ¿Se le ofrece la lectura suelta a quien está en la página, y a qué precio? Solo en la web, en la primera compra, con
 * la prueba encendida en su mercado (el idioma en que usa Arcana) y donde se puede pagar y se nota la diferencia con el paquete Inicial. El precio es el mismo que
 * cobran accionComprar y accionComprarInternacional.
 */
export const ofertaSuelta = cache(async (): Promise<{ precio: string } | null> => {
  const mercado = mercadoSuelta(await getIdioma());
  if (!mercado || !(await comprasVisibles())) return null;
  const encendido = await estadoSuelta();
  if (!encendido.mercados.includes(mercado)) return null;
  const [supabase, h, haComprado] = await Promise.all([createClient(), headers(), getHaComprado()]);
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user || haComprado) return null;
  const { data: perfil } = await supabase.from("perfiles").select("ilimitado").eq("id", user.id).maybeSingle();
  if (perfil?.ilimitado) return null;

  const pais = h.get("x-vercel-ip-country") ?? "CO";
  if (esGolfo(pais) && !encendido.golfo) return null;
  const descuento = tieneDescuentoDiciembre(user.created_at);
  const inicial = PAQUETES[0];
  const pagaConPaypal = pais !== "CO" && proveedorInternacional(user.email) !== null;
  const monto = (p: { precioCOP: number; precioUSDCentavos: number }) => {
    if (!pagaConPaypal) return descuento ? descontarCOP(p.precioCOP) : p.precioCOP;
    const usd = precioUSDPara(p.precioUSDCentavos, pais);
    return descuento ? descontarUSD(usd) : usd;
  };
  const suelta = monto(PAQUETE_SUELTA);
  if (!convieneSuelta({ pais, pagaConPaypal, suelta, inicial: monto(inicial) })) return null;
  return { precio: pagaConPaypal ? `${formatoUSD(suelta)} USD` : formatoCOP(suelta) };
});

/**
 * ¿Se le ofrece la lectura suelta dentro de la app de Google Play? Las mismas reglas de persona y mercado que en la web
 * (primera compra, mercado encendido, Golfo aparte). Aquí no cuentan ni PayPal ni el precio: cobra Google, y ComprasPlay
 * compara los dos precios que Google tiene para el país antes de mostrarla.
 */
export const sueltaEnApp = cache(async (): Promise<boolean> => {
  const mercado = mercadoSuelta(await getIdioma());
  if (!mercado || (await comprasVisibles()) || !playConfigurado()) return false;
  const encendido = await estadoSuelta();
  if (!encendido.mercados.includes(mercado)) return false;
  const [supabase, h, haComprado] = await Promise.all([createClient(), headers(), getHaComprado()]);
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user || haComprado) return false;
  if (esGolfo(h.get("x-vercel-ip-country") ?? "") && !encendido.golfo) return false;
  const { data: perfil } = await supabase.from("perfiles").select("ilimitado").eq("id", user.id).maybeSingle();
  return !perfil?.ilimitado;
});
