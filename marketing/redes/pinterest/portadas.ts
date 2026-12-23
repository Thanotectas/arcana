/**
 * Portadas de Pinterest (1920 × 1080, 16:9): Sibila a la izquierda (public/marca/sibila/base.jpg) y el texto en la
 * zona oscura de la derecha. Uso: copiar a src/t-pin.ts, correr npx tsx --conditions=react-server src/t-pin.ts y borrarlo.
 */
import { join } from "node:path";
import sharp from "sharp";
import { prepararFuentesPango } from "@/lib/marca/texto-pango";

const DIR = "marketing/redes/pinterest";
const FUENTES = join(process.cwd(), "src/app/fuentes");
const TEXTOS = {
  es: ["Tarot, astrología y rituales", "con Sibila", "Carta del día gratis · lecturas en tu idioma"],
  en: ["Tarot, astrology and rituals", "with Sibila", "Free card of the day · readings in your language"],
  tr: ["Tarot, astroloji ve ritüeller", "Sibila ile", "Ücretsiz günün kartı · kendi dilinde yorumlar"],
  ar: ["التاروت والفلك والطقوس", "مع سيبيلا", "بطاقة اليوم مجانًا · قراءات بلغتك"],
  hi: ["टैरो, ज्योतिष और अनुष्ठान", "सिबिला के साथ", "आज का कार्ड मुफ़्त · आपकी भाषा में रीडिंग"],
} as const;

async function linea(t: string, pt: number, color: string, idioma: string, archivoLatino: string, familiaLatina: string) {
  await prepararFuentesPango();
  const [familia, archivo] = idioma === "ar" ? ["Noto Naskh Arabic", "NotoNaskhArabic-SemiBold.ttf"] : idioma === "hi" ? ["Noto Sans Devanagari SemiBold", "NotoSansDevanagari.ttf"] : [familiaLatina, archivoLatino];
  const latina = /^[\x20-\x7E]+$/.test(t);
  const png = await sharp({ text: { text: `<span foreground="${color}">${t}</span>`, font: `${latina ? familiaLatina : familia}, Inter ${pt}`, fontfile: join(FUENTES, latina ? archivoLatino : archivo), rgba: true, dpi: 72, width: 640, align: "centre", wrap: "word" } }).png().toBuffer();
  const m = await sharp(png).metadata();
  return { png, w: m.width ?? 0, h: m.height ?? 0 };
}

(async () => {
  const fondo = await sharp("public/marca/sibila/base.jpg").resize(1920, 1080).toBuffer();
  const sombra = Buffer.from(`<svg width="1920" height="1080" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g" x1="0" x2="1"><stop offset="0.55" stop-color="#0b0716" stop-opacity="0"/><stop offset="0.72" stop-color="#0b0716" stop-opacity="0.75"/></linearGradient></defs><rect width="1920" height="1080" fill="url(#g)"/></svg>`);
  for (const idioma of ["es", "en", "tr", "ar", "hi"] as const) {
    const [t1, t2, sub] = TEXTOS[idioma];
    const url = idioma === "es" ? "miarcana.com" : `miarcana.com/${idioma}`;
    const capas = await Promise.all([
      linea("ARCANA", 40, "#DEB660", "es", "Inter-Medium.ttf", "Inter Medium"),
      linea(t1, 56, "#FAECDC", idioma, "CormorantGaramond-SemiBold.ttf", "Cormorant Garamond SemiBold"),
      linea(t2, 56, "#F1D99A", idioma, "CormorantGaramond-SemiBold.ttf", "Cormorant Garamond SemiBold"),
      linea(sub, 30, "#E6DDF2", idioma, "Inter-Regular.ttf", "Inter"),
      linea(url, 40, "#DEB660", idioma, "Inter-Medium.ttf", "Inter Medium"),
    ]);
    // Se apilan de arriba abajo (un título puede ocupar dos líneas), centrados en la zona oscura; la raya va bajo el título.
    const gaps = [34, 6, 70, 30, 0];
    const alto = capas.reduce((a, c, i) => a + c.h + gaps[i], 0);
    let y = Math.round(540 - alto / 2);
    const pos = capas.map((c, i) => { const top = y; y += c.h + gaps[i]; return { input: c.png, left: Math.round(1515 - c.w / 2), top }; });
    const raya = pos[2].top + capas[2].h + 35;
    const linea2 = Buffer.from(`<svg width="1920" height="1080" xmlns="http://www.w3.org/2000/svg"><line x1="1385" y1="${raya}" x2="1645" y2="${raya}" stroke="#DEB660" stroke-width="2"/></svg>`);
    await sharp(fondo).composite([{ input: sombra }, { input: linea2 }, ...pos]).jpeg({ quality: 90 }).toFile(join(DIR, `portada-${idioma}.jpg`));
    console.log(idioma, "ok");
  }
})();
