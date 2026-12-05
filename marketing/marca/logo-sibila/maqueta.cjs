// Maquetas de foto de perfil: el aro y la estrella del logo de Arcana con el rostro de Sibila.
const { chromium } = require("playwright");
const fs = require("node:fs"), path = require("node:path");
const R = path.resolve(__dirname, "../../..");
const foto = "data:image/jpeg;base64," + fs.readFileSync(`${R}/public/marca/sibila/sibila-real-45.jpg`).toString("base64");
const fuente = (f) => "file://" + `${R}/src/app/fuentes/${f}`;
const marcas = Array.from({ length: 12 }, (_, i) => `<line x1="256" y1="14" x2="256" y2="${i % 3 ? 30 : 40}" transform="rotate(${i * 30} 256 256)"/>`).join("");
const estrella = (cx, cy, r) => `<path d="M${cx} ${cy - r} L${cx + r * 0.16} ${cy - r * 0.16} L${cx + r} ${cy} L${cx + r * 0.16} ${cy + r * 0.16} L${cx} ${cy + r} L${cx - r * 0.16} ${cy + r * 0.16} L${cx - r} ${cy} L${cx - r * 0.16} ${cy - r * 0.16}Z" fill="url(#oro)" filter="url(#brillo)"/>`;
const defs = `<defs><linearGradient id="oro" x1="0.15" y1="0.1" x2="0.85" y2="0.9"><stop offset="0" stop-color="#fff6d6"/><stop offset="0.45" stop-color="#ffd25e"/><stop offset="1" stop-color="#c98f1c"/></linearGradient>
<filter id="brillo"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<radialGradient id="fondo" cx="50%" cy="42%" r="70%"><stop offset="0" stop-color="#4a2a96"/><stop offset="0.55" stop-color="#1e1145"/><stop offset="1" stop-color="#0b0716"/></radialGradient>
<path id="arco" d="M 76 300 A 184 184 0 0 0 436 300"/></defs>`;
const aro = `<circle cx="256" cy="256" r="236" fill="none" stroke="url(#oro)" stroke-width="16"/><circle cx="256" cy="256" r="214" fill="none" stroke="#f1d99a" stroke-opacity=".45" stroke-width="2"/><g stroke="url(#oro)" stroke-width="5" stroke-linecap="round">${marcas}</g>`;
const V = {
  // A · rostro dentro del aro, estrella del logo arriba, sobre el aro.
  A: `<svg viewBox="0 0 512 512">${defs}<circle cx="256" cy="256" r="236" fill="url(#fondo)"/><clipPath id="c"><circle cx="256" cy="256" r="226"/></clipPath>
      <image href="${foto}" x="36" y="20" width="440" height="440" clip-path="url(#c)" preserveAspectRatio="xMidYMid slice"/>${aro}${estrella(256, 22, 34)}</svg>`,
  // B · rostro más cerrado (la estrella de su frente en el centro del logo) + ARCANA en arco abajo.
  B: `<svg viewBox="0 0 512 512">${defs}<circle cx="256" cy="256" r="236" fill="url(#fondo)"/><clipPath id="c2"><circle cx="256" cy="256" r="226"/></clipPath>
      <image href="${foto}" x="-64" y="-90" width="640" height="640" clip-path="url(#c2)" preserveAspectRatio="xMidYMid slice"/>
      <rect x="0" y="330" width="512" height="200" fill="url(#fondo)" opacity="0" />${aro}
      <circle cx="256" cy="256" r="226" fill="none" stroke="#0b0716" stroke-opacity=".0"/>
      <path d="M 40 330 A 226 226 0 0 0 472 330 L 472 512 L 40 512 Z" fill="#0b0716" fill-opacity=".55" clip-path="url(#c2)"/>
      <text font-family="I" font-size="34" letter-spacing="14" fill="#f1d99a" text-anchor="middle"><textPath href="#arco" startOffset="50%">ARCANA</textPath></text></svg>`,
  // C · el logo tal cual (aro + estrella grande) con Sibila tenue detrás: más marca que rostro.
  C: `<svg viewBox="0 0 512 512">${defs}<circle cx="256" cy="256" r="236" fill="url(#fondo)"/><clipPath id="c3"><circle cx="256" cy="256" r="226"/></clipPath>
      <image href="${foto}" x="36" y="20" width="440" height="440" clip-path="url(#c3)" opacity=".55" preserveAspectRatio="xMidYMid slice"/>
      <circle cx="256" cy="256" r="226" fill="#2a1450" fill-opacity=".35"/>${aro}${estrella(256, 256, 120)}</svg>`,
};
const html = `<!doctype html><html><head><meta charset="utf-8"><style>@font-face{font-family:I;src:url(${fuente("Inter-SemiBold.ttf")})}
body{margin:0;background:#f4f1ec;font-family:I;width:1500px;padding:40px;box-sizing:border-box}
.fila{display:flex;gap:40px;justify-content:center}.v{text-align:center}.v h2{font-size:40px;color:#2a1450;margin:0 0 16px}
.v .g{width:440px;height:440px}.v .p{display:flex;gap:24px;align-items:center;justify-content:center;margin-top:24px}
.v .m{width:110px;height:110px}.v .s{width:40px;height:40px}.v small{color:#555;font-size:20px}
svg{width:100%;height:100%}</style></head><body><div class="fila">
${Object.entries(V).map(([k, s]) => `<div class="v"><h2>${k}</h2><div class="g">${s}</div><div class="p"><div class="m">${s}</div><div class="s">${s}</div><small>tamaño perfil · tamaño comentario</small></div></div>`).join("")}
</div></body></html>`;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1500, height: 700 } });
  await p.setContent(html, { waitUntil: "load" }); await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: path.join(__dirname, "maquetas.png"), fullPage: true }); await b.close();
})();
