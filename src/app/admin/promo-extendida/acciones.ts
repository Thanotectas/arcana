"use server";

import { redirect } from "next/navigation";
import { requerirAdmin } from "@/lib/admin";
import { correoConfigurado, enviarCorreo, urlBaja } from "@/lib/correo";
import { correoPromoExtendida, enviarPromoExtendida } from "@/lib/correos/promo-extendida";

/** Prueba a la cuenta de quien administra (no cuenta para el envío). */
export async function accionPruebaExtendida() {
  const usuario = await requerirAdmin();
  if (!correoConfigurado()) redirect("/admin/promo-extendida?error=sin_resend");
  const c = correoPromoExtendida({ nombre: null, idioma: "es", urlBaja: urlBaja(usuario.id) });
  const r = await enviarCorreo({ para: usuario.email ?? "", asunto: c.asunto, html: c.html, texto: c.texto, etiqueta: "promo_extendida" });
  redirect(r.ok ? "/admin/promo-extendida?prueba=1" : `/admin/promo-extendida?error=${encodeURIComponent(r.error.slice(0, 120))}`);
}

/** Envía a todos los que falten, hasta el cupo de hoy. */
export async function accionEnviarExtendida() {
  await requerirAdmin();
  if (!correoConfigurado()) redirect("/admin/promo-extendida?error=sin_resend");
  const r = await enviarPromoExtendida();
  if (r.vencida) redirect("/admin/promo-extendida?error=vencida");
  redirect(`/admin/promo-extendida?enviados=${r.enviados}&fallidos=${r.fallidos}${r.sinCupo ? "&sin_cupo=1" : ""}`);
}
