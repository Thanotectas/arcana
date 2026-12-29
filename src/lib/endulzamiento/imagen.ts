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

/** Colores y adornos de cada ritual (el endulzamiento y los rituales con foto comparten el motor). */
export interface Tema {
  fondo: [string, string];
  halo: string;
  cinta: { base: string; sombra: string; brillo: string; puntas: string; texto: string };
  vela: string;
  adorno: "miel" | "monedas" | "laurel" | "trigo" | "rosas" | "plumas";
}

export const TEMAS: Record<"endulzamiento" | "prosperidad" | "trabajo" | "abundancia" | "amor" | "mensaje", Tema> = {
  endulzamiento: { fondo: ["#1E0A2D", "#46101F"], halo: "#D6A046", cinta: { base: "#C0162F", sombra: "#6E0A1C", brillo: "#E0475C", puntas: "#8E0C22", texto: "#F6D58A" }, vela: "#EC96AA", adorno: "miel" },
  prosperidad: { fondo: ["#08201A", "#0F3B2A"], halo: "#C9A43E", cinta: { base: "#1E8A4A", sombra: "#0B4426", brillo: "#4FC27A", puntas: "#136536", texto: "#FBE7A6" }, vela: "#4DB373", adorno: "monedas" },
  trabajo: { fondo: ["#141330", "#3B2310"], halo: "#E0A040", cinta: { base: "#D9711A", sombra: "#7A3A08", brillo: "#F5A65A", puntas: "#A85412", texto: "#FFF1D6" }, vela: "#F2C94C", adorno: "laurel" },
  abundancia: { fondo: ["#1C0F2A", "#3A2608"], halo: "#E3B54A", cinta: { base: "#C8952A", sombra: "#6E4A0C", brillo: "#F2D27A", puntas: "#9A6E16", texto: "#3A2205" }, vela: "#E8BE52", adorno: "trigo" },
  amor: { fondo: ["#22091F", "#4A1030"], halo: "#E58AA8", cinta: { base: "#E0669A", sombra: "#7E1E4A", brillo: "#F7A8C8", puntas: "#B23C70", texto: "#FFF2D6" }, vela: "#F4A6C2", adorno: "rosas" },
  mensaje: { fondo: ["#0B1430", "#1C2B55"], halo: "#9EC3F0", cinta: { base: "#2F6FC0", sombra: "#123A70", brillo: "#7FB0EA", puntas: "#1F5096", texto: "#FFF4D8" }, vela: "#F3F0E6", adorno: "plumas" },
};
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
async function sobreLazo(frase: string, centro: number, anchoMax: number, idioma: Idioma, color = "#F6D58A") {
  const palabras = frase.split(/\s+/).filter(Boolean);
  // En árabe se lee de derecha a izquierda: las palabras se colocan al revés sobre la curva.
  const orden = idioma === "ar" ? [...palabras].reverse() : palabras;
  let pt = 30;
  let imagenes: Texto[] = [];
  let espacio = 0;
  let total = Infinity;
  for (let intento = 0; intento < 4 && total > anchoMax; intento++) {
    imagenes = await Promise.all(orden.map((p) => texto(p, pt, color, "italica", idioma)));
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

function svgFondo(tema: Tema) {
  return Buffer.from(`<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg"><defs>
    <linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${tema.fondo[0]}"/><stop offset="1" stop-color="${tema.fondo[1]}"/></linearGradient>
    <radialGradient id="o"><stop offset="0" stop-color="${tema.halo}" stop-opacity="0.45"/><stop offset="1" stop-color="${tema.halo}" stop-opacity="0"/></radialGradient></defs>
    <rect width="${W}" height="${H}" fill="url(#g)"/><ellipse cx="${W / 2}" cy="${Y0 + FH / 2}" rx="560" ry="680" fill="url(#o)"/></svg>`);
}

/** Lo que corona el óvalo: miel que gotea, monedas, laurel o espigas de trigo. */
function corona(tema: Tema, enOvalo: (a: number, d?: number) => number[], azar: () => number) {
  let arco = "";
  for (let i = 0; i <= 60; i++) {
    const [x, y] = enOvalo(Math.PI * (1.12 + (0.76 * i) / 60));
    arco += `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  const angulo = (a: number) => (Math.atan2(Math.cos(a) * (FH / 2), -Math.sin(a) * (FW / 2)) * 180) / Math.PI;
  let svg = "";
  if (tema.adorno === "miel") {
    svg = `<path d="${arco}" fill="none" stroke="#E39A22" stroke-width="22" stroke-linecap="round" opacity="0.95"/><path d="${arco}" fill="none" stroke="#FFD27A" stroke-width="5" stroke-linecap="round" opacity="0.7"/>`;
    for (let i = 0; i < 13; i++) {
      const [cx, cy] = enOvalo(Math.PI * (1.16 + (0.68 * i) / 12));
      const l = 14 + azar() * 48;
      svg += `<path d="M${cx - 7} ${cy} Q${cx - 7} ${cy + l} ${cx} ${cy + l + 10} Q${cx + 7} ${cy + l} ${cx + 7} ${cy} Z" fill="#E39A22"/><circle cx="${cx - 2}" cy="${cy + l + 2}" r="2.5" fill="#FFE3A8"/>`;
    }
  } else if (tema.adorno === "monedas") {
    for (let i = 0; i < 15; i++) {
      const [cx, cy] = enOvalo(Math.PI * (1.12 + (0.76 * i) / 14), 4);
      svg += `<circle cx="${cx}" cy="${cy}" r="19" fill="#E9C04A" stroke="#9C7416" stroke-width="3"/><circle cx="${cx}" cy="${cy}" r="12" fill="none" stroke="#FFE9A0" stroke-width="2"/><path d="M${cx} ${cy - 6} L${cx + 2} ${cy - 1} L${cx + 7} ${cy} L${cx + 2} ${cy + 1} L${cx} ${cy + 6} L${cx - 2} ${cy + 1} L${cx - 7} ${cy} L${cx - 2} ${cy - 1} Z" fill="#FFF3C4"/>`;
    }
    for (let i = 0; i < 6; i++) {
      const [cx, cy] = enOvalo(Math.PI * (1.2 + (0.6 * i) / 5), -10);
      const l = 30 + azar() * 40;
      svg += `<circle cx="${cx}" cy="${cy + l}" r="13" fill="#E9C04A" stroke="#9C7416" stroke-width="2.5" opacity="0.95"/><circle cx="${cx}" cy="${cy + l}" r="7" fill="none" stroke="#FFE9A0" stroke-width="1.5"/>`;
    }
  } else if (tema.adorno === "laurel") {
    svg = `<path d="${arco}" fill="none" stroke="#5E7F2E" stroke-width="5" stroke-linecap="round"/>`;
    for (let i = 0; i < 22; i++) {
      const a = Math.PI * (1.13 + (0.74 * i) / 21);
      const [cx, cy] = enOvalo(a);
      const g = angulo(a);
      for (const lado of [-1, 1]) {
        svg += `<g transform="translate(${cx.toFixed(1)},${cy.toFixed(1)}) rotate(${(g + lado * 38).toFixed(1)})"><ellipse cx="0" cy="${lado * -16}" rx="7" ry="17" fill="${lado > 0 ? "#3F8A45" : "#2F7038"}"/><line x1="0" y1="${lado * -3}" x2="0" y2="${lado * -29}" stroke="#9CCB7A" stroke-width="1.5" opacity="0.8"/></g>`;
      }
    }
  } else if (tema.adorno === "rosas") {
    svg = `<path d="${arco}" fill="none" stroke="#3E7A44" stroke-width="5" stroke-linecap="round"/>`;
    for (let i = 0; i < 14; i++) {
      const a = Math.PI * (1.13 + (0.74 * i) / 13);
      const [cx, cy] = enOvalo(a);
      const g = angulo(a);
      for (const lado of [-1, 1]) svg += `<g transform="translate(${cx.toFixed(1)},${cy.toFixed(1)}) rotate(${(g + lado * 45).toFixed(1)})"><ellipse cx="0" cy="${lado * -15}" rx="6" ry="12" fill="#3F8A45"/></g>`;
    }
    for (let i = 0; i < 9; i++) {
      const [cx, cy] = enOvalo(Math.PI * (1.14 + (0.72 * i) / 8), 2);
      const r = i % 2 ? 17 : 22;
      svg += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#C8285A"/><circle cx="${cx}" cy="${cy}" r="${r * 0.72}" fill="#E04B7C"/><path d="M${cx - r * 0.45} ${cy} A${r * 0.45} ${r * 0.45} 0 1 1 ${cx + r * 0.2} ${cy + r * 0.35}" fill="none" stroke="#8E1238" stroke-width="2.5"/><circle cx="${cx}" cy="${cy}" r="${r * 0.22}" fill="#8E1238"/>`;
    }
    for (let i = 0; i < 8; i++) {
      const [cx, cy] = enOvalo(Math.PI * (1.18 + (0.64 * i) / 7), -12);
      const l = 25 + azar() * 60;
      svg += `<ellipse cx="${(cx + (azar() - 0.5) * 30).toFixed(1)}" cy="${(cy + l).toFixed(1)}" rx="7" ry="10" transform="rotate(${Math.round(azar() * 180)} ${cx.toFixed(1)} ${(cy + l).toFixed(1)})" fill="#E8628F" opacity="0.9"/>`;
    }
  } else if (tema.adorno === "plumas") {
    svg = `<path d="${arco}" fill="none" stroke="#C9D8F2" stroke-width="3" stroke-linecap="round" opacity="0.8"/>`;
    for (let i = 0; i < 11; i++) {
      const a = Math.PI * (1.14 + (0.72 * i) / 10);
      const [cx, cy] = enOvalo(a, 6);
      const g = angulo(a) + (i % 2 ? 20 : -20);
      svg += `<g transform="translate(${cx.toFixed(1)},${cy.toFixed(1)}) rotate(${g.toFixed(1)})"><path d="M0 -38 C14 -22 14 14 0 34 C-14 14 -14 -22 0 -38 Z" fill="#EEF4FF" stroke="#9EB8E0" stroke-width="2"/><line x1="0" y1="-34" x2="0" y2="44" stroke="#6F8FC4" stroke-width="2"/>`;
      for (let k = -24; k <= 24; k += 8) svg += `<line x1="0" y1="${k}" x2="${k % 16 ? 10 : -10}" y2="${k - 7}" stroke="#B9CBEA" stroke-width="1.3"/>`;
      svg += `</g>`;
    }
    for (let i = 0; i < 18; i++) {
      const [cx, cy] = enOvalo(Math.PI * (1.12 + (0.76 * i) / 17), -14 - azar() * 40);
      svg += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(1.5 + azar() * 2.5).toFixed(1)}" fill="#DCE9FF" opacity="0.85"/>`;
    }
  } else {
    svg = `<path d="${arco}" fill="none" stroke="#B98A2A" stroke-width="4" stroke-linecap="round"/>`;
    for (let i = 0; i < 26; i++) {
      const a = Math.PI * (1.13 + (0.74 * i) / 25);
      const [cx, cy] = enOvalo(a);
      const g = angulo(a);
      for (const lado of [-1, 1]) {
        svg += `<g transform="translate(${cx.toFixed(1)},${cy.toFixed(1)}) rotate(${(g + lado * 30).toFixed(1)})"><ellipse cx="0" cy="${lado * -12}" rx="6" ry="11" fill="${lado > 0 ? "#E8C25A" : "#D3A73E"}" stroke="#9C7416" stroke-width="1.2"/></g>`;
      }
    }
    for (let i = 0; i < 7; i++) {
      const [cx, cy] = enOvalo(Math.PI * (1.18 + (0.64 * i) / 6), -8);
      svg += `<line x1="${cx}" y1="${cy}" x2="${cx + (azar() - 0.5) * 10}" y2="${cy - 26}" stroke="#E8C25A" stroke-width="2"/>`;
    }
  }
  return svg;
}

