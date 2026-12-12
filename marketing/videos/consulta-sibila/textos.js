// Genera los textos del video (PNG transparentes de 720×1280) con la tipografía de la marca.
// Uso: node textos.js <idioma>   (lee textos-<idioma>.json)
const { chromium } = require('playwright');
const fs = require('fs');

const idioma = process.argv[2] || 'es';
const textos = JSON.parse(fs.readFileSync(`textos-${idioma}.json`, 'utf8'));
const rtl = idioma === 'ar';
const logo = fs.readFileSync('/home/user/arcana/public/marca/logo-arcana.svg', 'utf8');

const fuentes = {
  ar: "@font-face { font-family:'Noto Naskh Arabic'; src:url('file://" + process.cwd() + "/fuentes/fontsource-noto-naskh-arabic-5.3.1/files/noto-naskh-arabic-arabic-700-normal.woff2'); font-weight:700; }",
  hi: "@font-face { font-family:'Noto Serif Devanagari'; src:url('file://" + process.cwd() + "/fuentes/fontsource-noto-serif-devanagari-5.3.1/files/noto-serif-devanagari-devanagari-700-normal.woff2'); font-weight:700; }",
}[idioma] || '';
const familia = { ar: "'Noto Naskh Arabic', ", hi: "'Noto Serif Devanagari', " }[idioma] || '';

const css = fuentes + `
  * { margin:0; box-sizing:border-box; }
  html,body { width:720px; height:1280px; background:transparent; }
  .t { position:absolute; left:40px; right:40px; text-align:center; direction:${rtl ? 'rtl' : 'ltr'};
       font-family: ${familia}'Noto Serif', 'DejaVu Serif', Georgia, serif; color:#fff7e0; font-weight:700;
       text-shadow: 0 2px 6px rgba(0,0,0,.9), 0 0 24px rgba(0,0,0,.6); }
  .arriba { top:150px; font-size:50px; line-height:1.18; }
  .abajo { bottom:150px; font-size:44px; line-height:1.2; }
  .banda { padding:18px 22px; border-radius:22px; background:rgba(11,8,23,.62); }
  .cierre { top:300px; }
  .cierre .logo { width:220px; margin:0 auto 28px; direction:ltr; }
  .cierre p { direction:ltr; }
  .banda { -webkit-box-decoration-break:clone; box-decoration-break:clone; }
  .cierre .logo svg { width:100%; height:auto; }
  .cierre h1 { font-size:56px; line-height:1.15; color:#f1d99a; }
  .cierre p { margin-top:26px; font-size:44px; font-family:'Inter', sans-serif; letter-spacing:.02em; }
`;

(async () => {
  const navegador = await chromium.launch();
  const pag = await navegador.newPage({ viewport: { width: 720, height: 1280 } });
  for (const [nombre, t] of Object.entries(textos)) {
    const cuerpo = nombre === 'cierre'
      ? `<div class="t cierre"><div class="logo">${logo}</div><h1>${t.titulo}</h1><p>miarcana.com</p></div>`
      : `<div class="t ${t.donde}"><span class="banda">${t.texto}</span></div>`;
    await pag.goto('file://' + process.cwd() + '/vacio.html');
    await pag.setContent(`<html><head><style>${css}</style></head><body>${cuerpo}</body></html>`);
    await pag.evaluate(() => document.fonts.ready);
    await pag.screenshot({ path: `txt-${idioma}-${nombre}.png`, omitBackground: true });
  }
  await navegador.close();
})();
