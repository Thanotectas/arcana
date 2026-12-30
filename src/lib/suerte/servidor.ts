import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { formatoCOP, formatoUSD } from "@/lib/creditos";
import { getPerfil, getUsuarioOpcional, type Lectura } from "@/lib/dal";
import { proveedorInternacional } from "@/lib/pagos/internacional";
import { precioUSDPara } from "@/lib/pagos/paridad";
import { sinPaypal } from "@/lib/pagos/suelta-reglas";
import { comprasVisibles } from "@/lib/plataforma";
import type { Json } from "@/types/database";
import { AJUSTE_SUERTE, fechaEn, momentoSuerte, PAQUETE_SUERTE, SUERTE, suerteCompleta, type MomentoSuerte, type ResultadoSuerte } from "./oferta";

/** ¿Está encendida? (fila de ajustes; sin ella, apagada). */
export const suerteEncendida = cache(async (): Promise<boolean> => {
  const { data, error } = await getSupabaseAdmin().from("ajustes").select("valor").eq("clave", AJUSTE_SUERTE).maybeSingle();
  if (error) console.error("[suerte]", error.message);
  return data?.valor === "1";
});

/** Momento de la persona según la hora del lugar desde donde se conecta (cabecera de Vercel). */
export async function momentoActual(): Promise<MomentoSuerte> {
  return momentoSuerte((await headers()).get("x-vercel-ip-timezone"));
}

/** ¿Va arriba en la portada? Encendida y hasta SUERTE.portadaHasta en la hora de la persona. */
export async function suerteEnPortada(): Promise<boolean> {
  if (!(await suerteEncendida())) return false;
  const h = await headers();
  return (fechaEn(h.get("x-vercel-ip-timezone") ?? "America/Bogota", new Date()) ?? SUERTE.dia) <= SUERTE.portadaHasta;
}

export interface PrecioSuerte {
  moneda: "USD" | "COP";
  /** Lo que guarda la orden (centavos de dólar o de peso). */
  montoCentavos: number;
  texto: string;
  /** El precio normal, si hoy se paga menos: es el que de verdad se cobra desde el 2 de enero. */
  antes: string | null;
}

/**
 * El precio de hoy para quien está en la página. Es el mismo que cobra accionPagarSuerte. No lleva códigos ni el 20 % de
 * diciembre: ya es la oferta. null = en su país no hay con qué pagar (PayPal no opera) o está en la app de Google Play.
 */
export async function precioSuerte(momento: MomentoSuerte): Promise<PrecioSuerte | null> {
  if (!(await comprasVisibles())) return null;
  const [h, user] = await Promise.all([headers(), getUsuarioOpcional()]);
  const pais = h.get("x-vercel-ip-country") ?? "CO";
  // Antes del 1 se anuncia el precio de la oferta.
  const hoy = momento === "antes" || momento === "oferta" ? SUERTE.oferta : SUERTE.normal;
  if (pais === "CO" || !proveedorInternacional(user?.email)) {
    // Sin sesión todavía no se sabe el correo: fuera de Colombia se muestra el precio en dólares igual que en /creditos.
    if (pais === "CO" || user) {
      const texto = (pesos: number) => (pais === "CO" ? formatoCOP(pesos) : `${formatoCOP(pesos)} COP`);
      return { moneda: "COP", montoCentavos: hoy.cop * 100, texto: texto(hoy.cop), antes: hoy.cop < SUERTE.normal.cop ? texto(SUERTE.normal.cop) : null };
    }
  }
  if (sinPaypal(pais)) return null;
  const monto = precioUSDPara(hoy.usdCentavos, pais);
  const normal = precioUSDPara(SUERTE.normal.usdCentavos, pais);
  return { moneda: "USD", montoCentavos: monto, texto: `US${formatoUSD(monto)}`, antes: monto < normal ? `US${formatoUSD(normal)}` : null };
}

/**
 * Abre la lectura completa: guarda la muestra y la deja en «pendiente» para que se escriba el resto. Una sola vez, aunque
 * lleguen dos avisos a la vez (la condición `completa` vacía va en el mismo UPDATE).
 */
async function abrirCompleta(l: Pick<Lectura, "id" | "entrada" | "resultado" | "interpretacion">): Promise<Apertura | null> {
  const entrada = { ...l.entrada, completa: true };
  const resultado = { ...l.resultado, muestra: l.interpretacion ?? "" };
  const { data, error } = await getSupabaseAdmin()
    .from("lecturas")
    .update({ estado: "pendiente", generando_desde: null, entrada: entrada as Json, resultado: resultado as Json })
    .eq("id", l.id)
    .eq("estado", "lista")
    .is("entrada->>completa", null)
    .select("id");
  if (error) {
    console.error("[suerte] no se pudo abrir la lectura", l.id, error.message);
    return null;
  }
  // Sin filas: otra pestaña la abrió un instante antes y ya la está escribiendo.
  return { estado: data.length ? "pendiente" : "generando", entrada, resultado };
}

/**
 * Lo que cambia en la lectura al abrirse. Se devuelve en vez de volver a leerla: dentro de una misma página, Next repite la
 * respuesta de la primera lectura y la persona seguiría viendo el bloque de pago después de pagar.
 */
type Apertura = Pick<Lectura, "estado" | "entrada" | "resultado">;

/** Si alguna orden de esta lectura quedó aprobada, la abre y devuelve cómo queda; null si sigue cerrada (o ya estaba abierta). */
export async function abrirSiPagada(l: Pick<Lectura, "id" | "usuario_id" | "estado" | "entrada" | "resultado" | "interpretacion">): Promise<Apertura | null> {
  if (l.estado !== "lista" || suerteCompleta(l)) return null;
  const ordenes = (l.resultado as ResultadoSuerte | null)?.ordenes ?? [];
  if (!ordenes.length) return null;
  const { data } = await getSupabaseAdmin().from("ordenes").select("id").eq("usuario_id", l.usuario_id).eq("paquete", PAQUETE_SUERTE).eq("estado", "aprobada").in("referencia", ordenes).limit(1);
  return data?.length ? abrirCompleta(l) : null;
}

/** Cuentas ilimitadas (administración y pruebas): se abre sin pagar. */
export async function abrirSinPago(l: Pick<Lectura, "id" | "entrada" | "resultado" | "interpretacion">) {
  return (await getPerfil())?.ilimitado ? abrirCompleta(l) : null;
}

/** La lectura que se quería abrir con una orden (para volver a ella después de pagar). */
export async function lecturaDeOrden(referencia: string, usuario: string): Promise<string | null> {
  const { data } = await getSupabaseAdmin().from("lecturas").select("id").eq("usuario_id", usuario).eq("tipo", "huevo").contains("resultado", { ordenes: [referencia] }).limit(1).maybeSingle();
  return data?.id ?? null;
}

/** Las lecturas del huevo de Año Nuevo de la persona, de la más reciente a la más antigua. */
export async function misSuertes(usuario: string) {
  const { data } = await getSupabaseAdmin().from("lecturas").select("id, estado, entrada, interpretacion").eq("usuario_id", usuario).eq("tipo", "huevo").not("entrada->>suerte", "is", null).order("creado_en", { ascending: false }).limit(20);
  return data ?? [];
}
