const { chromium } = require("playwright");
const fs = require("fs");
(async () => {
  const svg = fs.readFileSync(process.argv[2], "utf8");
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 320, height: 80 }, deviceScaleFactor: 3 });
  await p.setContent(`<html><body style="margin:0;background:transparent">${svg}</body></html>`);
  await p.waitForTimeout(300);
  await p.screenshot({ path: process.argv[3], omitBackground: true, clip: { x: 0, y: 0, width: 320, height: 80 } });
  await b.close();
})();
