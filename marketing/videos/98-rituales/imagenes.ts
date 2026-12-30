/**
 * Anuncios de los rituales con foto (prosperidad, trabajo, abundancia): imagen del ritual con una persona ficticia
 * (recorte de ../97-endulzamiento/refs/PAREJA.jpg) y tarjeta final, por ritual e idioma.
 * Uso: copiar a src/t-anuncio.ts y correr npx tsx --conditions=react-server src/t-anuncio.ts (luego borrarlo).
 */
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";
import { imagenRitual, TEMAS } from "@/lib/endulzamiento/imagen";
import { TEXTOS_RITUAL } from "@/lib/rituales-foto/textos";
import { prepararFuentesPango } from "@/lib/marca/texto-pango";

const DIR = "marketing/videos/98-rituales";
const FUENTES = join(process.cwd(), "src/app/fuentes");
const IDIOMAS = ["es", "en", "tr", "ar", "hi"] as const;
const DIA = {
  prosperidad: { es: "jueves", en: "Thursday", tr: "Perşembe", ar: "الخميس", hi: "गुरुवार" },
  trabajo: { es: "domingo", en: "Sunday", tr: "Pazar", ar: "الأحد", hi: "रविवार" },
  abundancia: { es: "lunes", en: "Monday", tr: "Pazartesi", ar: "الاثنين", hi: "सोमवार" },
  amor: { es: "viernes", en: "Friday", tr: "Cuma", ar: "الجمعة", hi: "शुक्रवार" },
  mensaje: { es: "miércoles", en: "Wednesday", tr: "Çarşamba", ar: "الأربعاء", hi: "बुधवार" },
} as const;
// Recortes de la foto ficticia: mujer para prosperidad y abundancia, hombre para trabajo.
const RECORTE = {
  prosperidad: { left: 150, top: 580, width: 375, height: 500 },
  trabajo: { left: 560, top: 600, width: 420, height: 560 },
  abundancia: { left: 150, top: 580, width: 375, height: 500 },
  amor: { left: 150, top: 580, width: 375, height: 500 },
  mensaje: { left: 150, top: 580, width: 375, height: 500 },
} as const;
const FONDO = {
  prosperidad: ["#0B2418", "#123B26", "#6FCF8E"],
  trabajo: ["#1E0F2D", "#4A2210", "#F0A050"],
  abundancia: ["#22132C", "#4A3510", "#E8C060"],
  amor: ["#22091F", "#4A1030", "#E58AA8"],
  mensaje: ["#0B1430", "#1C2B55", "#9EC3F0"],
} as const;
const FIN = {
  prosperidad: {
    es: ["Ritual de prosperidad con tu foto", "Lazo verde · monedas · tu frase · tu jueves", "Ritual simbólico, sin promesas de dinero"],
    en: ["Prosperity ritual with your photo", "Green ribbon · coins · your phrase · your Thursday", "A symbolic ritual, not a promise of money"],
    tr: ["Fotoğrafınla bolluk ritüeli", "Yeşil kurdele · paralar · dileğin · perşemben", "Sembolik bir ritüel, para vaadi değil"],
    ar: ["طقس الرزق بصورتك", "شريط أخضر · عملات · عبارتك · يوم الخميس", "طقس رمزي، لا وعود بالمال"],
    hi: ["आपकी फ़ोटो के साथ समृद्धि अनुष्ठान", "हरा रिबन · सिक्के · आपका वाक्य · आपका गुरुवार", "एक प्रतीकात्मक अनुष्ठान, धन का वादा नहीं"],
  },
  trabajo: {
    es: ["Ritual para el trabajo con tu foto", "Lazo naranja · laurel · tu frase · tu domingo", "Ritual simbólico, sin promesas de empleo"],
    en: ["Work ritual with your photo", "Orange ribbon · bay leaves · your phrase · your Sunday", "A symbolic ritual, not a promise of a job"],
    tr: ["Fotoğrafınla iş ritüeli", "Turuncu kurdele · defne · dileğin · pazarın", "Sembolik bir ritüel, iş vaadi değil"],
    ar: ["طقس العمل بصورتك", "شريط برتقالي · غار · عبارتك · يوم الأحد", "طقس رمزي، لا وعود بوظيفة"],
    hi: ["आपकी फ़ोटो के साथ काम का अनुष्ठान", "नारंगी रिबन · तेज़पत्ता · आपका वाक्य · आपका रविवार", "एक प्रतीकात्मक अनुष्ठान, नौकरी का वादा नहीं"],
  },
  abundancia: {
    es: ["Ritual de abundancia con tu foto", "Lazo dorado · trigo · tu frase · tu luna creciente", "Ritual simbólico de gratitud"],
    en: ["Abundance ritual with your photo", "Golden ribbon · wheat · your phrase · your waxing moon", "A symbolic ritual of gratitude"],
    tr: ["Fotoğrafınla bereket ritüeli", "Altın kurdele · buğday · dileğin · büyüyen ayın", "Sembolik bir şükran ritüeli"],
    ar: ["طقس الوفرة بصورتك", "شريط ذهبي · قمح · عبارتك · القمر المتزايد", "طقس رمزي للامتنان"],
    hi: ["आपकी फ़ोटो के साथ प्रचुरता अनुष्ठान", "सुनहरा रिबन · गेहूँ · आपका वाक्य · आपका बढ़ता चाँद", "कृतज्ञता का एक प्रतीकात्मक अनुष्ठान"],
  },
  amor: {
    es: ["Abre los caminos del amor", "Lazo rosa · rosas · tu frase · tu viernes de Venus", "Ritual simbólico de amor"],
    en: ["Open the paths of love", "Pink ribbon · roses · your phrase · your Venus Friday", "A symbolic love ritual"],
    tr: ["Aşkın yollarını aç", "Pembe kurdele · güller · dileğin · Venüs cuman", "Sembolik bir aşk ritüeli"],
    ar: ["افتح طريق الحب", "شريط وردي · ورود · العبارة · جمعة الزهرة", "طقس رمزي للحب"],
    hi: ["प्रेम के रास्ते खोलें", "गुलाबी रिबन · गुलाब · आपका वाक्य · शुक्र का शुक्रवार", "प्रेम का एक प्रतीकात्मक अनुष्ठान"],
  },
  mensaje: {
    es: ["El ritual del mensaje", "Lazo azul · plumas · tu frase · tu miércoles de Mercurio", "Ritual simbólico: abre la puerta, no la fuerza"],
    en: ["The message ritual", "Blue ribbon · feathers · your phrase · your Mercury Wednesday", "A symbolic ritual: it opens the door, never forces it"],
    tr: ["Mesaj ritüeli", "Mavi kurdele · tüyler · dileğin · Merkür çarşamban", "Sembolik bir ritüel: kapıyı açar, zorlamaz"],
    ar: ["طقس الرسالة", "شريط أزرق · ريش · العبارة · أربعاء عطارد", "طقس رمزي: يفتح الباب ولا يفرضه"],
    hi: ["संदेश का अनुष्ठान", "नीला रिबन · पंख · आपका वाक्य · बुध का बुधवार", "एक प्रतीकात्मक अनुष्ठान: दरवाज़ा खोलता है, ज़बरदस्ती नहीं"],
  },
} as const;

