import "server-only";
import { join } from "node:path";
import sharp, { type OverlayOptions } from "sharp";
import type { Idioma } from "@/lib/i18n/idiomas";
import { prepararFuentesPango } from "@/lib/marca/texto-pango";
import { TEXTOS_ENDULZAMIENTO, type IntencionEndulzamiento } from "./textos";

/**
 * Imagen del endulzamiento (1080×1920): la foto en un óvalo dorado con miel que gotea, dos velas rosadas, un lazo
 * rojo con su moño que rodea la foto y lleva la frase ritual, la cinta con la intención y la cita (el próximo viernes,
 * día de Venus). Los textos se dibujan con Pango (une el árabe y arma el devanagari) y entran como imágenes.
 */
const W = 1080;
const H = 1920;
const FW = 720;
const FH = 960;
const X0 = (W - FW) / 2;
const Y0 = 400;
const ORO = "#DEB660";
const FUENTES = join(process.cwd(), "src/app/fuentes");

type Estilo = "serif" | "italica" | "sans" | "sansMedia";
/** Familia, estilo para Pango (va al final de la descripción, después de todas las familias) y archivo. */
const LATINAS: Record<Estilo, [string, string, string]> = {
  serif: ["Cormorant Garamond SemiBold", "", "CormorantGaramond-SemiBold.ttf"],
  italica: ["Cormorant Garamond", "Italic", "CormorantGaramond-Italic.ttf"],
  sans: ["Inter", "", "Inter-Regular.ttf"],
  sansMedia: ["Inter Medium", "", "Inter-Medium.ttf"],
};

interface Texto {
  png: Buffer;
  ancho: number;
  alto: number;
}

const escapar = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Una línea de texto como PNG transparente, en la escritura del idioma. */
async function texto(t: string, pt: number, color: string, estilo: Estilo, idioma: Idioma, espaciado = 0): Promise<Texto> {
  await prepararFuentesPango();
  const [familia, variante, archivo] =
    idioma === "ar" ? ["Noto Naskh Arabic", "", "NotoNaskhArabic-SemiBold.ttf"] : idioma === "hi" ? ["Noto Sans Devanagari SemiBold", "", "NotoSansDevanagari.ttf"] : LATINAS[estilo];
  const tam = idioma === "ar" ? Math.round(pt * 0.9) : idioma === "hi" ? Math.round(pt * 0.82) : pt;
  const extra = espaciado ? ` letter_spacing="${Math.round(espaciado * 1024)}"` : "";
  const png = await sharp({
    text: { text: `<span foreground="${color}"${extra}>${escapar(t)}</span>`, font: `${familia}, Inter ${variante} ${tam}`.replace(/\s+/g, " "), fontfile: join(FUENTES, archivo), rgba: true, dpi: 72 },
  })
    .png()
    .toBuffer();
  const { width = 0, height = 0 } = await sharp(png).metadata();
  return { png, ancho: width, alto: height };
}

/** Igual, pero achica la letra si no cabe en el ancho dado. */
async function ajustado(t: string, pt: number, anchoMax: number, color: string, estilo: Estilo, idioma: Idioma, espaciado = 0) {
  const primero = await texto(t, pt, color, estilo, idioma, espaciado);
  if (primero.ancho <= anchoMax) return primero;
  return texto(t, Math.max(14, Math.floor((pt * anchoMax) / primero.ancho)), color, estilo, idioma, espaciado);
}

const centrado = (x: Texto, cy: number) => ({ input: x.png, left: Math.round(W / 2 - x.ancho / 2), top: Math.round(cy - x.alto / 2) });

/** Curva del lazo (cuadrática) y su largo, para poner las palabras encima. */
const P0 = [150, Y0 + 770];
const P1 = [540, Y0 + 950];
const P2 = [930, Y0 + 770];
const curva = (t: number) => [(1 - t) ** 2 * P0[0] + 2 * (1 - t) * t * P1[0] + t * t * P2[0], (1 - t) ** 2 * P0[1] + 2 * (1 - t) * t * P1[1] + t * t * P2[1]];
const pendiente = (t: number) => Math.atan2(2 * (1 - t) * (P1[1] - P0[1]) + 2 * t * (P2[1] - P1[1]), 2 * (1 - t) * (P1[0] - P0[0]) + 2 * t * (P2[0] - P1[0]));
const MUESTRAS: [number, number][] = (() => {
  const m: [number, number][] = [];
  let largo = 0;
  let previo = curva(0);
  for (let i = 0; i <= 1000; i++) {
    const p = curva(i / 1000);
    largo += Math.hypot(p[0] - previo[0], p[1] - previo[1]);
    m.push([largo, i / 1000]);
    previo = p;
  }
  return m;
})();
const LARGO = MUESTRAS[MUESTRAS.length - 1][0];
const tEnLargo = (l: number) => (MUESTRAS.find((m) => m[0] >= l) ?? MUESTRAS[MUESTRAS.length - 1])[1];

