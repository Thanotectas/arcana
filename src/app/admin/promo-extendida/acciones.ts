"use server";

import { redirect } from "next/navigation";
import { requerirAdmin } from "@/lib/admin";
import { correoConfigurado, enviarCorreo, urlBaja } from "@/lib/correo";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { enviadosHoy } from "@/lib/correos/regalo";
import { idiomaCorreo } from "@/lib/correos/regalo-creditos";
import { PROMO_EXTENDIDA, correoPromoExtendida, destinosPromoExtendida } from "@/lib/correos/promo-extendida";
import { esIdioma, IDIOMA_PREDETERMINADO } from "@/lib/i18n/idiomas";

/** Cupo diario de Resend gratuito (100) menos un margen para los correos de la cuenta (confirmaciones, avisos). */
const CUPO_DIARIO = 95;

/** Prueba a la cuenta de quien administra (no cuenta para el envío). */
export async function accionPruebaExtendida() {
  const usuario = await requerirAdmin();
  if (!correoConfigurado()) redirect("/admin/promo-extendida?error=sin_resend");
  const c = correoPromoExtendida({ nombre: null, idioma: "es", urlBaja: urlBaja(usuario.id) });
  const r = await enviarCorreo({ para: usuario.email ?? "", asunto: c.asunto, html: c.html, texto: c.texto, etiqueta: "promo_extendida" });
  redirect(r.ok ? "/admin/promo-extendida?prueba=1" : `/admin/promo-extendida?error=${encodeURIComponent(r.error.slice(0, 120))}`);
}

/** Envía a todos los que falten, hasta el cupo de hoy (Resend admite 2 peticiones por segundo). */
export async function accionEnviarExtendida() {
  await requerirAdmin();
  if (!correoConfigurado()) redirect("/admin/promo-extendida?error=sin_resend");
  if (Date.now() >= PROMO_EXTENDIDA.hasta) redirect("/admin/promo-extendida?error=vencida");
  const cupo = Math.max(0, CUPO_DIARIO - (await enviadosHoy()));
  const lote = (await destinosPromoExtendida()).slice(0, cupo);
  const admin = getSupabaseAdmin();
  let enviados = 0;
  let fallidos = 0;
  for (const d of lote) {
    const idioma = idiomaCorreo(esIdioma(d.idioma) ? d.idioma : IDIOMA_PREDETERMINADO, d.pais);
    const baja = urlBaja(d.id);
    const c = correoPromoExtendida({ nombre: d.nombre, idioma, urlBaja: baja });
    const r = await enviarCorreo({ para: d.correo, asunto: c.asunto, html: c.html, texto: c.texto, etiqueta: "promo_extendida", cabeceras: { "List-Unsubscribe": `<${baja}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" } });
    await admin.from("correos").insert({ usuario_id: d.id, tipo: "promo_extendida", asunto: c.asunto, estado: r.ok ? "enviado" : "error", id_proveedor: r.ok ? r.id : null, detalle: r.ok ? null : r.error });
    if (r.ok) enviados++;
    else {
      fallidos++;
      if (/^(401|403|422|429)/.test(r.error)) break;
    }
    await new Promise((res) => setTimeout(res, 600));
  }
  redirect(`/admin/promo-extendida?enviados=${enviados}&fallidos=${fallidos}${cupo < lote.length || cupo === 0 ? "&sin_cupo=1" : ""}`);
}
