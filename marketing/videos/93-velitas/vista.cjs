const { chromium } = require("playwright");
const [html, salida, ...ts] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch({ args: ["--allow-file-access-from-files"] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto("file://" + html); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
  for (const t of ts) { await p.evaluate((x) => window.pintar(x), Number(t)); await p.screenshot({ path: `${salida}-${t}.png` }); }
  await b.close();
})();
