// Tarjeta de respuesta «tu nombre en حساب الجُمَّل» (1080x1920, para historias y respuestas).
// Uso: node tarjeta.mjs "فاطمة" ["محمد" …]  → salidas/<nombre>.png
// El cálculo replica src/lib/abjad/calculo.ts (valores mashriqíes, ة=ه, ى=ي, hamzas=ا, ؤ=و, ئ=ي; vocales cortas no cuentan).
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
import { mkdirSync, readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const AQUI = dirname(fileURLToPath(import.meta.url));
const FOTO = "data:image/jpeg;base64," + readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), "sibila.jpg")).toString("base64");
const FUENTES = pathToFileURL(resolve(AQUI, "../../../src/app/fuentes")).href;
const LETRAS = "ابجدهوزحطيكلمنسعفصقرشتثخذضظغ";
const VALORES = [1,2,3,4,5,6,7,8,9,10,20,30,40,50,60,70,80,90,100,200,300,400,500,600,700,800,900,1000];
const EQUIV = { "ة":"ه","ى":"ي","أ":"ا","إ":"ا","آ":"ا","ٱ":"ا","ء":"ا","ؤ":"و","ئ":"ي","پ":"ب","چ":"ج","ژ":"ز","گ":"ك","ک":"ك","ی":"ي","ڤ":"ف","ۀ":"ه","ھ":"ه" };
const ELEMENTOS = ["النار", "الهواء", "الماء", "التراب"];
const COLOR_EL = ["#ff8a5b", "#9fd3ff", "#6fb6ff", "#c9a46a"];
const RAICES = [
  ["البدايات", "روحُ المبادرة… تبدأ حيث يتردّد الآخرون."],
  ["الانسجام", "قلبٌ يجمع… تُجيد الإصغاء وصنع السلام."],
  ["الإبداع", "خيالٌ لا يهدأ… كلماتك تُلهم من حولك."],
  ["الاستقرار", "جذورٌ ثابتة… يعتمد عليك من يحبّك."],
  ["الحرية", "روحٌ تعشق الترحال… التغيير يمنحك الحياة."],
  ["الحب والمسؤولية", "قلبٌ يحتضن… تعطي الحب وتحمي من تحب."],
  ["الحكمة", "عينٌ ترى ما وراء الظاهر… تبحث دائمًا عن المعنى."],
  ["القوة والإنجاز", "إرادةٌ صلبة… تحوّل الأحلام إلى واقع."],
  ["الكرم", "روحٌ واسعة… تعطي بلا حساب."],
];

export function calcular(nombre) {
  const letras = [];
  for (const c of nombre.normalize("NFC")) {
    const base = LETRAS.includes(c) ? c : EQUIV[c];
    if (!base) continue;
    const i = LETRAS.indexOf(base);
    letras.push({ escrita: c, valor: VALORES[i], el: i % 4 });
  }
  const total = letras.reduce((s, l) => s + l.valor, 0);
  const pasos = [total];
  while (pasos.at(-1) > 9) pasos.push(String(pasos.at(-1)).split("").reduce((s, d) => s + +d, 0));
  const cuenta = [0, 0, 0, 0];
  letras.forEach((l) => cuenta[l.el]++);
  const max = Math.max(...cuenta);
  return { letras, total, pasos, raiz: pasos.at(-1), dominantes: cuenta.map((n, i) => (n === max ? i : -1)).filter((i) => i >= 0) };
}