/** Una mitad de la frase sobre el lazo, palabra por palabra (cada una girada según la curva). */
async function sobreLazo(frase: string, centro: number, anchoMax: number, idioma: Idioma) {
  const palabras = frase.split(/\s+/).filter(Boolean);
  // En árabe se lee de derecha a izquierda: las palabras se colocan al revés sobre la curva.
  const orden = idioma === "ar" ? [...palabras].reverse() : palabras;
  let pt = 30;
  let imagenes: Texto[] = [];
  let espacio = 0;
  let total = Infinity;
  for (let intento = 0; intento < 4 && total > anchoMax; intento++) {
    imagenes = await Promise.all(orden.map((p) => texto(p, pt, "#F6D58A", "italica", idioma)));
    espacio = pt * 0.32;
    total = imagenes.reduce((s, x) => s + x.ancho, 0) + espacio * (imagenes.length - 1);
    if (total > anchoMax) pt = Math.max(16, Math.floor((pt * anchoMax) / total));
  }
  const capas: OverlayOptions[] = [];
  let l = centro - total / 2;
  for (const img of imagenes) {
    const t = tEnLargo(l + img.ancho / 2);
    const [x, y] = curva(t);
    const grados = (pendiente(t) * 180) / Math.PI;
    const girada = await sharp(img.png).rotate(grados, { background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer({ resolveWithObject: true });
    capas.push({ input: girada.data, left: Math.round(x - girada.info.width / 2), top: Math.round(y - girada.info.height / 2) });
    l += img.ancho + espacio;
  }
  return capas;
}

function svgFondo() {
  return Buffer.from(`<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg"><defs>
    <linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1E0A2D"/><stop offset="1" stop-color="#46101F"/></linearGradient>
    <radialGradient id="o"><stop offset="0" stop-color="#D6A046" stop-opacity="0.45"/><stop offset="1" stop-color="#D6A046" stop-opacity="0"/></radialGradient></defs>
    <rect width="${W}" height="${H}" fill="url(#g)"/><ellipse cx="${W / 2}" cy="${Y0 + FH / 2}" rx="560" ry="680" fill="url(#o)"/></svg>`);
}

/** Marco, miel, chispas, velas, lazo con moño y la cinta de abajo (sin textos). */
function svgAdornos() {
  let semilla = 7;
  const azar = () => (semilla = (semilla * 9301 + 49297) % 233280) / 233280;
  const enOvalo = (a: number, d = 0) => [W / 2 + (FW / 2 + d) * Math.cos(a), Y0 + FH / 2 + (FH / 2 + d) * Math.sin(a)];
  let arco = "";
  for (let i = 0; i <= 60; i++) {
    const [x, y] = enOvalo(Math.PI * (1.12 + (0.76 * i) / 60));
    arco += `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  let miel = `<path d="${arco}" fill="none" stroke="#E39A22" stroke-width="22" stroke-linecap="round" opacity="0.95"/><path d="${arco}" fill="none" stroke="#FFD27A" stroke-width="5" stroke-linecap="round" opacity="0.7"/>`;
  for (let i = 0; i < 13; i++) {
    const [cx, cy] = enOvalo(Math.PI * (1.16 + (0.68 * i) / 12));
    const l = 14 + azar() * 48;
    miel += `<path d="M${cx - 7} ${cy} Q${cx - 7} ${cy + l} ${cx} ${cy + l + 10} Q${cx + 7} ${cy + l} ${cx + 7} ${cy} Z" fill="#E39A22"/><circle cx="${cx - 2}" cy="${cy + l + 2}" r="2.5" fill="#FFE3A8"/>`;
  }
  let chispas = "";
  for (let i = 0; i < 90; i++) chispas += `<circle cx="${30 + azar() * (W - 60)}" cy="${120 + azar() * 1380}" r="${1 + Math.floor(azar() * 3)}" fill="#FFE2A0" opacity="${(0.5 + azar() * 0.5).toFixed(2)}"/>`;
  const vela = (cx: number, base: number, h: number) =>
    `<circle cx="${cx}" cy="${base - h - 40}" r="70" fill="url(#luz)"/><rect x="${cx - 26}" y="${base - h}" width="52" height="${h}" rx="8" fill="#EC96AA"/>` +
    `<line x1="${cx}" y1="${base - h}" x2="${cx}" y2="${base - h - 16}" stroke="#2a1414" stroke-width="3"/><ellipse cx="${cx}" cy="${base - h - 34}" rx="11" ry="23" fill="#FFD678"/><ellipse cx="${cx}" cy="${base - h - 28}" rx="5" ry="12" fill="#FFFAE1"/>`;
  const lazo = `M${P0[0]} ${P0[1]} Q${P1[0]} ${P1[1]} ${P2[0]} ${P2[1]}`;
  const yLazo = Y0 + 882;
  return Buffer.from(`<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg"><defs>
    <radialGradient id="luz"><stop offset="0" stop-color="#FFBE5A" stop-opacity="0.75"/><stop offset="1" stop-color="#FFBE5A" stop-opacity="0"/></radialGradient></defs>
    <ellipse cx="${W / 2}" cy="${Y0 + FH / 2}" rx="${FW / 2}" ry="${FH / 2}" fill="none" stroke="${ORO}" stroke-width="6"/>
    <ellipse cx="${W / 2}" cy="${Y0 + FH / 2}" rx="${FW / 2 + 18}" ry="${FH / 2 + 18}" fill="none" stroke="${ORO}" stroke-width="2"/>
    <ellipse cx="${W / 2}" cy="${Y0 + FH / 2}" rx="${FW / 2 + 30}" ry="${FH / 2 + 30}" fill="none" stroke="${ORO}" stroke-width="1" opacity="0.7"/>
    ${miel}${chispas}${vela(115, Y0 + 950, 170)}${vela(965, Y0 + 950, 200)}
    <path d="${lazo}" fill="none" stroke="#6E0A1C" stroke-width="60" stroke-linecap="round"/>
    <path d="${lazo}" fill="none" stroke="#C0162F" stroke-width="50" stroke-linecap="round"/>
    <path d="${lazo}" fill="none" stroke="#E0475C" stroke-width="3" opacity="0.6" transform="translate(0,-17)"/>
    <g transform="translate(540,${yLazo})">
      <path d="M-6 6 L-70 120 L-48 112 L-36 138 Z" fill="#A80F28"/><path d="M6 6 L74 116 L50 110 L40 136 Z" fill="#A80F28"/>
      <path d="M0 0 C-60 -70 -150 -40 -120 20 C-100 60 -40 30 0 0 Z" fill="#C0162F" stroke="#6E0A1C" stroke-width="4"/>
      <path d="M0 0 C60 -70 150 -40 120 20 C100 60 40 30 0 0 Z" fill="#C0162F" stroke="#6E0A1C" stroke-width="4"/>
      <path d="M-20 -8 C-55 -35 -95 -25 -95 5" fill="none" stroke="#E0475C" stroke-width="4" opacity="0.7"/>
      <path d="M20 -8 C55 -35 95 -25 95 5" fill="none" stroke="#E0475C" stroke-width="4" opacity="0.7"/>
      <ellipse cx="0" cy="2" rx="22" ry="26" fill="#8E0C22" stroke="#6E0A1C" stroke-width="3"/>
    </g>
    <path d="M110 1475 L60 1530 L110 1585 L180 1585 L180 1475 Z" fill="#8E0C22"/><path d="M970 1475 L1020 1530 L970 1585 L900 1585 L900 1475 Z" fill="#8E0C22"/>
    <rect x="150" y="1455" width="780" height="110" rx="6" fill="#C0162F" stroke="#6E0A1C" stroke-width="4"/>
    <line x1="170" y1="1469" x2="910" y2="1469" stroke="#E8B45A" stroke-width="2" opacity="0.8"/><line x1="170" y1="1551" x2="910" y2="1551" stroke="#E8B45A" stroke-width="2" opacity="0.8"/>
    <line x1="380" y1="1620" x2="700" y2="1620" stroke="${ORO}" stroke-width="2"/></svg>`);
}

export interface DatosImagen {
  foto: Buffer;
  idioma: Idioma;
  nombres: string[];
  intencion: IntencionEndulzamiento;
  frase: number;
  /** El día de la cita, ya escrito en el idioma (p. ej. «viernes 25 de diciembre»). */
  fecha: string;
}

export async function imagenEndulzamiento(d: DatosImagen): Promise<Buffer> {
  const t = TEXTOS_ENDULZAMIENTO[d.idioma].imagen;
  const mascara = Buffer.from(`<svg width="${FW}" height="${FH}"><ellipse cx="${FW / 2}" cy="${FH / 2}" rx="${FW / 2}" ry="${FH / 2}" fill="#fff"/></svg>`);
  const ovalo = await sharp(d.foto)
    .rotate()
    .resize(FW, FH, { fit: "cover", position: "attention" })
    .modulate({ saturation: 0.9 })
    .composite([{ input: { create: { width: FW, height: FH, channels: 4, background: { r: 255, g: 170, b: 150, alpha: 0.14 } } } }, { input: mascara, blend: "dest-in" }])
    .png()
    .toBuffer();

  const [izq, der] = t.frases[Math.min(Math.max(d.frase, 0), t.frases.length - 1)];
  const disponible = LARGO / 2 - 125 - 40;
  const centroIzq = 40 + disponible / 2;
  // En árabe la primera mitad va a la derecha del moño.
  const [mitadIzq, mitadDer] = d.idioma === "ar" ? [der, izq] : [izq, der];
  const nombres = d.nombres.filter(Boolean).join(t.y);

  const [etiqueta, titulo, lineaNombres, cinta, cita, paso1, paso2, firma, lazoIzq, lazoDer] = await Promise.all([
    ajustado(t.etiqueta, 28, 900, ORO, "sansMedia", d.idioma, d.idioma === "ar" || d.idioma === "hi" ? 0 : 8),
    ajustado(t.titulo, 66, 960, "#FAECDC", "serif", d.idioma),
    nombres ? ajustado(nombres, 44, 900, "#F1D99A", "italica", d.idioma) : Promise.resolve(null),
    ajustado(t.cinta[d.intencion], 44, 740, "#F6D58A", "italica", d.idioma),
    ajustado(t.cita.replace("{fecha}", d.fecha), 30, 960, "#F0DCC8", "sans", d.idioma),
    ajustado(t.pasos[0], 30, 960, "#F0DCC8", "sans", d.idioma),
    ajustado(t.pasos[1], 30, 960, "#F0DCC8", "sans", d.idioma),
    texto("ARCANA · miarcana.com", 28, ORO, "sansMedia", "es", 4),
    sobreLazo(mitadIzq, centroIzq, disponible, d.idioma),
    sobreLazo(mitadDer, LARGO - centroIzq, disponible, d.idioma),
  ]);

  const capas: OverlayOptions[] = [
    { input: ovalo, left: X0, top: Y0 },
    { input: svgAdornos() },
    centrado(etiqueta, 150),
    centrado(titulo, 232),
    ...(lineaNombres ? [centrado(lineaNombres, 318)] : []),
    ...lazoIzq,
    ...lazoDer,
    centrado(cinta, 1510),
    centrado(cita, 1668),
    centrado(paso1, 1716),
    centrado(paso2, 1762),
    centrado(firma, 1862),
  ];
  return sharp(svgFondo()).composite(capas).jpeg({ quality: 86, mozjpeg: true }).toBuffer();
}

/** El próximo viernes (día de Venus) en la zona horaria de la persona; si hoy es viernes, hoy. */
export function proximoViernes(zona: string, ahora = new Date()): Date {
  const dia = new Intl.DateTimeFormat("en-US", { timeZone: zona, weekday: "short" }).format(ahora);
  const indice = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(dia);
  const faltan = (5 - (indice < 0 ? ahora.getUTCDay() : indice) + 7) % 7;
  return new Date(ahora.getTime() + faltan * 86_400_000);
}