async function linea(t: string, pt: number, color: string, idioma: string, archivoLatino: string, familiaLatina: string) {
  await prepararFuentesPango();
  const [familia, archivo] = idioma === "ar" ? ["Noto Naskh Arabic", "NotoNaskhArabic-SemiBold.ttf"] : idioma === "hi" ? ["Noto Sans Devanagari SemiBold", "NotoSansDevanagari.ttf"] : [familiaLatina, archivoLatino];
  const latina = /^[\x20-\x7E]+$/.test(t);
  const png = await sharp({ text: { text: `<span foreground="${color}">${t}</span>`, font: `${latina ? familiaLatina : familia}, Inter ${pt}`, fontfile: join(FUENTES, latina ? archivoLatino : archivo), rgba: true, dpi: 72, width: 980, align: "centre", wrap: "word" } }).png().toBuffer();
  const m = await sharp(png).metadata();
  return { png, w: m.width ?? 0, h: m.height ?? 0 };
}

(async () => {
  const base = await readFile("marketing/videos/97-endulzamiento/refs/PAREJA.jpg");
  // RITUALES=amor,mensaje para rehacer solo algunos.
  const todos = ["prosperidad", "trabajo", "abundancia", "amor", "mensaje"] as const;
  const pedidos = (process.env.RITUALES ?? "").split(",").filter(Boolean);
  for (const ritual of todos.filter((r) => !pedidos.length || pedidos.includes(r))) {
    const foto = await sharp(base).extract(RECORTE[ritual]).jpeg({ quality: 95 }).toBuffer();
    for (const idioma of IDIOMAS) {
      const ti = TEXTOS_RITUAL[ritual][idioma].imagen;
      await writeFile(join(DIR, `ritual-${ritual}-${idioma}.jpg`), await imagenRitual({ foto, idioma, tema: TEMAS[ritual], etiqueta: ti.etiqueta, titulo: ti.titulo, frase: ti.frases[0], cinta: ti.cinta[0], cita: ti.cita.replace("{fecha}", DIA[ritual][idioma]), pasos: ti.pasos }));
      const [titulo, sub, marco] = FIN[ritual][idioma];
      const url = `miarcana.com/${idioma === "es" ? "" : idioma + "/"}ritual/${ritual}`;
      const capas = await Promise.all([
        linea(titulo, 70, "#FAECDC", idioma, "CormorantGaramond-SemiBold.ttf", "Cormorant Garamond SemiBold"),
        linea(sub, 36, "#F1D99A", idioma, "Inter-Regular.ttf", "Inter"),
        linea(url, 42, "#DEB660", idioma, "Inter-Medium.ttf", "Inter Medium"),
        linea(marco, 30, "#CFC2D9", idioma, "Inter-Regular.ttf", "Inter"),
        linea("ARCANA", 40, "#DEB660", "es", "Inter-Medium.ttf", "Inter Medium"),
      ]);
      const ys = [820, 960, 1110, 1240, 640];
      const [a, b, halo] = FONDO[ritual];
      const fondo = Buffer.from(`<svg width="1080" height="1920" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient><radialGradient id="o"><stop offset="0" stop-color="${halo}" stop-opacity="0.3"/><stop offset="1" stop-color="${halo}" stop-opacity="0"/></radialGradient></defs><rect width="1080" height="1920" fill="url(#g)"/><ellipse cx="540" cy="900" rx="520" ry="560" fill="url(#o)"/><line x1="380" y1="1040" x2="700" y2="1040" stroke="#DEB660" stroke-width="2"/></svg>`);
      await sharp(fondo).composite(capas.map((c, i) => ({ input: c.png, left: Math.round(540 - c.w / 2), top: Math.round(ys[i] - c.h / 2) }))).png().toFile(join(DIR, `fin-${ritual}-${idioma}.png`));
      console.log(ritual, idioma, "ok");
    }
  }
})();
