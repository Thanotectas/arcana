// escena.html cuadro a cuadro (30 fps, JPG) para una edición e idioma de «Elige una carta».
const { chromium } = require("playwright");
const fs = require("node:fs"); const path = require("node:path");
const [edicion, idioma, salida, duracion] = process.argv.slice(2);
const E = JSON.parse(fs.readFileSync(path.join(__dirname, "ediciones.json"), "utf8")).find((e) => e.id === edicion);
const ACENTO = { amor: "rgba(236,92,140,.38)", dinero: "rgba(217,180,90,.36)", solsticio: "rgba(90,140,246,.38)", deseo: "rgba(139,108,246,.42)", dejar: "rgba(120,90,200,.36)", "mensaje-2027": "rgba(255,200,110,.36)" };
const UI = {
  es: { eti: "SIBILA TE ELIGE UNA", cta: "Comenta 1, 2 o 3", cta2: "y Sibila te revela tu carta" },
  ar: { eti: "اختر بقلبك", cta: "اكتب ١ أو ٢ أو ٣", cta2: "وستكشف لك سيبيلا ورقتك" },
  hi: { eti: "दिल से चुनें", cta: "कमेंट करें 1, 2 या 3", cta2: "सिबिला बताएगी आपका कार्ड" },
  en: { eti: "SIBILA PICKS ONE FOR YOU", cta: "Comment 1, 2 or 3", cta2: "and Sibila reveals your card" },
  tr: { eti: "KALBİNLE SEÇ", cta: "1, 2 ya da 3 yaz", cta2: "Sibila kartını açıklasın" },
};
const [tit, eti] = E.titulo[idioma].split(" · ");
const T = { idioma, acento: ACENTO[edicion], eti: idioma === "es" || idioma === "en" ? eti.toUpperCase() : idioma === "tr" ? eti.toLocaleUpperCase("tr") : eti, tit, cta: UI[idioma].cta, cta2: UI[idioma].cta2 };
(async () => {
  fs.mkdirSync(salida, { recursive: true });
  const b = await chromium.launch({ args: ["--allow-file-access-from-files"] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto("file://" + path.join(__dirname, "escena.html") + "#" + encodeURIComponent(JSON.stringify(T)));
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(500);
  const fotos = process.env.FOTOS ? process.env.FOTOS.split(",").map(Number) : null;
  const tiempos = fotos ?? Array.from({ length: Math.round(Number(duracion) * 30) }, (_, i) => i / 30);
  for (let i = 0; i < tiempos.length; i++) {
    await p.evaluate((t) => window.pintar(t), tiempos[i]);
    await p.screenshot({ path: `${salida}/${String(i).padStart(5, "0")}.jpg`, type: "jpeg", quality: fotos ? 70 : 92 });
  }
  await b.close();
})();
