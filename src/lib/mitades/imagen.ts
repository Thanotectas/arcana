import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import sharp, { type OverlayOptions } from "sharp";
import { plantilla } from "@/lib/i18n/formato";
import { prepararFuentesPango } from "@/lib/marca/texto-pango";
import { SIMBOLO_REDONDO } from "@/lib/marca/simbolo";
import { unir } from "./calculo";
import { senaDe, textoUnion } from "./contenido";
import { svgMoneda } from "./moneda";
import { TEXTOS_MITADES } from "./textos";
import type { MercadoMitades, Mitad, Par } from "./tipos";

const RAIZ = process.cwd();
const FUENTES = join(RAIZ, "src/app/fuentes");
/** Titulares y texto corrido de cada escritura. */
const LETRA: Record<MercadoMitades, { titulo: [string, string]; texto: [string, string]; k: number }> = {
  es: { titulo: ["Cormorant Garamond SemiBold", "CormorantGaramond-SemiBold.ttf"], texto: ["Inter Medium", "Inter-Medium.ttf"], k: 1 },
  tr: { titulo: ["Cormorant Garamond SemiBold", "CormorantGaramond-SemiBold.ttf"], texto: ["Inter Medium", "Inter-Medium.ttf"], k: 1 },
  ar: { titulo: ["Noto Naskh Arabic SemiBold", "NotoNaskhArabic-SemiBold.ttf"], texto: ["Noto Naskh Arabic SemiBold", "NotoNaskhArabic-SemiBold.ttf"], k: 1 },
  hi: { titulo: ["Noto Sans Devanagari SemiBold", "NotoSansDevanagari.ttf"], texto: ["Noto Sans Devanagari SemiBold", "NotoSansDevanagari.ttf"], k: 0.82 },
};

interface Bloque {
  input: Buffer;
  ancho: number;
  alto: number;
}

/** Un texto como imagen, del tamaño en píxeles que se pide y sin pasarse de `ancho` ni de `alto`: si no cabe, se achica. */
async function texto(t: string, px: number, color: string, ancho: number, alto: number, idioma: MercadoMitades, tipo: "titulo" | "texto", centrado = true): Promise<Bloque> {
  await prepararFuentesPango();
  const { [tipo]: [familia, archivo], k } = LETRA[idioma];
  const seguro = t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  for (let tam = px * k; ; tam *= 0.9) {
    const input = await sharp({
      text: { text: `<span foreground="${color}">${seguro}</span>`, font: `${familia}, Inter ${Math.round(tam)}`, fontfile: join(FUENTES, archivo), rgba: true, dpi: 72, width: ancho, align: centrado ? "centre" : "left", wrap: "word", spacing: Math.round(tam * (idioma === "hi" ? 0.3 : 0.14)) },
    })
      .png()
      .toBuffer();
    const { width = 0, height = 0 } = await sharp(input).metadata();
    if ((width <= ancho && height <= alto) || tam < 14) return { input, ancho: width, alto: height };
  }
}

async function signoEnLinea(id: string) {
  const png = await sharp(await readFile(join(RAIZ, "public/signos", `${id}.webp`))).png().toBuffer();
  return `data:image/png;base64,${png.toString("base64")}`;
}

async function moneda(par: Pick<Par, "a" | "b" | "idioma">, lado: number) {
  await prepararFuentesPango();
  const signos = [par.a, par.b].flatMap((m: Mitad | null) => (m?.metodo === "cielo" ? [m.planetas.sol] : []));
  const uris = Object.fromEntries(await Promise.all(signos.map(async (s) => [s, await signoEnLinea(s)] as const)));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${lado}" height="${lado}" viewBox="0 0 400 400">${svgMoneda({ a: par.a, b: par.b, idioma: par.idioma, imagen: (s) => uris[s], estatica: true })}</svg>`;
  return sharp(Buffer.from(svg)).png().toBuffer();
}

