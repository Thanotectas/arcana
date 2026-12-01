import "server-only";
import { diccionario } from "@/lib/i18n/diccionarios";
import type { Idioma } from "@/lib/i18n/idiomas";
import { plantilla } from "@/lib/i18n/formato";
import { enviarCorreo, escaparHtml, sitio, urlBaja } from "@/lib/correo";
import { enviadosHoy } from "./regalo";
import { idiomaCorreo } from "./regalo-creditos";
import { esIdioma, IDIOMA_PREDETERMINADO } from "@/lib/i18n/idiomas";
import { esAdmin } from "@/lib/admin";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import type { CorreoArmado } from "./plantillas";

/**
 * Black Friday extendido (martes 1 de diciembre de 2026): un correo a todas las cuentas que aceptan correos con +2
 * créditos en cualquier paquete hasta la medianoche de Bogotá (códigos BLACK2 y, en árabe, WHITE2, en codigos_oferta
 * con ese vencimiento). Se envía desde /admin/promo-extendida.
 */
export const PROMO_EXTENDIDA = { creditos: 2, hasta: Date.parse("2026-12-02T00:00:00-05:00") } as const;
export const promoExtendidaVencida = (ahora = Date.now()) => ahora >= PROMO_EXTENDIDA.hasta;
export const codigoExtendida = (idioma: Idioma) => (idioma === "ar" ? "WHITE2" : "BLACK2");

const T: Record<Idioma, { asunto: string; titulo: string; p1: string; p2: string; codigo: string; boton: string; nota: string }> = {
  es: { asunto: "Black Friday extendido: +{n} créditos solo hasta esta medianoche 🔮", titulo: "Sibila alargó el Black Friday, solo por hoy", p1: "Muchas personas nos escribieron que no alcanzaron. Por eso, solo hasta esta medianoche, cualquier paquete de créditos trae {n} créditos más, al mismo precio.", p2: "Es el momento de la carta astral completa, la tirada de tres cartas sobre esa pregunta o el mensaje de voz de Sibila con tu lectura. El código se aplica solo al abrir el enlace.", codigo: "Tu código", boton: "Aprovechar ahora", nota: "Válido hasta hoy martes 1 de diciembre a medianoche (hora de Colombia)." },
  en: { asunto: "Black Friday extended: +{n} credits only until midnight tonight 🔮", titulo: "Sibila extended Black Friday, today only", p1: "Many of you told us you didn't make it in time. So, only until midnight tonight, every credit pack comes with {n} extra credits at the same price.", p2: "It's the moment for your full birth chart, a three-card spread on that question or Sibila's voice message with your reading. The code applies automatically when you open the link.", codigo: "Your code", boton: "Get it now", nota: "Valid until today, Tuesday December 1, at midnight (Colombia time)." },
  pt: { asunto: "Black Friday estendida: +{n} créditos só até a meia-noite 🔮", titulo: "A Sibila estendeu a Black Friday, só hoje", p1: "Muita gente nos disse que não deu tempo. Por isso, só até a meia-noite de hoje, qualquer pacote de créditos vem com {n} créditos a mais, pelo mesmo preço.", p2: "É a hora do seu mapa astral completo, da tiragem de três cartas sobre aquela pergunta ou da mensagem de voz da Sibila com a sua leitura. O código é aplicado sozinho ao abrir o link.", codigo: "Seu código", boton: "Aproveitar agora", nota: "Válido até hoje, terça 1º de dezembro, à meia-noite (horário da Colômbia)." },
  fr: { asunto: "Black Friday prolongé : +{n} crédits jusqu'à minuit seulement 🔮", titulo: "Sibila prolonge le Black Friday, aujourd'hui seulement", p1: "Beaucoup d'entre vous n'ont pas eu le temps. Alors, jusqu'à minuit ce soir, chaque pack de crédits inclut {n} crédits de plus, au même prix.", p2: "Le bon moment pour ton thème astral complet, un tirage de trois cartes sur cette question ou le message vocal de Sibila avec ta lecture. Le code s'applique tout seul en ouvrant le lien.", codigo: "Ton code", boton: "En profiter", nota: "Valable jusqu'à aujourd'hui, mardi 1er décembre, à minuit (heure de Colombie)." },
  tr: { asunto: "Efsane Cuma uzatıldı: sadece bu gece yarısına kadar +{n} kredi 🔮", titulo: "Sibila Efsane Cuma'yı uzattı, sadece bugün", p1: "Birçoğunuz yetişemediğini söyledi. Bu yüzden sadece bu gece yarısına kadar her kredi paketi aynı fiyata {n} kredi fazla geliyor.", p2: "Tam doğum haritan, o soru için üç kartlık açılım ya da yorumunla Sibila'nın sesli mesajı için tam zamanı. Bağlantıyı açınca kod kendiliğinden uygulanır.", codigo: "Kodun", boton: "Şimdi yararlan", nota: "Bugün, 1 Aralık salı gece yarısına kadar geçerli (Kolombiya saati)." },
  ar: { asunto: "تمديد الجمعة البيضاء: +{n} نقاط حتى منتصف الليل فقط 🔮", titulo: "سيبيلا مدّدت الجمعة البيضاء، اليوم فقط", p1: "كثيرون أخبرونا أنهم لم يلحقوا بالعرض. لذلك، وحتى منتصف الليل فقط، تأتي كل باقة نقاط مع {n} نقاط إضافية بالسعر نفسه.", p2: "إنه الوقت المناسب للقراءة الكاملة لاسمك، أو قراءة ثلاث بطاقات عن سؤالك، أو رسالة سيبيلا الصوتية مع قراءتك. يُطبَّق الرمز تلقائيًا عند فتح الرابط.", codigo: "رمزك", boton: "استفد الآن", nota: "صالح حتى منتصف ليل اليوم الثلاثاء 1 ديسمبر (بتوقيت كولومبيا)." },
  id: { asunto: "Black Friday diperpanjang: +{n} kredit hanya sampai tengah malam ini 🔮", titulo: "Sibila memperpanjang Black Friday, hanya hari ini", p1: "Banyak yang bilang belum sempat. Jadi, hanya sampai tengah malam ini, setiap paket kredit mendapat {n} kredit tambahan dengan harga sama.", p2: "Waktu yang tepat untuk peta kelahiran lengkap, bacaan tiga kartu untuk pertanyaanmu, atau pesan suara Sibila dengan bacaanmu. Kode langsung berlaku saat membuka tautan.", codigo: "Kodemu", boton: "Ambil sekarang", nota: "Berlaku sampai hari ini, Selasa 1 Desember, tengah malam (waktu Kolombia)." },
  hi: { asunto: "ब्लैक फ्राइडे बढ़ा: सिर्फ़ आज आधी रात तक +{n} क्रेडिट 🔮", titulo: "सिबिला ने ब्लैक फ्राइडे बढ़ा दिया, सिर्फ़ आज", p1: "कई लोगों ने बताया कि वे समय पर नहीं पहुँच पाए। इसलिए सिर्फ़ आज आधी रात तक हर क्रेडिट पैक के साथ उसी क़ीमत पर {n} क्रेडिट ज़्यादा।", p2: "पूरी जन्म कुंडली, अपने सवाल पर तीन कार्ड की रीडिंग या अपनी रीडिंग के साथ सिबिला का वॉइस मैसेज लेने का सही समय। लिंक खोलते ही कोड अपने-आप लग जाता है।", codigo: "आपका कोड", boton: "अभी लें", nota: "आज मंगलवार 1 दिसंबर आधी रात तक मान्य (कोलंबिया समय)।" },
};