/** Marco, corona, chispas, velas, lazo con moño y la cinta de abajo (sin textos). */
function svgAdornos(tema: Tema) {
  let semilla = 7;
  const azar = () => (semilla = (semilla * 9301 + 49297) % 233280) / 233280;
  const enOvalo = (a: number, d = 0) => [W / 2 + (FW / 2 + d) * Math.cos(a), Y0 + FH / 2 + (FH / 2 + d) * Math.sin(a)];
  const miel = corona(tema, enOvalo, azar);
  let chispas = "";
  for (let i = 0; i < 90; i++) chispas += `<circle cx="${30 + azar() * (W - 60)}" cy="${120 + azar() * 1380}" r="${1 + Math.floor(azar() * 3)}" fill="#FFE2A0" opacity="${(0.5 + azar() * 0.5).toFixed(2)}"/>`;
  const vela = (cx: number, base: number, h: number) =>
    `<circle cx="${cx}" cy="${base - h - 40}" r="70" fill="url(#luz)"/><rect x="${cx - 26}" y="${base - h}" width="52" height="${h}" rx="8" fill="${tema.vela}"/>` +
    `<line x1="${cx}" y1="${base - h}" x2="${cx}" y2="${base - h - 16}" stroke="#2a1414" stroke-width="3"/><ellipse cx="${cx}" cy="${base - h - 34}" rx="11" ry="23" fill="#FFD678"/><ellipse cx="${cx}" cy="${base - h - 28}" rx="5" ry="12" fill="#FFFAE1"/>`;
  const lazo = `M${P0[0]} ${P0[1]} Q${P1[0]} ${P1[1]} ${P2[0]} ${P2[1]}`;
  const yLazo = Y0 + 882;
  return Buffer.from(`<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg"><defs>
    <radialGradient id="luz"><stop offset="0" stop-color="#FFBE5A" stop-opacity="0.75"/><stop offset="1" stop-color="#FFBE5A" stop-opacity="0"/></radialGradient></defs>
    <ellipse cx="${W / 2}" cy="${Y0 + FH / 2}" rx="${FW / 2}" ry="${FH / 2}" fill="none" stroke="${ORO}" stroke-width="6"/>
    <ellipse cx="${W / 2}" cy="${Y0 + FH / 2}" rx="${FW / 2 + 18}" ry="${FH / 2 + 18}" fill="none" stroke="${ORO}" stroke-width="2"/>
    <ellipse cx="${W / 2}" cy="${Y0 + FH / 2}" rx="${FW / 2 + 30}" ry="${FH / 2 + 30}" fill="none" stroke="${ORO}" stroke-width="1" opacity="0.7"/>
    ${miel}${chispas}${vela(115, Y0 + 950, 170)}${vela(965, Y0 + 950, 200)}
    <path d="${lazo}" fill="none" stroke="${tema.cinta.sombra}" stroke-width="60" stroke-linecap="round"/>
    <path d="${lazo}" fill="none" stroke="${tema.cinta.base}" stroke-width="50" stroke-linecap="round"/>
    <path d="${lazo}" fill="none" stroke="${tema.cinta.brillo}" stroke-width="3" opacity="0.6" transform="translate(0,-17)"/>
    <g transform="translate(540,${yLazo})">
      <path d="M-6 6 L-70 120 L-48 112 L-36 138 Z" fill="${tema.cinta.puntas}"/><path d="M6 6 L74 116 L50 110 L40 136 Z" fill="${tema.cinta.puntas}"/>
      <path d="M0 0 C-60 -70 -150 -40 -120 20 C-100 60 -40 30 0 0 Z" fill="${tema.cinta.base}" stroke="${tema.cinta.sombra}" stroke-width="4"/>
      <path d="M0 0 C60 -70 150 -40 120 20 C100 60 40 30 0 0 Z" fill="${tema.cinta.base}" stroke="${tema.cinta.sombra}" stroke-width="4"/>
      <path d="M-20 -8 C-55 -35 -95 -25 -95 5" fill="none" stroke="${tema.cinta.brillo}" stroke-width="4" opacity="0.7"/>
      <path d="M20 -8 C55 -35 95 -25 95 5" fill="none" stroke="${tema.cinta.brillo}" stroke-width="4" opacity="0.7"/>
      <ellipse cx="0" cy="2" rx="22" ry="26" fill="${tema.cinta.puntas}" stroke="${tema.cinta.sombra}" stroke-width="3"/>
    </g>
    <path d="M110 1475 L60 1530 L110 1585 L180 1585 L180 1475 Z" fill="${tema.cinta.puntas}"/><path d="M970 1475 L1020 1530 L970 1585 L900 1585 L900 1475 Z" fill="${tema.cinta.puntas}"/>
    <rect x="150" y="1455" width="780" height="110" rx="6" fill="${tema.cinta.base}" stroke="${tema.cinta.sombra}" stroke-width="4"/>
    <line x1="170" y1="1469" x2="910" y2="1469" stroke="#E8B45A" stroke-width="2" opacity="0.8"/><line x1="170" y1="1551" x2="910" y2="1551" stroke="#E8B45A" stroke-width="2" opacity="0.8"/>
    <line x1="380" y1="1620" x2="700" y2="1620" stroke="${ORO}" stroke-width="2"/></svg>`);
}

