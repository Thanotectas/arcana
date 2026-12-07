import { after, NextResponse, type NextRequest } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { conPagina, extraerInteracciones, firmaValidaMeta, metaConfigurado, tokenVerificacionMeta, type AvisoMeta } from "@/lib/redes/meta";
import { atenderInteraccion, reenviarLetras, reintentarCaidas } from "@/lib/redes/sibila-redes";
import { revisarComentariosYoutube } from "@/lib/redes/youtube-comentarios";
import { atenderAvisoWhatsapp } from "@/lib/whatsapp/webhook";
import type { AvisoWhatsapp } from "@/lib/whatsapp/api";

// Sibila tarda unos segundos por respuesta; Meta solo espera el 200.
export const maxDuration = 60;

/**
 * Webhook de Instagram y Facebook (comentarios y mensajes directos). Registrar
 * en la app de Meta, Webhooks: URL https://miarcana.com/api/webhooks/meta,
 * token de verificación META_VERIFY_TOKEN (o WA_VERIFY_TOKEN); objeto
 * "instagram" con los campos comments y messages, objeto "page" con feed y
 * messages. La página se suscribe desde /admin/redes.
 */
export function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams;
  const esperado = tokenVerificacionMeta();
  if (q.get("hub.mode") === "subscribe" && esperado && q.get("hub.verify_token") === esperado) {
    return new Response(q.get("hub.challenge") ?? "", { status: 200 });
  }
  return new Response("No autorizado", { status: 403 });
}

export async function POST(request: Request) {
  const cuerpo = await request.text();
  if (!firmaValidaMeta(cuerpo, request.headers.get("x-hub-signature-256"))) {
    console.warn("[meta] firma inválida");
    return NextResponse.json({ ok: false, motivo: "firma" }, { status: 401 });
  }
  let aviso: AvisoMeta;
  try {
    aviso = JSON.parse(cuerpo) as AvisoMeta;
  } catch {
    return NextResponse.json({ ok: false, motivo: "json" });
  }
  // Si el webhook de WhatsApp quedó apuntando aquí (misma app de Meta), se atiende igual.
  if (aviso.object === "whatsapp_business_account") {
    console.warn("[meta] llegó un aviso de WhatsApp a /api/webhooks/meta: conviene apuntar el webhook de WhatsApp a /api/webhooks/whatsapp");
    const r = atenderAvisoWhatsapp(aviso as unknown as AvisoWhatsapp);
    return NextResponse.json(r.cuerpo, { status: r.status });
  }
  if (!metaConfigurado()) return NextResponse.json({ ok: false, motivo: "sin_configurar" }, { status: 503 });
  const interacciones = extraerInteracciones(aviso);
  console.info(`[meta] aviso ${aviso.object ?? "?"}: ${interacciones.length} interacción(es)`);
  if (!interacciones.length) return NextResponse.json({ ok: true, ignorado: "sin_interacciones" });

  // Respondemos a Meta de inmediato y atendemos después (reintentaría si tardamos).
  const trabajo = (async () => {
    const admin = getSupabaseAdmin();
    for (const i of interacciones) {
      try {
        // Facebook: se responde con el token de la página que recibió el comentario (la principal o la de un idioma).
        const r = await conPagina(i.pagina, () => atenderInteraccion(admin, i));
        console.info(`[meta ${i.red} ${i.tipo}] ${i.idMeta}: ${r}`);
      } catch (e) {
        console.error(`[meta ${i.red} ${i.tipo}]`, i.idMeta, e instanceof Error ? e.message : e);
      }
    }
    // Lo que falló con el token anulado (código 190) se vuelve a atender ahora, de a pocos por aviso.
    await reintentarCaidas(admin)
      .then((r) => (r.length ? console.info("[redes reintento 190]", r.join(" | ")) : undefined))
      .catch((e) => console.error("[redes reintento 190]", e instanceof Error ? e.message : e));
    await reenviarLetras(admin)
      .then((r) => (r.length ? console.info("[redes letra reenviada]", r.join(" | ")) : undefined))
      .catch((e) => console.error("[redes letra reenviada]", e instanceof Error ? e.message : e));
    // YouTube no tiene webhook de comentarios: los avisos de Meta, que llegan seguido, sirven de reloj (cada 20 min, pocos
    // por vez para no pasar el tiempo de la función; los demás quedan para la siguiente revisión).
    await revisarComentariosYoutube(admin, 20, 4)
      .then((r) => ("atendidos" in r ? console.info("[youtube comentarios]", JSON.stringify(r).slice(0, 500)) : undefined))
      .catch((e) => console.error("[youtube comentarios]", e instanceof Error ? e.message : e));
  })();
  after(() => trabajo);
  return NextResponse.json({ ok: true, recibidas: interacciones.length });
}
