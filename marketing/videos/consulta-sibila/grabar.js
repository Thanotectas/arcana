const { chromium } = require('playwright');
(async () => {
  const l = process.argv[2] && process.argv[2] !== 'es' ? '-' + process.argv[2] : '';
  const navegador = await chromium.launch();
  for (const n of [1, 2]) {
    const ctx = await navegador.newContext({ viewport: { width: 720, height: 1280 }, recordVideo: { dir: `video${n}${l}`, size: { width: 720, height: 1280 } } });
    const pag = await ctx.newPage();
    await pag.goto('file://' + process.cwd() + '/pantallas' + l + '.html');
    await pag.waitForTimeout(800);
    await pag.evaluate((n) => window.escena(n), n);
    await pag.waitForTimeout(n === 1 ? 7000 : 6500);
    await ctx.close();
  }
  await navegador.close();
})();