/** Quienes lo reciben: aceptan correos, correo confirmado, no administran y aún no lo recibieron. Primero los más activos. */
export async function destinosPromoExtendida() {
  const admin = getSupabaseAdmin();
  const [{ data: perfiles }, { data: ya }, { data: lecturas }, { data: pendientes }] = await Promise.all([
    admin.from("perfiles").select("id, nombre, idioma, pais").eq("recibe_correos", true).limit(5000),
    admin.from("correos").select("usuario_id").eq("tipo", "promo_extendida"),
    admin.from("lecturas").select("usuario_id, creado_en").order("creado_en", { ascending: false }).limit(10000),
    // Quien dejó una compra sin terminar esta semana recibe el correo de recuperación (no dos ofertas seguidas).
    admin.from("ordenes").select("usuario_id").eq("estado", "pendiente").eq("es_prueba", false).gte("creado_en", new Date(Date.now() - 7 * 86_400_000).toISOString()),
  ]);
  const excluir = new Set([...(ya ?? []), ...(pendientes ?? [])].map((x) => x.usuario_id));
  const ultima = new Map<string, number>();
  for (const l of lecturas ?? []) if (!ultima.has(l.usuario_id)) ultima.set(l.usuario_id, Date.parse(l.creado_en));
  const correos = new Map<string, string>();
  for (let pagina = 1; pagina <= 20; pagina++) {
    const { data } = await admin.auth.admin.listUsers({ page: pagina, perPage: 1000 });
    for (const u of data?.users ?? []) if (u.email && u.email_confirmed_at && !esAdmin(u.email)) correos.set(u.id, u.email);
    if ((data?.users.length ?? 0) < 1000) break;
  }
  return (perfiles ?? [])
    .filter((p) => correos.has(p.id) && !excluir.has(p.id))
    .map((p) => ({ id: p.id, correo: correos.get(p.id)!, nombre: p.nombre, idioma: p.idioma, pais: p.pais }))
    .sort((a, b) => (ultima.get(b.id) ?? 0) - (ultima.get(a.id) ?? 0));
}

const ORO = "#d9b45a";
const ORO_SUAVE = "#f1d99a";
const NOCHE = "#0b0716";
const SUPERFICIE = "#150f26";
const TEXTO = "#ece6f7";
const TEXTO_SUAVE = "#a89fc0";

