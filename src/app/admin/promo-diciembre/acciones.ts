"use server";

import { redirect } from "next/navigation";
import { requerirAdmin } from "@/lib/admin";
import { correoConfigurado, enviarCorreo, urlBaja } from "@/lib/correo";
import { correoPromoDiciembre, enviarPromoDiciembre } from "@/lib/correos/promo-diciembre";

/** Prueba a la cuenta de quien administra (no cuenta para el envío). */
export async function accionPruebaDiciembre() {
  const usuario = await requerirAdmin();
  if (!correoConfigurado()) redirect("/admin/promo-diciembre?error=sin_resend");
  const c = correoPromoDiciembre({ nombre: null, idioma: "es", urlBaja: urlBaja(usuario.id) });
  const r = await enviarCorreo({ para: usuario.email ?? "", asunto: c.asunto, html: c.html, texto: c.texto, etiqueta: "promo_diciembre" });
  redirect(r.ok ? "/admin/promo-diciembre?prueba=1" : `/admin/promo-diciembre?error=${encodeURIComponent(r.error.slice(0, 120))}`);
}

/** Envía a todos los que falten, hasta el cupo de hoy. */
export async function accionEnviarDiciembre() {
  await requerirAdmin();
  if (!correoConfigurado()) redirect("/admin/promo-diciembre?error=sin_resend");
  const r = await enviarPromoDiciembre();
  if (r.vencida) redirect("/admin/promo-diciembre?error=vencida");
  redirect(`/admin/promo-diciembre?enviados=${r.enviados}&fallidos=${r.fallidos}${r.sinCupo ? "&sin_cupo=1" : ""}`);
}
