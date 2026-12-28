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
import { PROMO_DICIEMBRE } from "@/lib/promo-diciembre";
import type { CorreoArmado } from "./plantillas";

/**
 * Correo de la promoción de diciembre (−20 % en todos los paquetes hasta el 31 de diciembre) a las cuentas creadas
 * antes del 1 de diciembre que aceptan correos. Una vez por persona; se envía desde /admin/promo-diciembre.
 */
export const promoDiciembreVencida = (ahora = Date.now()) => ahora >= PROMO_DICIEMBRE.hasta;

const T: Record<Idioma, { asunto: string; titulo: string; p1: string; p2: string; boton: string; nota: string }> = {
  es: { asunto: "Un regalo por estar desde el principio: −{pct} % en diciembre 🔮", titulo: "Gracias por estar con Sibila desde antes de diciembre", p1: "Por ser de las primeras personas en Arcana, todo diciembre tienes {pct} % de descuento en todos los paquetes de créditos, la prueba y el Círculo Arcana.", p2: "No necesitas código: al entrar con tu cuenta, los precios ya aparecen rebajados. Es el momento de tu carta astral completa, tu revolución solar para el año nuevo o una consulta en vivo con Sibila.", boton: "Ver mis precios", nota: "Válido hasta el 31 de diciembre a medianoche (hora de Colombia), solo para cuentas creadas antes del 1 de diciembre." },
  en: { asunto: "A thank-you for being here early: {pct}% off in December 🔮", titulo: "Thank you for being with Sibila since before December", p1: "As one of the first people on Arcana, all of December you get {pct}% off every credit pack, the trial pack and the Arcana Circle.", p2: "No code needed: sign in and the prices are already discounted. The perfect time for your full birth chart, your solar return for the new year or a live session with Sibila.", boton: "See my prices", nota: "Valid until December 31 at midnight (Colombia time), only for accounts created before December 1." },
  pt: { asunto: "Um presente por estar desde o começo: −{pct}% em dezembro 🔮", titulo: "Obrigado por estar com a Sibila desde antes de dezembro", p1: "Por ser uma das primeiras pessoas na Arcana, durante todo dezembro você tem {pct}% de desconto em todos os pacotes de créditos, no pacote de teste e no Círculo Arcana.", p2: "Não precisa de código: ao entrar na sua conta, os preços já aparecem com desconto. É a hora do seu mapa astral completo, da sua revolução solar para o ano novo ou de uma consulta ao vivo com a Sibila.", boton: "Ver meus preços", nota: "Válido até 31 de dezembro à meia-noite (horário da Colômbia), só para contas criadas antes de 1º de dezembro." },
  fr: { asunto: "Un cadeau pour être là depuis le début : −{pct} % en décembre 🔮", titulo: "Merci d'être avec Sibila depuis avant décembre", p1: "Parce que tu fais partie des premières personnes sur Arcana, tout le mois de décembre tu as {pct} % de réduction sur tous les packs de crédits, le pack d'essai et le Cercle Arcana.", p2: "Pas besoin de code : connecte-toi et les prix sont déjà réduits. Le bon moment pour ton thème astral complet, ta révolution solaire pour la nouvelle année ou une consultation en direct avec Sibila.", boton: "Voir mes prix", nota: "Valable jusqu'au 31 décembre à minuit (heure de Colombie), uniquement pour les comptes créés avant le 1er décembre." },
  tr: { asunto: "En baştan beri burada olduğun için: Aralık'ta %{pct} indirim 🔮", titulo: "Aralık'tan önce Sibila'yla olduğun için teşekkürler", p1: "Arcana'nın ilk kullanıcılarından biri olduğun için Aralık boyunca tüm kredi paketlerinde, deneme paketinde ve Arcana Çemberi'nde %{pct} indirimin var.", p2: "Kod gerekmez: hesabınla girdiğinde fiyatlar zaten indirimli görünür. Tam doğum haritan, yeni yıl için güneş dönüşün ya da Sibila ile canlı bir seans için tam zamanı.", boton: "Fiyatlarımı gör", nota: "31 Aralık gece yarısına kadar geçerli (Kolombiya saati), yalnızca 1 Aralık'tan önce açılan hesaplar için." },
  ar: { asunto: "هدية لأوائل أركانا: خصم {pct}٪ طوال ديسمبر 🔮", titulo: "شكرًا على الوجود مع سيبيلا منذ ما قبل ديسمبر", p1: "تقديرًا لأوائل المنضمين إلى أركانا، يحصل هذا الحساب طوال ديسمبر على خصم {pct}٪ على كل باقات النقاط وباقة التجربة ودائرة Arcana.", p2: "لا حاجة إلى رمز: عند الدخول إلى الحساب تظهر الأسعار مخفَّضة بالفعل. إنه الوقت المناسب للخريطة الفلكية الكاملة، أو العودة الشمسية للعام الجديد، أو استشارة مباشرة مع سيبيلا.", boton: "عرض الأسعار", nota: "صالح حتى منتصف ليل 31 ديسمبر (بتوقيت كولومبيا)، للحسابات المُنشأة قبل 1 ديسمبر فقط." },
  id: { asunto: "Hadiah karena sudah bersama sejak awal: diskon {pct}% di bulan Desember 🔮", titulo: "Terima kasih sudah bersama Sibila sejak sebelum Desember", p1: "Sebagai salah satu orang pertama di Arcana, sepanjang Desember kamu mendapat diskon {pct}% untuk semua paket kredit, paket coba, dan Arcana Circle.", p2: "Tidak perlu kode: masuk dengan akunmu dan harga sudah dipotong. Waktu yang tepat untuk peta kelahiran lengkap, revolusi matahari untuk tahun baru, atau sesi langsung dengan Sibila.", boton: "Lihat hargaku", nota: "Berlaku sampai 31 Desember tengah malam (waktu Kolombia), hanya untuk akun yang dibuat sebelum 1 Desember." },
  hi: { asunto: "शुरुआत से साथ होने का तोहफ़ा: दिसंबर में {pct}% छूट 🔮", titulo: "दिसंबर से पहले से सिबिला के साथ होने के लिए धन्यवाद", p1: "Arcana के शुरुआती सदस्यों के लिए, पूरे दिसंबर इस खाते को सभी क्रेडिट पैक, ट्रायल पैक और Arcana Circle पर {pct}% छूट मिलती है।", p2: "कोई कोड नहीं चाहिए: खाते में लॉग इन करते ही क़ीमतें घटी हुई दिखेंगी। पूरी जन्म कुंडली, नए साल के लिए सोलर रिटर्न या सिबिला के साथ लाइव सत्र के लिए सही समय।", boton: "मेरी क़ीमतें देखें", nota: "31 दिसंबर आधी रात तक मान्य (कोलंबिया समय), सिर्फ़ 1 दिसंबर से पहले बने खातों के लिए।" },
};