function html(nombre, r) {
  const [titulo, frase] = RAICES[r.raiz - 1];
  const chips = r.letras.map((l) => `<div class="chip"><b style="color:${COLOR_EL[l.el]}">${l.escrita}</b><span>${l.valor}</span></div>`).join("");
  const estrellas = Array.from({ length: 140 }, (_, i) => {
    const x = (i * 7919) % 1080, y = (i * 104729) % 1920, s = 1 + (i % 3);
    return `<i style="left:${x}px;top:${y}px;width:${s}px;height:${s}px;opacity:${0.25 + (i % 5) / 8}"></i>`;
  }).join("");
  const el = r.dominantes.map((i) => `<span style="color:${COLOR_EL[i]}">${ELEMENTOS[i]}</span>`).join(" · ");
  const marcas = Array.from({ length: 72 }, (_, i) => `<line x1="450" y1="12" x2="450" y2="${i % 6 ? 30 : 48}" transform="rotate(${i * 5} 450 450)"/>`).join("");
  return `<!doctype html><html dir="rtl"><head><meta charset="utf-8"><style>
@font-face{font-family:Naskh;src:url(${FUENTES}/NotoNaskhArabic-SemiBold.ttf)}
@font-face{font-family:Corm;src:url(${FUENTES}/CormorantGaramond-SemiBold.ttf)}
@font-face{font-family:Inter;src:url(${FUENTES}/Inter-SemiBold.ttf)}
*{margin:0;box-sizing:border-box}
body{width:1080px;height:1920px;overflow:hidden;font-family:Naskh;color:#f6ecd6;
 background:radial-gradient(ellipse at 50% 38%,#4a2470 0%,#26103f 45%,#0e0619 100%);position:relative}
i{position:absolute;background:#fff;border-radius:50%}
.anillo{position:absolute;left:90px;top:300px;width:900px;height:900px;opacity:.22}
.anillo circle,.anillo line{stroke:#f1d99a;fill:none;stroke-width:2}
.col{position:absolute;inset:230px 0 320px 0;display:flex;flex-direction:column;align-items:center;justify-content:space-between}
.top{text-align:center}
.marca{font-family:Inter;letter-spacing:.5em;font-size:34px;color:#f1d99a;direction:ltr}
.sub{font-size:40px;color:#d9c3f0;margin-top:10px}
.nombre{text-align:center;font-size:180px;line-height:1.15;color:#fff;text-shadow:0 0 40px rgba(241,217,154,.45)}
.valor{text-align:center;margin-top:-30px}
.valor .n{font-family:Corm;font-size:220px;line-height:1;color:#f1d99a;direction:ltr;text-shadow:0 0 50px rgba(241,217,154,.5)}
.valor .l{font-size:40px;color:#d9c3f0;margin-top:-6px}
.chips{width:100%;display:flex;justify-content:center;gap:18px;flex-wrap:wrap;padding:0 60px}
.chip{background:rgba(255,255,255,.07);border:1px solid rgba(241,217,154,.35);border-radius:22px;padding:10px 22px;text-align:center;min-width:92px}
.chip b{display:block;font-size:64px;line-height:1.2}
.chip span{font-family:Inter;font-size:28px;color:#e8dcc4;direction:ltr;display:block}
.raiz{width:920px;text-align:center;background:rgba(14,6,25,.55);border:1px solid rgba(241,217,154,.4);border-radius:36px;padding:34px 40px}
.raiz h2{font-size:56px;color:#f1d99a;font-weight:normal}
.raiz p{font-size:44px;margin-top:10px;line-height:1.5}
.raiz .el{font-size:36px;margin-top:14px;color:#d9c3f0}
.pie{display:flex;align-items:center;justify-content:center;gap:28px}
.pie img{width:130px;height:130px;border-radius:50%;object-fit:cover;object-position:50% 25%;border:3px solid #f1d99a}
.pie .t{font-size:42px;line-height:1.4}
.pie .u{font-family:Inter;font-size:30px;color:#f1d99a;direction:ltr;text-align:right;letter-spacing:.04em}
</style></head><body>${estrellas}
<svg class="anillo" viewBox="0 0 900 900"><circle cx="450" cy="450" r="440"/><circle cx="450" cy="450" r="380"/>${marcas}</svg>
<div class="col"><div class="top"><div class="marca">ARCANA</div><div class="sub">اسمك في حساب الجُمَّل</div></div>
<div class="nombre">${nombre}</div>
<div class="valor"><div class="n">${r.total}</div><div class="l">قيمة اسمك · الجذر ${r.raiz}</div></div>
<div class="chips">${chips}</div>
<div class="raiz"><h2>${titulo}</h2><p>${frase}</p><div class="el">عنصر حروفك الغالب: ${el}</div></div>
<div class="pie"><img src="${FOTO}"><div><div class="t">اكتب اسمك في التعليقات ✦</div><div class="u">miarcana.com/ar/abjad</div></div></div></div>
</body></html>`;
}

const nombres = process.argv.slice(2);
if (!nombres.length) { console.error('Uso: node tarjeta.mjs "فاطمة" …'); process.exit(1); }
mkdirSync(resolve(AQUI, "salidas"), { recursive: true });
const nav = await chromium.launch();
const pag = await nav.newPage({ viewport: { width: 1080, height: 1920 } });
for (const n of nombres) {
  const r = calcular(n);
  if (!r.total) { console.log(`${n}: sin letras árabes, se omite`); continue; }
  await pag.setContent(html(n, r), { waitUntil: "load" });
  await pag.evaluate(() => document.fonts.ready);
  const out = resolve(AQUI, "salidas", `${n}.png`);
  await pag.screenshot({ path: out });
  console.log(`${n} = ${r.total} (raíz ${r.raiz}) → ${out}`);
}
await nav.close();
