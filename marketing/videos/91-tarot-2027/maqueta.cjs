// Maqueta estática del «tarot 2027»: 12 cartas en círculo (una por mes) y la carta del año en el centro.
const { chromium } = require("playwright");
const fs = require("node:fs"), path = require("node:path");
const R = path.resolve(__dirname, "../../..");
const img = (n) => "data:image/webp;base64," + fs.readFileSync(`${R}/public/cartas/arcana/${n}.webp`).toString("base64");
const font = (f) => "file://" + `${R}/src/app/fuentes/${f}`;
const MESES = ["ENE","FEB","MAR","ABR","MAY","JUN","JUL","AGO","SEP","OCT","NOV","DIC"];
const CARTAS = ["el-impulso","la-serena","el-encuentro","el-jardin","el-viajero","la-linterna","el-sol","la-balanza","el-alquimista","la-luna","la-metamorfosis","el-despertar"];
const W = 1080, H = 1350, cx = 540, cy = 745, r = 410, ry = 455, cw = 132, ch = 198;
const cartas = CARTAS.map((c, i) => {
  const a = -Math.PI / 2 + (i * 2 * Math.PI) / 12;
  const x = cx + r * Math.cos(a), y = cy + ry * Math.sin(a);
  const rot = Math.sin(a) > 0.99 ? 0 : Math.cos(a) * 4;
  return `<div class="m" style="left:${x - cw / 2}px;top:${y - ch / 2}px;transform:rotate(${rot}deg)"><img src="${img(c)}"><b>${MESES[i]}</b></div>`;
}).join("");
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:C;src:url(${font("CormorantGaramond-SemiBold.ttf")})}
@font-face{font-family:I;src:url(${font("Inter-SemiBold.ttf")})}
*{margin:0}body{width:${W}px;height:${H}px;overflow:hidden;position:relative;color:#f6ecd6;
background:radial-gradient(ellipse at 50% 56%,#3d1d63 0%,#1d0c33 50%,#0b0516 100%)}
.anillo{position:absolute;left:${cx - r - 20}px;top:${cy - ry - 20}px;width:${2 * r + 40}px;height:${2 * ry + 40}px;border-radius:50%;border:2px solid rgba(241,217,154,.25);box-shadow:0 0 80px rgba(241,217,154,.12) inset}
.m{position:absolute;width:${cw}px;height:${ch}px}
.m img{width:100%;height:100%;border-radius:10px;box-shadow:0 8px 24px rgba(0,0,0,.6),0 0 0 2px rgba(241,217,154,.55)}
.m b{position:absolute;left:-20px;right:-20px;top:-32px;text-align:center;font-family:I;font-size:22px;letter-spacing:.2em;color:#f1d99a}
.centro{position:absolute;left:${cx - 125}px;top:${cy - 188}px;width:250px;height:375px}
.centro img{width:100%;height:100%;border-radius:16px;box-shadow:0 0 70px rgba(241,217,154,.55),0 0 0 3px #f1d99a}
.centro b{position:absolute;left:-40px;right:-40px;top:392px;text-align:center;font-family:I;font-size:22px;letter-spacing:.25em;color:#f1d99a}
.t{position:absolute;top:40px;width:100%;text-align:center}
.t h1{font-family:C;font-size:84px;font-weight:normal;line-height:1}
.t p{font-family:C;font-style:italic;font-size:38px;color:#d9c3f0;margin-top:8px}
.marca{position:absolute;bottom:14px;width:100%;text-align:center;font-family:I;font-size:20px;letter-spacing:.4em;color:#f1d99a;opacity:.8}
</style></head><body>
<div class="t"><h1>Tu tarot de 2027</h1><p>una carta para cada mes · y la del año en el centro</p></div>
<div class="anillo"></div>${cartas}
<div class="centro"><img src="${img("la-estrella")}"><b>CARTA DEL AÑO</b></div>
<div class="marca">ARCANA · SIBILA</div></body></html>`;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: W, height: H } });
  await p.setContent(html, { waitUntil: "load" }); await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: path.join(__dirname, "maqueta.png") }); await b.close();
})();
