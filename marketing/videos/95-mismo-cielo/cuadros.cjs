// cierre.html cuadro a cuadro (30 fps, JPG) con el lema del idioma.
const { chromium } = require("playwright"); const fs = require("node:fs"); const path = require("node:path");
const [idioma, salida, duracion] = process.argv.slice(2);
const LEMA = { es: "Tu cielo, en tu idioma", ar: "سماؤك، بلغتك", hi: "आपका आसमान, आपकी भाषा में" };
(async () => {
  fs.mkdirSync(salida, { recursive: true });
  const b = await chromium.launch({ args: ["--allow-file-access-from-files"] }); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto("file://" + path.join(__dirname, "cierre.html") + "#" + encodeURIComponent(JSON.stringify({ idioma, lema: LEMA[idioma] })));
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500);
  const fotos = process.env.FOTOS ? process.env.FOTOS.split(",").map(Number) : null;
  const tiempos = fotos ?? Array.from({ length: Math.round(Number(duracion) * 30) }, (_, i) => i / 30);
  for (let i = 0; i < tiempos.length; i++) { await p.evaluate((t) => window.pintar(t), tiempos[i]); await p.screenshot({ path: `${salida}/${String(i).padStart(5, "0")}.jpg`, type: "jpeg", quality: fotos ? 70 : 92 }); }
  await b.close();
})();
