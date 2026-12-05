// Foto de perfil oficial (versión A): Sibila dentro del aro dorado de Arcana, con la estrella del logo arriba.
// Uso: node perfil.cjs → perfil-sibila-1080.png (transparente) y perfil-sibila-1080.jpg (fondo morado), más tamaños por red.
const { chromium } = require("playwright");
const fs = require("node:fs"), path = require("node:path");
const R = path.resolve(__dirname, "../../..");
const foto = "data:image/jpeg;base64," + fs.readFileSync(`${R}/public/marca/sibila/sibila-real-45.jpg`).toString("base64");
const marcas = Array.from({ length: 12 }, (_, i) => i === 0 ? "" : `<line x1="256" y1="24" x2="256" y2="${i % 3 ? 37 : 41}" transform="rotate(${i * 30} 256 256)"/>`).join("");
const r = 26, cx = 256, cy = 32;
const estrella = `<path d="M${cx} ${cy - r} L${cx + r * 0.17} ${cy - r * 0.17} L${cx + r} ${cy} L${cx + r * 0.17} ${cy + r * 0.17} L${cx} ${cy + r} L${cx - r * 0.17} ${cy + r * 0.17} L${cx - r} ${cy} L${cx - r * 0.17} ${cy - r * 0.17}Z" fill="url(#oro2)" stroke="#a8761a" stroke-width="1.2" filter="url(#brillo)"/>`;
const svg = (fondo) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="1080" height="1080"><defs>
<linearGradient id="oro" x1="0" y1="0" x2="512" y2="512" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff6d6"/><stop offset="0.45" stop-color="#ffd25e"/><stop offset="1" stop-color="#c98f1c"/></linearGradient>
<linearGradient id="oro2" x1="0.2" y1="0" x2="0.8" y2="1"><stop offset="0" stop-color="#fffbe8"/><stop offset="0.5" stop-color="#ffd25e"/><stop offset="1" stop-color="#d59a22"/></linearGradient>
<filter id="brillo" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<radialGradient id="fondo" cx="50%" cy="42%" r="70%"><stop offset="0" stop-color="#4a2a96"/><stop offset="0.55" stop-color="#1e1145"/><stop offset="1" stop-color="#0b0716"/></radialGradient>
<radialGradient id="vineta" cx="50%" cy="48%" r="52%"><stop offset="0.72" stop-color="#0b0716" stop-opacity="0"/><stop offset="1" stop-color="#0b0716" stop-opacity=".55"/></radialGradient>
<clipPath id="c"><circle cx="256" cy="256" r="219"/></clipPath></defs>
${fondo ? `<rect width="512" height="512" fill="#0b0716"/>` : ""}
<circle cx="256" cy="256" r="230" fill="url(#fondo)"/>
<image href="${foto}" x="40" y="34" width="432" height="432" clip-path="url(#c)" preserveAspectRatio="xMidYMid slice"/>
<circle cx="256" cy="256" r="219" fill="url(#vineta)"/>
<circle cx="256" cy="256" r="225" fill="none" stroke="url(#oro)" stroke-width="15"/>
<circle cx="256" cy="256" r="216" fill="none" stroke="#f1d99a" stroke-opacity=".6" stroke-width="1.6"/>
<g stroke="#9a6a14" stroke-width="3.2" stroke-linecap="round">${marcas}</g>
${estrella}</svg>`;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1080 } });
  for (const [nombre, fondo] of [["perfil-sibila-1080.png", false], ["perfil-sibila-1080-fondo.png", true]]) {
    await p.setContent(`<html><body style="margin:0;background:transparent">${svg(fondo)}</body></html>`, { waitUntil: "load" });
    await p.screenshot({ path: path.join(__dirname, nombre), omitBackground: !fondo, clip: { x: 0, y: 0, width: 1080, height: 1080 } });
  }
  await b.close();
})();
