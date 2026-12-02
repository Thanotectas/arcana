import "server-only";
import { enviarCorreo, escaparHtml, sitio, urlBaja } from "@/lib/correo";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

/**
 * Correo a los probadores de la app de Google Play (2 de diciembre de 2026, envío autorizado por el dueño): Google
 * negó el acceso a producción por poca participación en la prueba cerrada. Se les cargaron 20 créditos (movimiento
 * «reto-14-dias») y se les pide abrir Arcana a diario dos semanas, probar lo nuevo y dejar comentarios privados en
 * Google Play. Los créditos son por probar, no por opinar bien (Google prohíbe pagar por reseñas).
 */
export const ENLACE_PRUEBA = "https://play.google.com/apps/testing/com.miarcana.app";
export const RETO_HASTA = Date.parse("2026-12-04T05:00:00Z");

const ORO = "#d9b45a";
const ORO_SUAVE = "#f1d99a";
const NOCHE = "#0b0716";
const SUPERFICIE = "#150f26";
const TEXTO = "#ece6f7";
const TEXTO_SUAVE = "#a89fc0";

export function correoProbadoresReto(d: { nombre: string | null; urlBaja: string }) {
  const nombre = d.nombre?.trim().split(/\s+/)[0];
  const asunto = "Te cargué 20 créditos: ayúdame a que Arcana llegue a Google Play 🔮";
  const p = (t: string) => `<p style="margin:14px 0 0;font:16px/1.6 Inter,Arial,sans-serif;color:${TEXTO};">${t}</p>`;
  const li = (t: string) => `<li style="margin:10px 0 0;font:16px/1.55 Inter,Arial,sans-serif;color:${TEXTO};">${t}</li>`;
  const html = `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="color-scheme" content="dark"><title>${escaparHtml(asunto)}</title></head>
<body style="margin:0;padding:0;background:${NOCHE};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">Dos semanas abriendo Arcana un ratico al día y tus comentarios: eso es lo que necesita la app para salir.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${NOCHE};"><tr><td align="center" style="padding:28px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:${SUPERFICIE};border:1px solid rgba(217,180,90,0.35);border-radius:18px;">
<tr><td align="center" style="padding:30px 28px 6px;">
  <img src="${sitio()}/marca/icono-192.png" width="56" height="56" alt="Arcana" style="display:block;border-radius:14px;">
  <p style="margin:12px 0 0;font:600 11px/1.4 Inter,Arial,sans-serif;letter-spacing:4px;color:${ORO};text-transform:uppercase;">Arcana</p>
</td></tr>
<tr><td style="padding:10px 28px 0;">
  <p style="margin:0;font:15px/1.5 Inter,Arial,sans-serif;color:${TEXTO_SUAVE};">Hola${nombre ? `, ${escaparHtml(nombre)}` : ""}:</p>
  <h1 style="margin:8px 0 0;font:600 30px/1.15 'Cormorant Garamond',Georgia,serif;color:${ORO_SUAVE};">Gracias por probar Arcana ✨</h1>
  ${p("Google Play me pidió <b>dos semanas más de prueba</b> antes de publicar la app para todos. Lo que más mira es que quienes la prueban <b>la usen de verdad</b> y <b>cuenten qué mejorarían</b>. Por eso te escribo.")}
  ${p(`Ya te <b style="color:${ORO_SUAVE};">cargué 20 créditos</b> en tu cuenta para que pruebes todo lo que quieras.`)}
  <ol style="margin:14px 0 0;padding-left:22px;">
    ${li("<b>Abre Arcana un ratico cada día durante las próximas dos semanas.</b> Con sacar tu carta del día (gratis) es suficiente.")}
    ${li("<b>Actualiza la app</b> desde Play Store y prueba lo nuevo: en las lecturas con créditos, Sibila te deja un <b>mensaje de voz</b> con lo esencial.")}
    ${li("<b>Cuéntame qué mejorarías:</b> abre Arcana en Play Store y, en la sección <i>«Eres verificador»</i>, toca <b>Enviar comentarios privados</b>. Lo bueno y lo malo, todo me sirve. También puedes responder a este correo.")}
  </ol>
  ${p(`Si ya no tienes la app de prueba, entra aquí con tu Gmail, toca <i>«Convertirse en verificador»</i> e instálala desde Play Store:`)}
</td></tr>
<tr><td align="center" style="padding:24px 28px 8px;">
  <a href="${ENLACE_PRUEBA}" style="display:inline-block;background:${ORO};color:${NOCHE};font:700 15px/1 Inter,Arial,sans-serif;text-decoration:none;padding:15px 30px;border-radius:999px;">Abrir Arcana en Google Play</a>
</td></tr>
<tr><td style="padding:10px 28px 30px;">
  ${p("Con tu ayuda Arcana va a llegar a mucha más gente. ¡Gracias de corazón!")}
  <p style="margin:10px 0 0;font:italic 18px/1.4 'Cormorant Garamond',Georgia,serif;color:${ORO_SUAVE};">Sibila · Arcana</p>
</td></tr>
</table>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;"><tr><td align="center" style="padding:18px 20px 0;">
  <p style="margin:0;font:12px/1.7 Inter,Arial,sans-serif;color:#6f6689;">Recibes este correo porque eres probador de la app Arcana en Google Play. <a href="${d.urlBaja}" style="color:#9a90b8;text-decoration:underline;">Dejar de recibir correos</a><br>Arcana · miarcana.com · Bogotá, Colombia</p>
</td></tr></table>
</td></tr></table></body></html>`;
  const texto = [
    `Hola${nombre ? `, ${nombre}` : ""}:`, "", "Gracias por probar Arcana.",
    "Google Play me pidió dos semanas más de prueba antes de publicar la app para todos: mira que quienes la prueban la usen de verdad y cuenten qué mejorarían.",
    "Ya te cargué 20 créditos en tu cuenta.", "",
    "1. Abre Arcana un ratico cada día durante las próximas dos semanas (la carta del día es gratis).",
    "2. Actualiza la app desde Play Store y prueba el mensaje de voz de Sibila en las lecturas con créditos.",
    "3. Cuéntame qué mejorarías: en Play Store, sección «Eres verificador», Enviar comentarios privados (o responde este correo).", "",
    `Si ya no tienes la app de prueba: ${ENLACE_PRUEBA}`, "", "¡Gracias de corazón!", "Sibila · Arcana", "", `Dejar de recibir correos: ${d.urlBaja}`,
  ].join("\n");
  return { asunto, html, texto };
}

