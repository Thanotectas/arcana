// Captura las pantallas reales de miarcana.com en hindi (celular 390×844 a 3×) para los reels 76.
const { chromium } = require("playwright");
const OUT = __dirname + "/pantallas";
const BASE = "https://miarcana.com/hi";
async function limpiar(p) {
  await p.addStyleTag({ content: "nextjs-portal{display:none!important}" });
  await p.evaluate(() => {
    try { localStorage.setItem("arcana_medicion", "no"); } catch {}
    for (const el of document.querySelectorAll("body *")) {
      const cs = getComputedStyle(el);
      if (cs.position === "fixed" && el.tagName !== "HEADER" && !el.closest("header")) el.style.display = "none";
    }
  });
}
async function formulario(p, prefijo) {
  await p.goto(`${BASE}/${prefijo}`, { waitUntil: "networkidle" });
  await p.waitForTimeout(4000); await limpiar(p);
  await p.screenshot({ path: `${OUT}/${prefijo}-1.png` });
  await p.evaluate(() => { const el = document.querySelector("#ved-fecha"); window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 230); });
  await p.waitForTimeout(400);
  await p.fill("#ved-fecha", "1994-08-17"); await p.fill("#ved-hora", "06:40");
  await p.screenshot({ path: `${OUT}/${prefijo}-2.png` });
  await p.fill("#ved-lugar", ""); await p.locator("#ved-lugar").pressSequentially("Jaipur", { delay: 80 });
  await p.waitForSelector("ul li button", { timeout: 40000 }); await p.waitForTimeout(600);
  await p.evaluate(() => { const el = document.querySelector("#ved-lugar"); window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 330); }); await p.waitForTimeout(400);
  await p.screenshot({ path: `${OUT}/${prefijo}-3.png` });
  await p.click("ul li button");
  await p.click("button[type=submit]");
  await p.waitForSelector("[aria-live=polite]", { timeout: 60000 }); await p.waitForTimeout(2500); await limpiar(p);
  await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(800);
  await p.screenshot({ path: `${OUT}/${prefijo}-4.png`, fullPage: true });
  // Dónde quedó el botón de enviar (para el dedo animado).
}
(async () => {
  const b = await chromium.launch(process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY } } : {});
  const c = await b.newContext({ ignoreHTTPSErrors: true, viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, locale: "hi-IN", timezoneId: "Asia/Kolkata" });
  await c.addInitScript(() => { try { localStorage.setItem("arcana_medicion", "no"); } catch {} });
  const p = await c.newPage();
  await formulario(p, "manglik");
  await formulario(p, "sade-sati");
  await p.goto(`${BASE}/rashifal`, { waitUntil: "networkidle" }); await p.waitForTimeout(1500); await limpiar(p);
  await p.screenshot({ path: `${OUT}/rashifal-1.png` });
  await p.evaluate(() => { const el = document.querySelector('a[href*="/rashifal/simha"]'); window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 330); }); await p.waitForTimeout(400);
  await p.screenshot({ path: `${OUT}/rashifal-2.png` });
  await p.goto(`${BASE}/rashifal/simha`, { waitUntil: "networkidle" }); await p.waitForTimeout(4000); await limpiar(p);
  await p.screenshot({ path: `${OUT}/rashifal-4.png`, fullPage: true });
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