export function correoPromoExtendida(d: { nombre: string | null; idioma: Idioma; urlBaja: string }): CorreoArmado {
  const t = diccionario(d.idioma);
  const x = T[d.idioma] ?? T.es;
  const n = { n: PROMO_EXTENDIDA.creditos };
  const codigoP = codigoExtendida(d.idioma);
  const asunto = plantilla(x.asunto, n);
  const base = sitio();
  const saludo = plantilla(t.correos.saludo, { nombre: d.nombre?.trim().split(/\s+/)[0] || t.inicio.viajero });
  const url = `${base}/c/${codigoP}?utm_source=correo&utm_medium=email&utm_campaign=promo_extendida`;
  const dir = d.idioma === "ar" ? "rtl" : "ltr";
  const lado = dir === "rtl" ? "right" : "left";
  const parrafo = (p: string) => `<p style="margin:14px 0 0;font:16px/1.6 Inter,Arial,sans-serif;color:${TEXTO};">${escaparHtml(p)}</p>`;
  const p2 = plantilla(x.p2, n);

  const html = `<!doctype html>
<html lang="${d.idioma}" dir="${dir}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="color-scheme" content="dark"><title>${escaparHtml(asunto)}</title></head>
<body style="margin:0;padding:0;background:${NOCHE};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escaparHtml(p2.slice(0, 140))}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${NOCHE};" dir="${dir}">
<tr><td align="center" style="padding:28px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:${SUPERFICIE};border:1px solid rgba(217,180,90,0.35);border-radius:18px;">
<tr><td align="center" style="padding:30px 28px 6px;">
  <img src="${base}/marca/icono-192.png" width="56" height="56" alt="Arcana" style="display:block;border-radius:14px;">
  <p style="margin:12px 0 0;font:600 11px/1.4 Inter,Arial,sans-serif;letter-spacing:4px;color:${ORO};text-transform:uppercase;">Arcana</p>
</td></tr>
<tr><td style="padding:10px 28px 0;text-align:${lado};">
  <p style="margin:0;font:15px/1.5 Inter,Arial,sans-serif;color:${TEXTO_SUAVE};">${escaparHtml(saludo)}</p>
  <h1 style="margin:8px 0 0;font:600 30px/1.15 'Cormorant Garamond',Georgia,'Times New Roman',serif;color:${ORO_SUAVE};">${escaparHtml(x.titulo)}</h1>
  ${parrafo(plantilla(x.p1, n))}${parrafo(p2)}
</td></tr>
<tr><td align="center" style="padding:24px 28px 0;">
  <p style="margin:0;font:12px/1.4 Inter,Arial,sans-serif;letter-spacing:2px;text-transform:uppercase;color:${TEXTO_SUAVE};">${escaparHtml(x.codigo)}</p>
  <p style="margin:8px 0 0;display:inline-block;padding:10px 22px;border:1px dashed ${ORO};border-radius:12px;font:700 26px/1 Inter,Arial,sans-serif;letter-spacing:6px;color:${ORO_SUAVE};" dir="ltr">${codigoP}</p>
</td></tr>
<tr><td align="center" style="padding:24px 28px 8px;">
  <a href="${url}" style="display:inline-block;background:${ORO};color:${NOCHE};font:700 15px/1 Inter,Arial,sans-serif;text-decoration:none;padding:15px 30px;border-radius:999px;">${escaparHtml(x.boton)}</a>
</td></tr>
<tr><td align="center" style="padding:6px 28px 30px;">
  <p style="margin:0;font:12px/1.6 Inter,Arial,sans-serif;color:${TEXTO_SUAVE};">${escaparHtml(x.nota)}</p>
</td></tr>
</table>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;">
<tr><td align="center" style="padding:18px 20px 0;">
  <p style="margin:0;font:12px/1.7 Inter,Arial,sans-serif;color:#6f6689;">${escaparHtml(t.correos.porque)}
  <a href="${d.urlBaja}" style="color:#9a90b8;text-decoration:underline;">${escaparHtml(t.correos.baja)}</a><br>${escaparHtml(t.correos.direccion)}</p>
</td></tr>
</table>
</td></tr></table>
</body></html>`;
  const texto = [saludo, "", x.titulo, "", plantilla(x.p1, n), "", p2, "", `${x.codigo}: ${codigoP}`, `${x.boton}: ${url}`, "", x.nota, "", `${t.correos.porque} ${t.correos.baja}: ${d.urlBaja}`, t.correos.direccion].join("\n");
  return { asunto, html, texto };
}

/** Cupo diario de Resend gratuito (100) menos un margen para los correos de la cuenta (confirmaciones, avisos). */
export const CUPO_DIARIO_EXTENDIDA = 95;

/** Envía a todos los que falten, hasta el cupo de hoy (Resend admite 2 peticiones por segundo). Nada si ya venció. */
export async function enviarPromoExtendida() {
  if (promoExtendidaVencida()) return { enviados: 0, fallidos: 0, sinCupo: false, vencida: true };
  const cupo = Math.max(0, CUPO_DIARIO_EXTENDIDA - (await enviadosHoy()));
  const destinos = await destinosPromoExtendida();
  const lote = destinos.slice(0, cupo);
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
  return { enviados, fallidos, sinCupo: destinos.length > lote.length, vencida: false };
}
