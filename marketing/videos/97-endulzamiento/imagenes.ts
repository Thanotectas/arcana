/**
 * Anuncio del endulzamiento: la imagen del ritual (con la pareja ficticia de refs/PAREJA.jpg) y la tarjeta final,
 * en cada idioma. Uso: npx tsx --conditions=react-server marketing/videos/97-endulzamiento/imagenes.ts
 */
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";
import { imagenEndulzamiento } from "@/lib/endulzamiento/imagen";
import { prepararFuentesPango } from "@/lib/marca/texto-pango";

const DIR = "marketing/videos/97-endulzamiento";
const FUENTES = join(process.cwd(), "src/app/fuentes");
const VIERNES = { es: "viernes", en: "Friday", tr: "Cuma", ar: "الجمعة", hi: "शुक्रवार" } as const;
const FIN = {
  es: ["Endulzamiento con tu foto", "Lazo rojo · miel · tu frase · tu viernes", "miarcana.com/endulzamiento", "Ritual simbólico, para el bien de los dos"],
  en: ["Honey sweetening ritual", "Red ribbon · honey · your phrase · your Friday", "miarcana.com/en/endulzamiento", "A symbolic ritual, for the good of both"],
  tr: ["Fotoğrafınla tatlandırma", "Kırmızı kurdele · bal · dileğin · cuman", "miarcana.com/tr/endulzamiento", "İkinizin iyiliği için sembolik bir ritüel"],
  ar: ["طقس العسل بصورتكما", "شريط أحمر · عسل · عبارتكما · يوم الجمعة", "miarcana.com/ar/endulzamiento", "طقس رمزي لخير الطرفين"],
  hi: ["आपकी फ़ोटो के साथ मधु अनुष्ठान", "लाल रिबन · शहद · आपका वाक्य · आपका शुक्रवार", "miarcana.com/hi/endulzamiento", "दोनों की भलाई के लिए एक प्रतीकात्मक अनुष्ठान"],
} as const;

async function linea(t: string, pt: number, color: string, idioma: string, archivoLatino: string, familiaLatina: string) {
  await prepararFuentesPango();
  const [familia, archivo] = idioma === "ar" ? ["Noto Naskh Arabic", "NotoNaskhArabic-SemiBold.ttf"] : idioma === "hi" ? ["Noto Sans Devanagari SemiBold", "NotoSansDevanagari.ttf"] : [familiaLatina, archivoLatino];
  // Las direcciones web van siempre en letra latina.
  const latina = /^[\x20-\x7E]+$/.test(t);
  const png = await sharp({ text: { text: `<span foreground="${color}">${t}</span>`, font: `${latina ? familiaLatina : familia}, Inter ${pt}`, fontfile: join(FUENTES, latina ? archivoLatino : archivo), rgba: true, dpi: 72, width: 980, align: "centre", wrap: "word" } }).png().toBuffer();
  const m = await sharp(png).metadata();
  return { png, w: m.width ?? 0, h: m.height ?? 0 };
}

(async () => {
  const pareja = await sharp(await readFile(join(DIR, "refs/PAREJA.jpg"))).extract({ left: 238, top: 380, width: 645, height: 860 }).jpeg({ quality: 95 }).toBuffer();
  for (const idioma of ["es", "en", "tr", "ar", "hi"] as const) {
    await writeFile(join(DIR, `ritual-${idioma}.jpg`), await imagenEndulzamiento({ foto: pareja, idioma, nombres: [], intencion: "dulzura", frase: 0, fecha: VIERNES[idioma] }));
    const [titulo, sub, url, marco] = FIN[idioma];
    const capas = await Promise.all([
      linea(titulo, 74, "#FAECDC", idioma, "CormorantGaramond-SemiBold.ttf", "Cormorant Garamond SemiBold"),
      linea(sub, 38, "#F1D99A", idioma, "Inter-Regular.ttf", "Inter"),
      linea(url, 44, "#DEB660", idioma, "Inter-Medium.ttf", "Inter Medium"),
      linea(marco, 30, "#CFC2D9", idioma, "Inter-Regular.ttf", "Inter"),
      linea("ARCANA", 40, "#DEB660", "es", "Inter-Medium.ttf", "Inter Medium"),
    ]);
    const ys = [820, 960, 1110, 1240, 640];
    const fondo = Buffer.from(`<svg width="1080" height="1920" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1E0A2D"/><stop offset="1" stop-color="#46101F"/></linearGradient><radialGradient id="o"><stop offset="0" stop-color="#D6A046" stop-opacity="0.35"/><stop offset="1" stop-color="#D6A046" stop-opacity="0"/></radialGradient></defs><rect width="1080" height="1920" fill="url(#g)"/><ellipse cx="540" cy="900" rx="520" ry="560" fill="url(#o)"/><line x1="380" y1="1040" x2="700" y2="1040" stroke="#DEB660" stroke-width="2"/></svg>`);
    await sharp(fondo).composite(capas.map((c, i) => ({ input: c.png, left: Math.round(540 - c.w / 2), top: Math.round(ys[i] - c.h / 2) }))).png().toFile(join(DIR, `fin-${idioma}.png`));
    console.log(idioma, "ok");
  }
})();
