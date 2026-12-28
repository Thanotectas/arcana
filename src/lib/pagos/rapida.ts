import "server-only";
import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { formatoCOP, formatoUSD, paquetePorId } from "@/lib/creditos";
import { ofrecerPlay } from "@/lib/marca/play";
import { descontarCOP, descontarUSD, tieneDescuentoDiciembre } from "@/lib/promo-diciembre";
import { proveedorInternacional } from "./internacional";
import { precioUSDPara } from "./paridad";
import { playConfigurado } from "./play";
import { ofertaSuelta } from "./suelta";

/**
 * Lo que la invitación «se terminaron tus créditos» muestra antes de salir a pagar: el precio exacto que va a cobrar
 * accionCompraRapida (mismo país, mismo descuento) y si conviene ofrecer Google Play como otra forma de pago.
 */
export async function ofertaRapida(): Promise<{ precio: string; paypal: boolean; play: boolean; suelta: string | null } | null> {
  const [supabase, h] = await Promise.all([createClient(), headers()]);
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const paquete = paquetePorId("inicial");
  if (!user || !paquete) return null;
  const pais = h.get("x-vercel-ip-country") ?? "CO";
  const descuento = tieneDescuentoDiciembre(user.created_at);
  const suelta = (await ofertaSuelta())?.precio ?? null;
  if (pais === "CO" || !proveedorInternacional(user.email)) {
    return { precio: formatoCOP(descuento ? descontarCOP(paquete.precioCOP) : paquete.precioCOP), paypal: false, play: false, suelta };
  }
  const usd = precioUSDPara(paquete.precioUSDCentavos, pais);
  return {
    precio: `${formatoUSD(descuento ? descontarUSD(usd) : usd)} USD`,
    paypal: proveedorInternacional(user.email) === "paypal",
    play: playConfigurado() && ofrecerPlay(pais, h.get("user-agent")),
    suelta,
  };
}
