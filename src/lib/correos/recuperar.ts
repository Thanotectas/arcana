import "server-only";
import { diccionario } from "@/lib/i18n/diccionarios";
import type { Idioma } from "@/lib/i18n/idiomas";
import { plantilla } from "@/lib/i18n/formato";
import { escaparHtml, sitio } from "@/lib/correo";
import type { CorreoArmado } from "./plantillas";

/**
 * Correo a quien empezó a pagar y no terminó (orden pendiente): su tirada la espera, con un código de créditos extra
 * (TIRADA, +3; o VUELVE5, +5, si la compra traía un código de promoción que ya venció) y la ayuda para pagar con
 * tarjeta en PayPal sin crear cuenta (la causa más común de abandono). Lo envía /api/cron/recuperar.
 */
const T: Record<Idioma, { asunto: string; titulo: string; p1: string; p2: string; codigo: string; boton: string; nota: string }> = {
  es: { asunto: "Tu tirada te espera 🔮 (+{n} créditos de regalo)", titulo: "Te quedaste a un paso de tu lectura", p1: "Vimos que empezaste a comprar créditos y el pago no se completó. A veces pasa: PayPal pide una cuenta, la tarjeta no pasa o simplemente se cierra la ventana. Para que no te quedes con la pregunta, Sibila te regala {n} créditos más en tu compra.", p2: "Si no tienes cuenta de PayPal, en la página de pago busca «Pagar con tarjeta de débito o crédito». El código se aplica solo al abrir el enlace.", codigo: "Tu código", boton: "Terminar mi compra", nota: "Si ya no te interesa, no tienes que hacer nada: este es el único aviso." },
  en: { asunto: "Your reading is waiting 🔮 (+{n} bonus credits)", titulo: "You were one step away from your reading", p1: "We noticed you started buying credits and the payment didn't go through. It happens: PayPal asks for an account, the card is declined or the window just closes. So your question doesn't stay unanswered, Sibila adds {n} extra credits to your purchase.", p2: "If you don't have a PayPal account, on the payment page look for «Pay with Debit or Credit Card». The code applies automatically when you open the link.", codigo: "Your code", boton: "Finish my purchase", nota: "If you're no longer interested, you don't need to do anything: this is the only reminder." },
  pt: { asunto: "Sua tiragem está te esperando 🔮 (+{n} créditos de presente)", titulo: "Você ficou a um passo da sua leitura", p1: "Vimos que você começou a comprar créditos e o pagamento não foi concluído. Acontece: o PayPal pede uma conta, o cartão não passa ou a janela simplesmente fecha. Para que sua pergunta não fique sem resposta, a Sibila te dá {n} créditos a mais na sua compra.", p2: "Se você não tem conta no PayPal, na página de pagamento procure «Pagar com cartão de débito ou crédito». O código é aplicado sozinho ao abrir o link.", codigo: "Seu código", boton: "Terminar minha compra", nota: "Se não tiver mais interesse, não precisa fazer nada: este é o único aviso." },
  fr: { asunto: "Ton tirage t'attend 🔮 (+{n} crédits offerts)", titulo: "Tu étais à un pas de ta lecture", p1: "Tu as commencé à acheter des crédits et le paiement n'a pas abouti. Ça arrive : PayPal demande un compte, la carte est refusée ou la fenêtre se ferme. Pour que ta question ne reste pas sans réponse, Sibila t'offre {n} crédits de plus sur ton achat.", p2: "Si tu n'as pas de compte PayPal, sur la page de paiement cherche « Payer par carte de débit ou de crédit ». Le code s'applique tout seul en ouvrant le lien.", codigo: "Ton code", boton: "Terminer mon achat", nota: "Si ça ne t'intéresse plus, tu n'as rien à faire : c'est le seul rappel." },
  tr: { asunto: "Açılımın seni bekliyor 🔮 (+{n} hediye kredi)", titulo: "Okumana bir adım kalmıştı", p1: "Kredi almaya başladığını ve ödemenin tamamlanmadığını gördük. Olabiliyor: PayPal hesap istiyor, kart geçmiyor ya da pencere kapanıyor. Sorun cevapsız kalmasın diye Sibila alışverişine {n} kredi daha ekliyor.", p2: "PayPal hesabın yoksa ödeme sayfasında «Banka veya Kredi Kartıyla Öde» seçeneğine bak. Bağlantıyı açınca kod kendiliğinden uygulanır.", codigo: "Kodun", boton: "Alışverişimi tamamla", nota: "Artık ilgilenmiyorsan bir şey yapmana gerek yok: bu tek hatırlatma." },
  ar: { asunto: "قراءتك بانتظارك 🔮 (+{n} نقاط هدية)", titulo: "كنت على بُعد خطوة من قراءتك", p1: "لاحظنا أنك بدأت شراء النقاط ولم يكتمل الدفع. يحدث ذلك أحيانًا: يطلب PayPal حسابًا، أو لا تُقبل البطاقة، أو تُغلق النافذة ببساطة. وحتى لا يبقى سؤالك بلا جواب، تهديك سيبيلا {n} نقاط إضافية مع شرائك.", p2: "إن لم يكن لديك حساب PayPal، ابحث في صفحة الدفع عن «الدفع ببطاقة الخصم أو الائتمان». يُطبَّق الرمز تلقائيًا عند فتح الرابط.", codigo: "رمزك", boton: "إتمام الشراء", nota: "إن لم يعد الأمر يهمك، فلا داعي لأي شيء: هذا هو التذكير الوحيد." },
  id: { asunto: "Bacaanmu menunggumu 🔮 (+{n} kredit hadiah)", titulo: "Kamu tinggal selangkah lagi menuju bacaanmu", p1: "Kami lihat kamu mulai membeli kredit dan pembayarannya belum selesai. Itu bisa terjadi: PayPal meminta akun, kartu ditolak, atau jendelanya tertutup. Supaya pertanyaanmu tidak menggantung, Sibila memberi {n} kredit tambahan untuk pembelianmu.", p2: "Jika tidak punya akun PayPal, di halaman pembayaran cari «Bayar dengan Kartu Debit atau Kredit». Kode langsung berlaku saat membuka tautan.", codigo: "Kodemu", boton: "Selesaikan pembelian", nota: "Jika sudah tidak tertarik, kamu tidak perlu melakukan apa pun: ini satu-satunya pengingat." },
  hi: { asunto: "आपकी रीडिंग आपका इंतज़ार कर रही है 🔮 (+{n} उपहार क्रेडिट)", titulo: "आप अपनी रीडिंग से बस एक कदम दूर थे", p1: "हमने देखा कि आपने क्रेडिट ख़रीदना शुरू किया था पर भुगतान पूरा नहीं हुआ। ऐसा हो जाता है: PayPal खाता माँगता है, कार्ड नहीं चलता या विंडो बंद हो जाती है। ताकि आपका सवाल अधूरा न रहे, सिबिला आपकी ख़रीद पर {n} क्रेडिट और देती है।", p2: "PayPal खाता नहीं है? भुगतान पेज पर «डेबिट या क्रेडिट कार्ड से भुगतान करें» का विकल्प देखें। लिंक खोलते ही कोड अपने-आप लग जाता है।", codigo: "आपका कोड", boton: "मेरी ख़रीद पूरी करें", nota: "अगर अब रुचि नहीं है, तो कुछ करने की ज़रूरत नहीं: यह एकमात्र याद-दिहानी है।" },
};

const ORO = "#d9b45a";
const ORO_SUAVE = "#f1d99a";
const NOCHE = "#0b0716";
const SUPERFICIE = "#150f26";
const TEXTO = "#ece6f7";
const TEXTO_SUAVE = "#a89fc0";

export function correoRecuperar(d: { nombre: string | null; idioma: Idioma; urlBaja: string; codigo: string; creditos: number }): CorreoArmado {
  const t = diccionario(d.idioma);
  const x = T[d.idioma] ?? T.es;
  const n = { n: d.creditos };
  const codigoP = d.codigo;
  const asunto = plantilla(x.asunto, n);
  const base = sitio();
  const saludo = plantilla(t.correos.saludo, { nombre: d.nombre?.trim().split(/\s+/)[0] || t.inicio.viajero });
  const url = `${base}/c/${codigoP}?utm_source=correo&utm_medium=email&utm_campaign=recuperar_compra`;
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