/** Noche con resplandor violeta y oro, y estrellas siempre en el mismo sitio. */
function fondo(w: number, h: number) {
  let s = 7;
  const azar = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const estrellas = Array.from({ length: Math.round((w * h) / 9000) }, () => `<circle cx="${(azar() * w).toFixed(0)}" cy="${(azar() * h).toFixed(0)}" r="${(0.6 + azar() * 1.5).toFixed(1)}" fill="#fff" fill-opacity="${(0.15 + azar() * 0.55).toFixed(2)}"/>`).join("");
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs><radialGradient id="v" cx="50%" cy="${w > h ? 40 : 34}%" r="70%"><stop offset="0" stop-color="#3a2470"/><stop offset=".55" stop-color="#170e30"/><stop offset="1" stop-color="#0b0716"/></radialGradient><radialGradient id="o" cx="100%" cy="100%" r="60%"><stop offset="0" stop-color="#d9b45a" stop-opacity=".22"/><stop offset="1" stop-color="#d9b45a" stop-opacity="0"/></radialGradient></defs><rect width="100%" height="100%" fill="url(#v)"/><rect width="100%" height="100%" fill="url(#o)"/>${estrellas}</svg>`,
  );
}

const marca = (tam: number) => sharp(Buffer.from(SIMBOLO_REDONDO)).resize(tam, tam).png().toBuffer().catch(() => null);

const enJpeg = (w: number, h: number, capas: OverlayOptions[]) => sharp(fondo(w, h)).composite(capas).flatten({ background: "#0b0716" }).jpeg({ quality: 84, mozjpeg: true }).toBuffer();
const centro = (b: Bloque, x: number, y: number): OverlayOptions => ({ input: b.input, left: Math.round(x - b.ancho / 2), top: Math.round(y) });

/** Lo que se ve en el chat cuando llega el enlace (1200×630): la moneda a un lado y el recado al otro. */
export async function imagenEnlace(par: Par): Promise<Buffer> {
  const t = TEXTOS_MITADES[par.idioma];
  const rtl = par.idioma === "ar";
  const titulo = par.b ? plantilla(t.og.listo, { nombre: plantilla(t.juntas, { a: par.a.nombre, b: par.b.nombre }) }) : plantilla(t.og.titulo, { nombre: par.a.nombre });
  const [m, grande, chico, pie] = await Promise.all([
    moneda(par, 520),
    texto(titulo, 74, "#ffffff", 560, 330, par.idioma, "titulo", false),
    texto(t.og.descripcion, 29, "#c9bbf5", 540, 130, par.idioma, "texto", false),
    texto("miarcana.com", 25, "#f1d99a", 300, 40, "es", "texto"),
  ]);
  const alto = grande.alto + 40 + chico.alto + 40 + pie.alto;
  const y = Math.round((630 - alto) / 2);
  const x = (b: Bloque) => (rtl ? 1140 - 560 + (560 - b.ancho) - 520 : 580);
  return enJpeg(1200, 630, [
    { input: m, left: rtl ? 640 : 30, top: 55 },
    { input: grande.input, left: Math.round(x(grande)), top: y },
    { input: chico.input, left: Math.round(x(chico)), top: y + grande.alto + 40 },
    { input: pie.input, left: Math.round(x(pie)), top: y + grande.alto + chico.alto + 80 },
  ]);
}

/** Para historias y estados (1080×1920). Lleva a crear una propia, no al enlace privado del par. */
export async function imagenHistoria(par: Par): Promise<Buffer> {
  const t = TEXTOS_MITADES[par.idioma];
  const u = par.b ? unir(par.a, par.b, par.relacion) : null;
  const tu = u && textoUnion(u, par.idioma);
  const nombres = par.b ? plantilla(t.juntas, { a: par.a.nombre, b: par.b.nombre }) : par.a.nombre;
  const senas = [par.a, par.b].flatMap((m) => (m ? [senaDe(m, par.idioma)] : [])).join("   ✦   ");
  const [m, nom, sen, dato, frase, pregunta, sitio, logo] = await Promise.all([
    moneda(par, 800),
    texto(nombres, 104, "#ffffff", 900, 220, par.idioma, "titulo"),
    texto(senas, 37, "#c9bbf5", 900, 90, par.idioma, "texto"),
    texto(tu ? (tu.porcentaje === null ? tu.nivel : `${tu.porcentaje}% · ${tu.nivel}`) : t.falta, 74, "#f1d99a", 940, 190, par.idioma, "titulo"),
    texto(tu ? tu.une : t.intro, 43, "#ece6f7", 900, 240, par.idioma, "texto"),
    texto(t.imagenPregunta, 58, "#ffffff", 860, 80, par.idioma, "titulo"),
    texto(`miarcana.com${par.idioma === "es" ? "" : `/${par.idioma}`}/mitades`, 40, "#f1d99a", 860, 60, "es", "texto"),
    marca(84),
  ]);
  const capas: OverlayOptions[] = [];
  if (logo) capas.push({ input: logo, left: 498, top: 170 });
  capas.push({ input: m, left: 140, top: 250 });
  let y = 1050;
  for (const [b, aire] of [[nom, 26], [sen, 46], [dato, 36], [frase, 0]] as const) {
    capas.push(centro(b, 540, y));
    y += b.alto + aire;
  }
  capas.push(centro(pregunta, 540, 1610), centro(sitio, 540, 1610 + pregunta.alto + 26));
  return enJpeg(1080, 1920, capas);
}
