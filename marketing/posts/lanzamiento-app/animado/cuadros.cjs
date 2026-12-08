// Dibuja escena.html (lanzamiento de la app) cuadro por cuadro a 30 fps (JPG), con los textos del idioma en el hash.
const { chromium } = require("playwright");
const fs = require("node:fs"); const path = require("node:path");
const [idioma, salida, duracion] = process.argv.slice(2);
const T = JSON.parse(fs.readFileSync(path.join(__dirname, "textos.json"), "utf8"))[idioma];
(async () => {
  fs.mkdirSync(salida, { recursive: true });
  const b = await chromium.launch({ args: ["--allow-file-access-from-files"] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto("file://" + path.join(__dirname, "escena.html") + "#" + encodeURIComponent(JSON.stringify({ ...T, idioma })));
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(500);
  const n = Math.round(Number(duracion) * 30);
  for (let i = 0; i < n; i++) {
    await p.evaluate((t) => window.pintar(t), i / 30);
    await p.screenshot({ path: `${salida}/${String(i).padStart(5, "0")}.jpg`, type: "jpeg", quality: 92 });
  }
  await b.close();
})();