/** Lo que va escrito en la imagen, ya en el idioma. */
export interface DatosRitual {
  foto: Buffer;
  idioma: Idioma;
  tema: Tema;
  etiqueta: string;
  titulo: string;
  /** Una línea opcional bajo el título (los nombres). */
  subtitulo?: string;
  frase: [string, string];
  cinta: string;
  cita: string;
  pasos: [string, string];
}

export async function imagenRitual(d: DatosRitual): Promise<Buffer> {
  const { tema } = d;
  const mascara = Buffer.from(`<svg width="${FW}" height="${FH}"><ellipse cx="${FW / 2}" cy="${FH / 2}" rx="${FW / 2}" ry="${FH / 2}" fill="#fff"/></svg>`);
  const ovalo = await sharp(d.foto)
    .rotate()
    .resize(FW, FH, { fit: "cover", position: "attention" })
    .modulate({ saturation: 0.9 })
    .composite([{ input: { create: { width: FW, height: FH, channels: 4, background: { r: 255, g: 190, b: 150, alpha: 0.12 } } } }, { input: mascara, blend: "dest-in" }])
    .png()
    .toBuffer();

  const [izq, der] = d.frase;
  const disponible = LARGO / 2 - 125 - 40;
  const centroIzq = 40 + disponible / 2;
  // En árabe la primera mitad va a la derecha del moño.
  const [mitadIzq, mitadDer] = d.idioma === "ar" ? [der, izq] : [izq, der];

  const [etiqueta, titulo, subtitulo, cinta, cita, paso1, paso2, firma, lazoIzq, lazoDer] = await Promise.all([
    ajustado(d.etiqueta, 28, 900, ORO, "sansMedia", d.idioma, d.idioma === "ar" || d.idioma === "hi" ? 0 : 8),
    ajustado(d.titulo, 66, 960, "#FAECDC", "serif", d.idioma),
    d.subtitulo ? ajustado(d.subtitulo, 44, 900, "#F1D99A", "italica", d.idioma) : Promise.resolve(null),
    ajustado(d.cinta, 44, 740, tema.cinta.texto, "italica", d.idioma),
    ajustado(d.cita, 30, 960, "#F0DCC8", "sans", d.idioma),
    ajustado(d.pasos[0], 30, 960, "#F0DCC8", "sans", d.idioma),
    ajustado(d.pasos[1], 30, 960, "#F0DCC8", "sans", d.idioma),
    texto("ARCANA · miarcana.com", 28, ORO, "sansMedia", "es", 4),
    sobreLazo(mitadIzq, centroIzq, disponible, d.idioma, tema.cinta.texto),
    sobreLazo(mitadDer, LARGO - centroIzq, disponible, d.idioma, tema.cinta.texto),
  ]);

  const capas: OverlayOptions[] = [
    { input: ovalo, left: X0, top: Y0 },
    { input: svgAdornos(tema) },
    centrado(etiqueta, 150),
    centrado(titulo, 232),
    ...(subtitulo ? [centrado(subtitulo, 318)] : []),
    ...lazoIzq,
    ...lazoDer,
    centrado(cinta, 1510),
    centrado(cita, 1668),
    centrado(paso1, 1716),
    centrado(paso2, 1762),
    centrado(firma, 1862),
  ];
  return sharp(svgFondo(tema)).composite(capas).jpeg({ quality: 86, mozjpeg: true }).toBuffer();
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

export function imagenEndulzamiento(d: DatosImagen): Promise<Buffer> {
  const t = TEXTOS_ENDULZAMIENTO[d.idioma].imagen;
  return imagenRitual({
    foto: d.foto,
    idioma: d.idioma,
    tema: TEMAS.endulzamiento,
    etiqueta: t.etiqueta,
    titulo: t.titulo,
    subtitulo: d.nombres.filter(Boolean).join(t.y) || undefined,
    frase: t.frases[Math.min(Math.max(d.frase, 0), t.frases.length - 1)],
    cinta: t.cinta[d.intencion],
    cita: t.cita.replace("{fecha}", d.fecha),
    pasos: t.pasos,
  });
}

/** El próximo día de la semana dado (0 domingo … 6 sábado) en la zona horaria de la persona; si es hoy, hoy. */
export function proximoDia(zona: string, diaSemana: number, ahora = new Date()): Date {
  const dia = new Intl.DateTimeFormat("en-US", { timeZone: zona, weekday: "short" }).format(ahora);
  const indice = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(dia);
  const faltan = (diaSemana - (indice < 0 ? ahora.getUTCDay() : indice) + 7) % 7;
  return new Date(ahora.getTime() + faltan * 86_400_000);
}

/** El próximo viernes (día de Venus) en la zona horaria de la persona; si hoy es viernes, hoy. */
export function proximoViernes(zona: string, ahora = new Date()): Date {
  return proximoDia(zona, 5, ahora);
}
