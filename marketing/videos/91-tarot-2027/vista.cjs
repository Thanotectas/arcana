// Vista previa: capturas de tarot.html en algunos segundos. Uso: node vista.cjs '<json>' salida.png t1 t2 …
const { chromium } = require("playwright");
const [json, salida, ...ts] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch({ args: ["--allow-file-access-from-files"] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto("file://" + __dirname + "/tarot.html#" + encodeURIComponent(json));
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
  for (const [k, t] of ts.entries()) { await p.evaluate((t) => window.pintar(t), Number(t)); await p.screenshot({ path: `${salida}-${k}.png` }); }
  await b.close();
})();