/** Envía el correo a los probadores con el regalo «reto-14-dias» (y a quien tenga cuenta ilimitada entre ellos), una sola vez. */
export async function enviarProbadoresReto() {
  if (Date.now() >= RETO_HASTA) return { enviados: 0, fallidos: 0, vencido: true };
  const admin = getSupabaseAdmin();
  const [{ data: movs }, { data: ya }] = await Promise.all([
    admin.from("movimientos_creditos").select("usuario_id").eq("motivo", "prueba_play"),
    admin.from("correos").select("usuario_id").eq("tipo", "probadores_reto"),
  ]);
  const enviados0 = new Set((ya ?? []).map((x) => x.usuario_id));
  const ids = [...new Set((movs ?? []).map((m) => m.usuario_id))].filter((id) => !enviados0.has(id));
  if (!ids.length) return { enviados: 0, fallidos: 0, vencido: false };
  const { data: perfiles } = await admin.from("perfiles").select("id, nombre, recibe_correos").in("id", ids);
  let enviados = 0;
  let fallidos = 0;
  for (const p of perfiles ?? []) {
    if (!p.recibe_correos) continue;
    const { data: cuenta } = await admin.auth.admin.getUserById(p.id);
    const correo = cuenta?.user?.email;
    if (!correo) continue;
    const baja = urlBaja(p.id);
    const c = correoProbadoresReto({ nombre: p.nombre, urlBaja: baja });
    const r = await enviarCorreo({ para: correo, asunto: c.asunto, html: c.html, texto: c.texto, etiqueta: "probadores_reto", cabeceras: { "Reply-To": "sibila@miarcana.com",  "List-Unsubscribe": `<${baja}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" } });
    await admin.from("correos").insert({ usuario_id: p.id, tipo: "probadores_reto", asunto: c.asunto, estado: r.ok ? "enviado" : "error", id_proveedor: r.ok ? r.id : null, detalle: r.ok ? null : r.error });
    if (r.ok) enviados++;
    else fallidos++;
    await new Promise((res) => setTimeout(res, 600));
  }
  return { enviados, fallidos, vencido: false };
}