/** Quienes lo reciben: cuenta creada antes del 1 de diciembre, aceptan correos, correo confirmado, no administran y aún no lo recibieron. Primero los más activos. */
export async function destinosPromoDiciembre() {
  const admin = getSupabaseAdmin();
  const [{ data: perfiles }, { data: ya }, { data: lecturas }] = await Promise.all([
    admin.from("perfiles").select("id, nombre, idioma, pais").eq("recibe_correos", true).limit(5000),
    admin.from("correos").select("usuario_id").eq("tipo", "promo_diciembre"),
    admin.from("lecturas").select("usuario_id, creado_en").order("creado_en", { ascending: false }).limit(10000),
  ]);
  const excluir = new Set((ya ?? []).map((x) => x.usuario_id));
  const ultima = new Map<string, number>();
  for (const l of lecturas ?? []) if (!ultima.has(l.usuario_id)) ultima.set(l.usuario_id, Date.parse(l.creado_en));
  const correos = new Map<string, string>();
  for (let pagina = 1; pagina <= 20; pagina++) {
    const { data } = await admin.auth.admin.listUsers({ page: pagina, perPage: 1000 });
    for (const u of data?.users ?? []) {
      if (u.email && u.email_confirmed_at && !esAdmin(u.email) && Date.parse(u.created_at) < PROMO_DICIEMBRE.cuentasAntesDe) correos.set(u.id, u.email);
    }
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

export function correoPromoDiciembre(d: { nombre: string | null; idioma: Idioma; urlBaja: string }): CorreoArmado {
  const t = diccionario(d.idioma);
  const x = T[d.idioma] ?? T.es;
  const n = { pct: PROMO_DICIEMBRE.pct };
  const asunto = plantilla(x.asunto, n);
  const base = sitio();
  const saludo = plantilla(t.correos.saludo, { nombre: d.nombre?.trim().split(/\s+/)[0] || t.inicio.viajero });
  const url = `${base}/creditos?utm_source=correo&utm_medium=email&utm_campaign=promo_diciembre`;
  const dir = d.idioma === "ar" ? "rtl" : "ltr";
  const lado = dir === "rtl" ? "right" : "left";
  const parrafo = (p: string) => `<p style="margin:14px 0 0;font:16px/1.6 Inter,Arial,sans-serif;color:${TEXTO};">${escaparHtml(p)}</p>`;
  const p1 = plantilla(x.p1, n);

  const html = `<!doctype html>
<html lang="${d.idioma}" dir="${dir}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="color-scheme" content="dark"><title>${escaparHtml(asunto)}</title></head>
<body style="margin:0;padding:0;background:${NOCHE};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escaparHtml(p1.slice(0, 140))}</div>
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
  ${parrafo(p1)}
</td></tr>
<tr><td align="center" style="padding:24px 28px 0;">
  <p style="margin:0;display:inline-block;padding:12px 26px;border:1px dashed ${ORO};border-radius:14px;font:700 40px/1 Inter,Arial,sans-serif;color:${ORO_SUAVE};" dir="ltr">−${PROMO_DICIEMBRE.pct}%</p>
</td></tr>
<tr><td style="padding:6px 28px 0;text-align:${lado};">${parrafo(x.p2)}</td></tr>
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
  const texto = [saludo, "", x.titulo, "", p1, "", x.p2, "", `${x.boton}: ${url}`, "", x.nota, "", `${t.correos.porque} ${t.correos.baja}: ${d.urlBaja}`, t.correos.direccion].join("\n");
  return { asunto, html, texto };
}

/** Cupo diario de Resend gratuito (100) menos un margen para los correos de la cuenta (confirmaciones, avisos). */
export const CUPO_DIARIO_DICIEMBRE = 95;

/** Envía a todos los que falten, hasta el cupo de hoy (Resend admite 2 peticiones por segundo). Nada si ya venció. */
export async function enviarPromoDiciembre() {
  if (promoDiciembreVencida()) return { enviados: 0, fallidos: 0, sinCupo: false, vencida: true };
  const cupo = Math.max(0, CUPO_DIARIO_DICIEMBRE - (await enviadosHoy()));
  const destinos = await destinosPromoDiciembre();
  const lote = destinos.slice(0, cupo);
  const admin = getSupabaseAdmin();
  let enviados = 0;
  let fallidos = 0;
  for (const d of lote) {
    const idioma = idiomaCorreo(esIdioma(d.idioma) ? d.idioma : IDIOMA_PREDETERMINADO, d.pais);
    const baja = urlBaja(d.id);
    const c = correoPromoDiciembre({ nombre: d.nombre, idioma, urlBaja: baja });
    const r = await enviarCorreo({ para: d.correo, asunto: c.asunto, html: c.html, texto: c.texto, etiqueta: "promo_diciembre", cabeceras: { "List-Unsubscribe": `<${baja}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" } });
    await admin.from("correos").insert({ usuario_id: d.id, tipo: "promo_diciembre", asunto: c.asunto, estado: r.ok ? "enviado" : "error", id_proveedor: r.ok ? r.id : null, detalle: r.ok ? null : r.error });
    if (r.ok) enviados++;
    else {
      fallidos++;
      if (/^(401|403|422|429)/.test(r.error)) break;
    }
    await new Promise((res) => setTimeout(res, 600));
  }
  return { enviados, fallidos, sinCupo: destinos.length > lote.length, vencida: false };
}
