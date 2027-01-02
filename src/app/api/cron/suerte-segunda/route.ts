import { correoConfigurado, enviarCorreo, urlBaja } from "@/lib/correo";
import { correoSegunda } from "@/lib/correos/suerte-segunda";
import { cronAutorizado } from "@/lib/cron";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { TIPO_CORREO_SEGUNDA } from "@/lib/suerte/segunda";
import { pendientesSegunda } from "@/lib/suerte/segunda-pendientes";
import { segundaCorreoEncendido } from "@/lib/suerte/segunda-servidor";

export const maxDuration = 120;
/** El plan de Resend admite 100 correos al día y los comparte con los demás envíos: lo que falte sale en la corrida siguiente. */
const MAXIMO = 40;

/**
 * El correo «ya se ve lo que acompaña a tu figura» (en /api/cron/manana y, si algo falló, en /api/cron/tarde). Uno por
 * persona. Con el interruptor de correo apagado en /admin/suerte no envía nada.
 */
export async function GET(request: Request) {
  const rechazo = cronAutorizado(request);
  if (rechazo) return rechazo;
  if (!(await segundaCorreoEncendido())) return Response.json({ omitido: "apagado" });
  if (!correoConfigurado()) return Response.json({ error: "sin_resend_api_key" }, { status: 503 });
  const admin = getSupabaseAdmin();
  let pendientes;
  try {
    pendientes = await pendientesSegunda(admin);
  } catch (e) {
    return Response.json({ error: "pendientes", detalle: e instanceof Error ? e.message : String(e) }, { status: 500 });
  }
  let enviados = 0;
  let fallidos = 0;
  for (const p of pendientes.slice(0, MAXIMO)) {
    const baja = urlBaja(p.usuario);
    const c = correoSegunda({ nombre: p.nombre, familia: p.familia, tema: p.tema, lectura: p.lectura, dia: p.dia, urlBaja: baja });
    // Se marca antes de enviar: si la corrida se corta, es preferible que falte un correo a que llegue dos veces.
    const { error } = await admin.from("suerte_segunda").upsert({ lectura_id: p.lectura, usuario_id: p.usuario, avisada_en: new Date().toISOString() }, { onConflict: "lectura_id" });
    if (error) {
      fallidos++;
      console.error("[cron segunda] no se pudo marcar", p.lectura, error.message);
      continue;
    }
    const r = await enviarCorreo({ para: p.correo, asunto: c.asunto, html: c.html, texto: c.texto, etiqueta: TIPO_CORREO_SEGUNDA, cabeceras: { "List-Unsubscribe": `<${baja}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" } });
    await admin.from("correos").insert({ usuario_id: p.usuario, tipo: TIPO_CORREO_SEGUNDA, asunto: c.asunto, estado: r.ok ? "enviado" : "error", id_proveedor: r.ok ? r.id : null, detalle: r.ok ? null : r.error });
    if (r.ok) enviados++;
    else {
      fallidos++;
      console.error("[cron segunda] envío fallido", p.lectura, r.error);
      // Se quita la marca para que la corrida siguiente lo intente otra vez.
      await admin.from("suerte_segunda").update({ avisada_en: null }).eq("lectura_id", p.lectura);
      if (/^(401|403|422|429)/.test(r.error)) break;
    }
    await new Promise((res) => setTimeout(res, 600));
  }
  return Response.json({ pendientes: pendientes.length, enviados, fallidos });
}
