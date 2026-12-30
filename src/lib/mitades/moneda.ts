import type { MercadoMitades, Mitad } from "./tipos";

/**
 * La moneda partida: la imagen de «Dos mitades». Cada persona es media moneda de oro; mientras falta la segunda, su hueco
 * queda en sombra. Es un SVG en texto para que la página y las imágenes para compartir dibujen exactamente lo mismo.
 * En árabe la primera mitad va a la derecha.
 */

const GRIETA: [number, number][] = [[204, 0], [204, 44], [188, 92], [214, 138], [184, 186], [212, 232], [190, 282], [210, 322], [200, 362], [200, 400]];
const puntos = (p: [number, number][]) => p.map(([x, y]) => `${x},${y}`).join(" ");
const IZQ = puntos([[0, 0], ...GRIETA, [0, 400]]);
const DER = puntos([[400, 0], ...GRIETA, [400, 400]]);
const LINEA = puntos(GRIETA.slice(1, -1));

const escapar = (t: string) => t.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

/** Disco de oro con cuentas y estrella de ocho puntas, o pétalos en hindi: la cara de quien no tiene signo sino letra o número. */
function disco(idioma: MercadoMitades, id: string) {
  const cuentas = Array.from({ length: 48 }, (_, i) => {
    const g = (i * 7.5 * Math.PI) / 180;
    return `<circle cx="${(200 + 143 * Math.cos(g)).toFixed(1)}" cy="${(200 + 143 * Math.sin(g)).toFixed(1)}" r="2.6" fill="#7a5716" fill-opacity=".55"/>`;
  }).join("");
  const adorno =
    idioma === "hi"
      ? Array.from({ length: 16 }, (_, i) => `<path d="M200 74 C222 98 222 120 200 136 C178 120 178 98 200 74Z" transform="rotate(${i * 22.5} 200 200)" fill="none" stroke="#7a5716" stroke-opacity=".38" stroke-width="2"/>`).join("")
      : `<g fill="none" stroke="#7a5716" stroke-opacity=".4" stroke-width="2.4"><rect x="112" y="112" width="176" height="176"/><rect x="112" y="112" width="176" height="176" transform="rotate(45 200 200)"/><circle cx="200" cy="200" r="88"/></g>`;
  return `<circle cx="200" cy="200" r="158" fill="url(#${id}oro)"/><circle cx="200" cy="200" r="153" fill="none" stroke="#fff3c9" stroke-opacity=".6" stroke-width="2"/><circle cx="200" cy="200" r="133" fill="none" stroke="#7a5716" stroke-opacity=".5" stroke-width="2"/>${cuentas}${adorno}`;
}

const DEVANAGARI = "०१२३४५६७८९";
function relieve(texto: string, x: number, idioma: MercadoMitades) {
  const fuente = idioma === "ar" ? "Noto Naskh Arabic, Geeza Pro, serif" : "Noto Sans Devanagari, Kohinoor Devanagari, sans-serif";
  const t = (dx: number, dy: number, color: string) => `<text x="${x + dx}" y="${(idioma === "ar" ? 222 : 234) + dy}" fill="${color}">${escapar(texto)}</text>`;
  return `<g font-family="${fuente}" font-size="${idioma === "ar" ? 104 : 96}" font-weight="600" text-anchor="middle">${t(2.5, 3, "#fff0bf")}${t(-1.5, -1.5, "#5f420d")}${t(0, 0, "#6d4c11")}</g>`;
}

function cara(m: Mitad, idioma: MercadoMitades, x: number, id: string, imagen: (signo: string) => string) {
  if (m.metodo === "cielo") return `<image href="${imagen(m.planetas.sol)}" x="2.7" y="2.7" width="394.6" height="394.6"/>`;
  return disco(idioma, id) + relieve(m.metodo === "letras" ? m.inicial : DEVANAGARI[m.mulank], x, idioma);
}

export function svgMoneda(d: { a: Mitad | null; b: Mitad | null; idioma: MercadoMitades; imagen: (signo: string) => string; id?: string; estatica?: boolean }) {
  const id = d.id ?? "m";
  const aDerecha = d.idioma === "ar";
  const unida = Boolean(d.a && d.b);
  const clase = (c: string) => (d.estatica ? "" : ` class="${c}"`);
  const mitad = (m: Mitad | null, lado: "izq" | "der") => {
    const x = lado === "izq" ? 122 : 280;
    const clip = `clip-path="url(#${id}${lado})"`;
    if (m) return `<g${clase(unida ? `mitad-${lado}` : "")}><g ${clip}>${cara(m, d.idioma, x, id, d.imagen)}</g></g>`;
    // El hueco de quien falta: sombra, borde punteado y una cerradura.
    return `<g transform="translate(${lado === "izq" ? -9 : 9} 0)"><g ${clip}><circle cx="200" cy="200" r="158" fill="#1b1233"/><circle cx="200" cy="200" r="158" fill="url(#${id}velo)"${clase("mitad-hueco")}/><circle cx="200" cy="200" r="156" fill="none" stroke="#d9b45a" stroke-opacity=".75" stroke-width="2.5" stroke-dasharray="3 9" stroke-linecap="round"/></g><polyline points="${LINEA}" fill="none" stroke="#d9b45a" stroke-opacity=".5" stroke-width="2"/><g fill="#f1d99a" fill-opacity=".9"><circle cx="${x}" cy="190" r="15"/><path d="M${x - 7} 198 L${x + 7} 198 L${x + 12} 230 L${x - 12} 230Z"/></g></g>`;
  };
  const [izq, der] = aDerecha ? [d.b, d.a] : [d.a, d.b];
  const luz = unida
    ? `<g${clase("mitad-luz")}><polyline points="${LINEA}" fill="none" stroke="#fff6d8" stroke-opacity=".35" stroke-width="15" stroke-linejoin="round" filter="url(#${id}brillo)"/><polyline points="${LINEA}" fill="none" stroke="#fff6d8" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/></g>`
    : "";
  return (
    `<defs><clipPath id="${id}izq"><polygon points="${IZQ}"/></clipPath><clipPath id="${id}der"><polygon points="${DER}"/></clipPath>` +
    `<radialGradient id="${id}oro" cx="38%" cy="30%" r="80%"><stop offset="0" stop-color="#fbe7a8"/><stop offset=".45" stop-color="#dcb04b"/><stop offset=".8" stop-color="#b17f24"/><stop offset="1" stop-color="#8a5f17"/></radialGradient>` +
    `<radialGradient id="${id}velo" cx="70%" cy="50%" r="60%"><stop offset="0" stop-color="#8b6cf6" stop-opacity=".55"/><stop offset="1" stop-color="#8b6cf6" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="${id}halo"><stop offset=".55" stop-color="#f1d99a" stop-opacity=".34"/><stop offset="1" stop-color="#f1d99a" stop-opacity="0"/></radialGradient>` +
    `<filter id="${id}brillo" x="-60%" y="-10%" width="220%" height="120%"><feGaussianBlur stdDeviation="7"/></filter></defs>` +
    (unida ? `<circle cx="200" cy="200" r="200" fill="url(#${id}halo)"${clase("mitad-luz")}/>` : "") +
    mitad(izq, "izq") +
    mitad(der, "der") +
    luz
  );
}
