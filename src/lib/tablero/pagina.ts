/**
 * La página del tablero (/tablero): HTML, estilos y código en un solo archivo, sin librerías. Pide /api/tablero cada
 * 15 segundos mientras está a la vista. Todo lo que llega se escribe como texto (esc), nunca como HTML.
 */
const CSS = `
:root{color-scheme:light dark;--fondo:light-dark(#fff,#120d20);--tinta:light-dark(#1b1430,#f1edf9);--suave:light-dark(#625b75,#aba3bf);--linea:light-dark(#e6e2ee,#2c2440);--pista:light-dark(#f0edf6,#221a36);
--banda:#36246f;--banda2:#4a3691;--acento:#ffd35c;--s1:light-dark(#5f45d6,#9a83f5);--s2:light-dark(#d97a00,#d18a14);--bien:light-dark(#0a6b2c,#66cf8a);--vivo:light-dark(#0a7a33,#4fcf7d)}
body[data-marca=sinvueltas]{--fondo:light-dark(#fff,#0d1226);--tinta:light-dark(#121a3a,#eef0fa);--suave:light-dark(#565f80,#a3abc8);--linea:light-dark(#e1e5f1,#232b4d);--pista:light-dark(#eceffa,#1a2142);--banda:#2236a8;--banda2:#3449c4;--acento:#ffd84d;--s1:light-dark(#3a55dc,#7d92f5)}
*{box-sizing:border-box;min-width:0}
html,body{height:100%}
body{margin:0;background:var(--fondo);color:var(--tinta);font:16px/1.5 Inter,system-ui,-apple-system,"Segoe UI",sans-serif;overflow-x:clip;-webkit-text-size-adjust:100%}
h1,h2,.num,.marcas button{font-family:Outfit,Inter,system-ui,sans-serif}
button{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer;-webkit-tap-highlight-color:transparent}
:focus-visible{outline:3px solid var(--acento);outline-offset:2px;border-radius:8px}
main :focus-visible{outline-color:var(--s1)}
.dentro{max-width:1120px;margin:0 auto;padding-inline:max(18px,env(safe-area-inset-left,0px))}
header{background:var(--banda);color:#fff;padding:max(14px,env(safe-area-inset-top,0px)) 0 26px;transition:background .25s}
.arriba{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
.marcas{display:flex;gap:18px}
.marcas button{min-height:44px;font-size:20px;font-weight:600;opacity:.62;border-bottom:3px solid transparent}
.marcas [aria-pressed=true]{opacity:1;border-color:var(--acento)}
.pulso{display:flex;align-items:center;gap:9px;font-size:14px}
.pulso i{width:9px;height:9px;border-radius:50%;background:#5ff09a;animation:p 2s infinite}
.pulso[data-e=nada] i{background:rgba(255,255,255,.5);animation:none}
.pulso[data-e=mal] i{background:#ffb35c;animation:none}
@keyframes p{0%{box-shadow:0 0 0 0 rgba(95,240,154,.6)}70%,100%{box-shadow:0 0 0 9px rgba(95,240,154,0)}}
h1{font-size:clamp(27px,7.2vw,44px);line-height:1.1;font-weight:600;margin:14px 0 18px;max-width:24ch;text-wrap:balance}
.seg{display:inline-flex;gap:4px;padding:4px;border-radius:14px;background:var(--banda2)}
.seg button{min-height:40px;padding:0 15px;border-radius:10px;font-weight:500;font-size:15px}
.seg [aria-pressed=true]{background:#fff;color:#1b1430}
.kpis{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:18px 0 20px}
.kpi{text-align:left;padding:12px 14px 13px;border-radius:16px;background:var(--banda2);display:flex;flex-direction:column;justify-content:flex-start;align-items:flex-start;min-height:112px}
.kpi[aria-pressed=true]{background:#fff;color:#1b1430}
.kpi b{display:block;font-weight:500;font-size:14px}
.kpi .num{display:block;font-size:36px;line-height:1.12;font-weight:600;margin:3px 0 2px}
.kpi .num.no{font-size:22px;line-height:1.85;opacity:.8}
.kpi small{display:block;font-size:13px;line-height:1.35;opacity:.86}
.kpi.cambio .num{animation:c 1.4s}
@keyframes c{0%,60%{color:var(--acento)}}
.leer{display:flex;justify-content:space-between;gap:12px;font-size:14px;min-height:22px;flex-wrap:wrap}
.leer strong{font-weight:600}
.clave{display:flex;gap:14px;opacity:.92}.clave span{display:flex;align-items:center;gap:6px}
.clave i{width:11px;height:11px;border-radius:3px;background:var(--acento)}.clave i.ant{height:3px;border-radius:2px;background:#fff}
.graf{position:relative;height:clamp(150px,24vw,220px);margin-top:12px;touch-action:pan-y}
.graf .tope{position:absolute;inset:0 0 auto;border-top:1px solid rgba(255,255,255,.24);font-size:13px;color:rgba(255,255,255,.85);line-height:20px}
.cols{position:absolute;inset:22px 0 0;display:flex;align-items:stretch;gap:2px;border-bottom:1px solid rgba(255,255,255,.55)}
.cols div{flex:1;position:relative;display:flex;align-items:flex-end;justify-content:center}
.cols b{display:block;width:100%;max-width:24px;background:var(--acento);border-radius:4px 4px 0 0}
.cols u{position:absolute;left:50%;width:100%;max-width:24px;transform:translateX(-50%);height:2px;background:#fff;box-shadow:0 0 0 1px var(--banda)}
.cols .sel{background:rgba(255,255,255,.16);border-radius:4px 4px 0 0}
.eje{display:flex;justify-content:space-between;font-size:13px;opacity:.85;margin-top:6px}
details{margin-top:14px;font-size:14px}summary{cursor:pointer;min-height:32px;display:inline-flex;align-items:center;text-decoration:underline;text-underline-offset:3px}
.tabla{overflow-x:auto;max-height:260px}
table{border-collapse:collapse;width:100%;font-size:14px;font-variant-numeric:tabular-nums}
th{font-weight:500;text-align:right;color:var(--suave);padding:6px 0 6px 10px;font-size:13px}th:first-child,td:first-child{text-align:left;padding-left:0}
td{text-align:right;padding:9px 0 9px 10px;border-top:1px solid var(--linea)}
header th{color:rgba(255,255,255,.85)}header td{border-color:rgba(255,255,255,.2)}
main{padding:30px 0 60px}
.rej{display:grid;gap:40px 56px}
h2{font-size:23px;line-height:1.2;font-weight:600;margin:0 0 4px}
.nota{color:var(--suave);font-size:14px;margin:0 0 14px;max-width:62ch}
.pie{margin:14px 0 0}
main .seg{background:var(--pista);margin:4px 0 12px;display:flex}
main .seg button{flex:1;padding:0 8px}
main .seg [aria-pressed=true]{background:var(--s1);color:light-dark(#fff,#120d20)}
.fila{padding:9px 0 10px}
.fila p{margin:0 0 6px;display:flex;justify-content:space-between;gap:14px;font-size:15px}
.fila p span:first-child{overflow-wrap:anywhere}
.fila p .v{font-weight:600;font-variant-numeric:tabular-nums;flex:none}
.barra{height:10px;background:var(--pista);border-radius:0 4px 4px 0;display:flex;gap:2px}
.barra i{display:block;height:100%;background:var(--s1);border-radius:0 4px 4px 0}
.barra i.dos{background:var(--s2)}.barra i:not(:last-child){border-radius:0}
.ley{display:flex;gap:16px;font-size:14px;color:var(--suave);margin:0 0 6px}.ley span{display:flex;align-items:center;gap:6px}.ley i{width:11px;height:11px;border-radius:3px;background:var(--s1)}.ley i.dos{background:var(--s2)}
.mas{min-height:44px;font-weight:600;color:var(--s1)}
.v small,.gris{color:var(--suave);font-weight:400}
.tres{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));border-top:1px solid var(--linea);margin-top:12px}
.tres div{padding:14px 12px 4px 0}.tres div+div{padding-left:12px;border-left:1px solid var(--linea)}
.tres .num{font-size:32px;line-height:1.1;font-weight:600;display:block}.tres span{font-size:14px;line-height:1.35;display:block}
.sub{font-size:16px;font-weight:600;margin:24px 0 2px;font-family:inherit}
.sube{color:var(--bien);font-weight:600}
ul{list-style:none;margin:8px 0 0;padding:0}
li{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 14px;padding:11px 0;border-top:1px solid var(--linea);font-size:15px}
li em{font-style:normal;font-weight:600;font-size:14px;display:flex;align-items:center;gap:7px;justify-self:end}
li em::before{content:"";width:9px;height:9px;border-radius:50%;background:var(--vivo)}
li[data-r=diario] em::before{background:none;border:2px solid var(--suave)}li[data-r=nada] em::before{background:none;border-radius:0;height:2px;background:var(--suave)}
li small{color:var(--suave);font-size:13px;line-height:1.4}li small:last-child{justify-self:end;text-align:right}
.vacio{padding:18px 0;border-block:1px solid var(--linea);max-width:62ch}
@media(min-width:720px){.kpis{grid-template-columns:repeat(4,minmax(0,1fr))}}
@media(min-width:900px){.rej{grid-template-columns:repeat(2,minmax(0,1fr))}.ancho{grid-column:1/-1}.ancho ul{columns:2;column-gap:56px}.ancho li{break-inside:avoid}}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
`;

const JS = String.raw`
{
const MARCAS = JSON.parse(document.getElementById('marcas').textContent);
const PER = { hoy: 'Hoy', '7d': '7 días', '30d': '30 días' };
const COMP = { hoy: 'ayer a esta hora', '7d': 'los 7 días anteriores', '30d': 'los 30 días anteriores' };
const KPI = [['visitas', 'Visitas nuevas', ['visita nueva', 'visitas nuevas']], ['interacciones', 'Interacciones', ['interacción', 'interacciones']], ['cuentas', 'Cuentas nuevas', ['cuenta nueva', 'cuentas nuevas']], ['ventas', 'Ventas', ['venta', 'ventas']]];
const RED = { instagram: 'Instagram', facebook: 'Facebook', youtube: 'YouTube', tiktok: 'TikTok', telegram: 'Telegram', linkedin: 'LinkedIn', google: 'Google', bing: 'Bing', whatsapp: 'WhatsApp', x: 'X', correo: 'Correo', directo: 'Directo o sin dato', chatgpt: 'ChatGPT', pinterest: 'Pinterest', chat: 'Chat del sitio' };
const IDI = { ar: 'árabe', hi: 'hindi', tr: 'turco', en: 'inglés' };
const $ = (id) => document.getElementById(id);
const esc = (v) => String(v).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
const nf = new Intl.NumberFormat('es-CO');
const n = (v) => nf.format(v);
const TZ = 'America/Bogota';
const fHora = new Intl.DateTimeFormat('es-CO', { timeZone: TZ, hour: 'numeric', minute: '2-digit', hour12: true });
const fDia = new Intl.DateTimeFormat('es-CO', { timeZone: TZ, day: 'numeric', month: 'short' });
const fDiaL = new Intl.DateTimeFormat('es-CO', { timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long' });
const fClave = new Intl.DateTimeFormat('en-CA', { timeZone: TZ });
let paises; try { paises = new Intl.DisplayNames(['es'], { type: 'region' }); } catch { paises = null; }
const pais = (c) => { if (!c || c === '??') return 'Sin dato'; try { return paises.of(c); } catch { return c; } };
const hora = (i) => { const h = i % 24; return (h % 12 || 12) + (h < 12 ? ' a. m.' : ' p. m.'); };
const punto = (t) => t.endsWith('.') ? t : t + '.';
const cuando = (iso) => { if (!iso) return ''; const d = new Date(iso), k = fClave.format(d); if (k === fClave.format(new Date())) return fHora.format(d); if (k === fClave.format(new Date(Date.now() - 864e5))) return 'ayer, ' + fHora.format(d); return fDia.format(d) + ', ' + fHora.format(d); };
const dinero = (m) => m.map((x) => x.moneda + ' ' + new Intl.NumberFormat('es-CO', { minimumFractionDigits: x.valor % 1 ? 2 : 0, maximumFractionDigits: 2 }).format(x.valor)).join(' + ');
const guarda = (k, v) => { try { localStorage.setItem('tablero_' + k, v); } catch {} };
const lee = (k) => { try { return localStorage.getItem('tablero_' + k); } catch { return null; } };

const est = { marca: MARCAS.some((m) => m.id === lee('marca')) ? lee('marca') : MARCAS[0].id, per: PER[lee('per')] ? lee('per') : 'hoy', kpi: 'visitas', lista: null, todo: false, sel: null, tabla: false };
const datos = {};
let pedido = 0, ultimaVez = 0, fallo = false, antes = {};
const llave = () => est.marca + ':' + est.per;

const cuandoHoy = (iso) => (fClave.format(new Date(iso)) === fClave.format(new Date()) ? 'hoy, ' : '') + cuando(iso);
const sinContar = (l, s, j) => !!s.desde && j + 1 < l.tramos.length && l.tramos[j + 1] <= s.desde;
function delta(s) {
  if (s.desde) return 'Se cuenta desde ' + cuandoHoy(s.desde);
  if (s.previo === null) return 'Sin periodo anterior completo';
  const d = s.total - s.previo;
  if (!d) return 'Igual que ' + COMP[est.per];
  return (d > 0 ? '+' : '−') + n(Math.abs(d)) + ' que ' + COMP[est.per];
}
function frase(l) {
  const partes = [];
  for (const k of [KPI[0], KPI[1]]) { const s = l[k[0]]; if (s && !(s.desde && est.per !== 'hoy')) partes.push(n(s.total) + ' ' + k[2][s.total === 1 ? 0 : 1]); }
  const v = l.ventas ? (l.ventas.total ? n(l.ventas.total) + ' ' + KPI[3][2][l.ventas.total === 1 ? 0 : 1] : 'ninguna venta') : '';
  if (v) partes.push(v);
  if (!partes.length) return 'Sin datos todavía';
  const t = partes.length > 1 ? partes.slice(0, -1).join(', ') + ' y ' + partes[partes.length - 1] : partes[0];
  return (est.per === 'hoy' ? 'Hoy van ' : 'En ' + PER[est.per] + ': ') + t;
}
const segm = (grupo, ops, act) => '<div class="seg" role="group">' + ops.map(([k, t]) => '<button type="button" data-' + grupo + '="' + k + '" aria-pressed="' + (k === act) + '">' + esc(t) + '</button>').join('') + '</div>';

function etiqueta(l, i) { return l.tramo === 'hora' ? hora(i) : fDiaL.format(new Date(l.tramos[i])); }
function grafica(l) {
  const s = l[est.kpi], k = KPI.find((x) => x[0] === est.kpi);
  if (!s) return '<p class="leer"><strong>' + esc(k[1]) + ': sin datos</strong></p>';
  const max = Math.max(1, ...s.valores, ...(s.previos || []));
  const ahora = l.tramo === 'hora' ? Math.floor((Date.parse(l.leido) - Date.parse(l.tramos[0])) / 36e5) : l.tramos.length - 1;
  const i = est.sel;
  const antesTxt = est.per === 'hoy' ? 'ayer' : 'periodo anterior';
  const lectura = i === null ? '<strong>' + esc(k[1]) + (l.tramo === 'hora' ? ' por hora' : ' por día') + '</strong>'
    : '<strong>' + esc(etiqueta(l, i)) + ': ' + (i > ahora ? 'aún no llega' : sinContar(l, s, i) ? 'sin datos' : n(s.valores[i])) + (s.previos ? ' (' + antesTxt + ': ' + n(s.previos[i]) + ')' : '') + '</strong>';
  const cols = s.valores.map((v, j) => '<div' + (j === i ? ' class="sel"' : '') + '>' + (v ? '<b style="height:' + (100 * v / max) + '%"></b>' : '') + (s.previos && s.previos[j] ? '<u style="bottom:' + (100 * s.previos[j] / max) + '%"></u>' : '') + '</div>').join('');
  const m = l.tramos.length;
  const eje = l.tramo === 'hora' ? ['12 a. m.', '6 a. m.', '12 m.', '6 p. m.', '11 p. m.'] : [0, Math.floor(m / 2), m - 1].map((j) => fDia.format(new Date(l.tramos[j])));
  return '<div class="leer"><span aria-live="polite">' + lectura + '</span><span class="clave"><span><i></i>' + (est.per === 'hoy' ? 'Hoy' : 'Este periodo') + '</span>' + (s.previos ? '<span><i class="ant"></i>' + (est.per === 'hoy' ? 'Ayer' : 'El anterior') + '</span>' : '') + '</span></div>'
    + '<div class="graf" id="graf" tabindex="0" role="img" aria-label="' + esc(k[1] + ': ' + n(s.total) + '. Máximo ' + n(max) + '. Usa las flechas para leer cada barra.') + '"><div class="tope">' + n(max) + '</div><div class="cols">' + cols + '</div></div>'
    + '<div class="eje">' + eje.map((e) => '<span>' + esc(e) + '</span>').join('') + '</div>'
    + '<details id="det"' + (est.tabla ? ' open' : '') + '><summary>Ver en tabla</summary><div class="tabla"><table><tr><th>' + (l.tramo === 'hora' ? 'Hora' : 'Día') + '</th><th>' + (est.per === 'hoy' ? 'Hoy' : 'Ahora') + '</th>' + (s.previos ? '<th>' + (est.per === 'hoy' ? 'Ayer' : 'Antes') + '</th>' : '') + '</tr>'
    + s.valores.map((v, j) => j > ahora ? '' : '<tr><td>' + esc(etiqueta(l, j)) + '</td><td>' + (sinContar(l, s, j) ? 'sin datos' : n(v)) + '</td>' + (s.previos ? '<td>' + n(s.previos[j]) + '</td>' : '') + '</tr>').join('') + '</table></div></details>';
}
function kpis(l) {
  return '<div class="kpis">' + KPI.map(([k, t]) => {
    const s = l && l[k];
    const camb = s && antes[llave() + k] !== undefined && antes[llave() + k] !== s.total;
    if (s) antes[llave() + k] = s.total;
    return '<button type="button" class="kpi' + (camb ? ' cambio' : '') + '" data-kpi="' + k + '" aria-pressed="' + (est.kpi === k) + '"><b>' + t + '</b>' + (s ? '<span class="num">' + n(s.total) + '</span><small>' + (k === 'ventas' && s.montos.length ? esc(dinero(s.montos)) : esc(delta(s))) + '</small>' : '<span class="num no">Sin datos</span><small></small>') + '</button>';
  }).join('') + '</div>';
}
const fila = (t, v, partes, max) => '<div class="fila"><p><span>' + esc(t) + '</span><span class="v">' + v + '</span></p><div class="barra">' + partes.map(([x, c]) => x ? '<i class="' + c + '" style="width:max(3px,' + (100 * x / max) + '%)"></i>' : '').join('') + '</div></div>';

function secPaginas(l) {
  if (!l.vistas && !l.entradas) return '<section><h2>Visitas por página</h2><p class="vacio">Sin datos: el sitio todavía no cuenta sus visitas.</p></section>';
  const ops = [...(l.vistas ? [['paginas', 'Abiertas']] : []), ...(l.entradas ? [['entradas', 'Entrada']] : []), ['origenes', 'Origen'], ['paises', 'Países']];
  // Se abre en las páginas abiertas; si el contador es más nuevo que el periodo y las entradas sí lo cubren, en las entradas.
  const auto = !l.vistas || (l.vistas.desde && l.entradas && l.visitas && !l.visitas.desde) ? 'entradas' : 'paginas';
  const lista = ops.some(([k]) => k === est.lista) ? est.lista : auto;
  const f = l[lista], nom = lista === 'paises' ? pais : lista === 'origenes' ? (c) => RED[c] || c : (c) => c === '/' ? '/ (portada)' : c;
  const max = Math.max(1, ...f.map((x) => x.n)), ver = est.todo ? f : f.slice(0, 7);
  const nota = lista === 'paginas' ? punto('Todas las páginas que se abrieron' + (l.vistas.desde ? ', contadas desde ' + cuandoHoy(l.vistas.desde) : ''))
    : lista === 'entradas' ? 'La página por la que entró cada visitante nuevo.' : 'De cada visitante nuevo.';
  return '<section><h2>Visitas por página</h2><p class="nota">' + nota + '</p>' + segm('lista', ops, lista) + (ver.length ? ver.map((x) => fila(nom(x.clave), n(x.n), [[x.n, '']], max)).join('') : '<p class="vacio">Todavía no hay visitas en este periodo.</p>')
    + (f.length > 7 ? '<button type="button" class="mas" data-todo>' + (est.todo ? 'Ver menos' : 'Ver las ' + f.length) + '</button>' : '')
    + (l.posiblesRobots ? '<p class="nota pie">' + n(l.posiblesRobots) + ' de las ' + n(l.visitas.total) + ' visitas nuevas llegaron de EE. UU., Suecia o Irlanda, desde donde casi nadie crea cuenta. Pueden ser robots de las redes.</p>' : '') + '</section>';
}
function secRedes(l) {
  const max = Math.max(1, ...l.redes.map((r) => (r.comentarios || 0) + (r.mensajes || 0)));
  const filas = l.redes.map((r) => {
    const nada = r.comentarios === null && r.mensajes === null, t = (r.comentarios || 0) + (r.mensajes || 0);
    return fila((RED[r.red] || r.red) + (r.ritmo === 'diario' ? ' (no es al momento)' : ''), nada ? '<small>sin datos</small>' : n(t), nada ? [] : [[r.comentarios, ''], [r.mensajes, 'dos']], max);
  }).join('');
  let h = '<section><h2>Interacciones por red</h2><p class="nota">Los comentarios y mensajes que llegaron.</p><p class="ley"><span><i></i>Comentarios</span><span><i class="dos"></i>Mensajes</span></p>' + filas;
  if (l.reacciones) {
    h += '<h3 class="sub">Me gusta de lo publicado</h3>';
    h += l.reacciones.length ? '<p class="nota">Se lee una vez al día. Última lectura: ' + esc(punto(cuando(l.reacciones.reduce((u, r) => r.leido > u ? r.leido : u, '')))) + '</p><table><tr><th>Red</th><th>Publicaciones</th><th>Me gusta</th><th>Compartidos</th></tr>' + l.reacciones.map((r) => '<tr><td>' + esc(RED[r.red] || r.red) + '</td><td>' + n(r.publicaciones) + '</td><td>' + n(r.meGusta) + '</td><td>' + (r.compartidos === null ? '<span class="gris">sin datos</span>' : n(r.compartidos)) + '</td></tr>').join('') + '</table>'
      : '<p class="nota">Lo de este periodo aún no se ha leído: pasa una vez al día.</p>';
  }
  return h + '</section>';
}
function secVenta(l) {
  let h = '<section><h2>Camino a la venta</h2><p class="nota">Cuántos dieron cada paso ' + (est.per === 'hoy' ? 'hoy' : 'en ' + PER[est.per]) + '.</p>' + l.embudo.map((x) => fila(x.clave, n(x.n), [[x.n, '']], Math.max(1, ...l.embudo.map((y) => y.n)))).join('');
  if (l.ventas) h += '<div class="tres"><div><span class="num">' + n(l.ventas.total) + '</span><span>Pagadas</span><span class="gris">' + esc(dinero(l.ventas.montos)) + '</span></div><div><span class="num">' + n(l.ventas.pendientes) + '</span><span>Abiertas sin pagar</span><span class="gris">' + esc(dinero(l.ventas.montosPendientes)) + '</span></div>' + (l.ventas.regalos === null ? '' : '<div><span class="num">' + n(l.ventas.regalos) + '</span><span>Regalos de créditos</span><span class="gris">no son ventas</span></div>') + '</div>';
  return h + '</section>';
}
function secSeguidores(l) {
  if (!l.seguidores || !l.seguidores.length) return '';
  const nom = (c) => { const [r, i] = c.split('-'); return (RED[r] || r) + (i ? ' (' + (IDI[i] || i) + ')' : ''); };
  return '<section><h2>Seguidores</h2><p class="nota">Se lee una vez al día. Última lectura: ' + esc(punto(cuando(l.seguidores.reduce((u, s) => s.leido > u ? s.leido : u, '')))) + '</p><table><tr><th>Cuenta</th><th>Seguidores</th><th>Cambio</th></tr>' + l.seguidores.map((s) => '<tr><td>' + esc(nom(s.cuenta)) + '</td><td>' + n(s.n) + '</td><td>' + (s.cambio === null ? '<span class="gris">sin datos</span>' : s.cambio > 0 ? '<span class="sube">+' + n(s.cambio) + '</span>' : s.cambio < 0 ? '−' + n(-s.cambio) : '0') + '</td></tr>').join('') + '</table></section>';
}
function secFuentes(l) {
  return '<section class="ancho"><h2>Qué tan al día está cada dato</h2><ul>' + l.fuentes.map((f) => '<li data-r="' + esc(f.ritmo) + '"><span>' + esc(f.dato) + '</span><em>' + esc(f.cada) + '</em><small>' + esc(f.nota || '') + '</small><small>' + (f.ultimo ? 'Último: ' + esc(cuando(f.ultimo)) : '') + '</small></li>').join('') + '</ul></section>';
}
function pintar() {
  document.body.dataset.marca = est.marca;
  document.querySelector('meta[name=theme-color]').content = getComputedStyle(document.body).getPropertyValue('--banda').trim();
  $('marcasb').innerHTML = MARCAS.map((m) => '<button type="button" data-marca="' + esc(m.id) + '" aria-pressed="' + (m.id === est.marca) + '">' + esc(m.nombre) + '</button>').join('');
  $('per').innerHTML = segm('per', Object.entries(PER), est.per);
  const d = datos[llave()];
  if (!d) { $('titulo').textContent = fallo ? 'No se pudo leer. Lo intento de nuevo.' : 'Leyendo los datos…'; $('cuerpo').innerHTML = kpis(null).replace(/Sin datos/g, '…'); $('main').innerHTML = ''; return; }
  if (!d.ok) {
    $('titulo').textContent = 'Sin datos todavía'; $('cuerpo').innerHTML = kpis(null);
    $('main').innerHTML = '<div class="dentro"><h2>' + (d.pendiente ? 'Falta conectar esta marca' : 'No hubo respuesta') + '</h2><p class="vacio">' + esc(d.motivo) + (d.pendiente ? ' La conexión ya está escrita y falta activarla. Cuando entregue sus totales, esta página se llena sola.' : ' Lo intento de nuevo en un minuto.') + '</p></div>';
    return;
  }
  const l = d.lectura, foco = document.activeElement && document.activeElement.id === 'graf';
  $('titulo').textContent = frase(l);
  $('cuerpo').innerHTML = kpis(l) + '<div id="caja">' + grafica(l) + '</div>';
  $('main').innerHTML = '<div class="dentro rej">' + secPaginas(l) + secRedes(l) + secVenta(l) + secSeguidores(l) + secFuentes(l) + '</div>';
  if (foco) $('graf').focus({ preventScroll: true });
}
function reloj() {
  const p = $('pulso'), s = Math.round((Date.now() - ultimaVez) / 1000);
  const sin = datos[llave()] && !datos[llave()].ok;
  p.dataset.e = fallo ? 'mal' : sin ? 'nada' : 'bien';
  $('hace').textContent = !ultimaVez ? 'Conectando' : sin && !fallo ? 'Sin conectar' : fallo ? 'Sin conexión, datos de las ' + fHora.format(new Date(ultimaVez)) : s < 60 ? 'Leído hace ' + s + ' s' : 'Leído a las ' + fHora.format(new Date(ultimaVez));
}
async function leer() {
  const k = llave(), id = ++pedido;
  try {
    const r = await fetch('/api/tablero?marca=' + encodeURIComponent(est.marca) + '&periodo=' + est.per, { cache: 'no-store', signal: AbortSignal.timeout(25000) });
    if (!r.ok) throw new Error(r.status);
    datos[k] = await r.json(); fallo = false; ultimaVez = datos[k].ok ? Date.parse(datos[k].lectura.leido) : Date.now();
    if (ultimaVez > Date.now()) ultimaVez = Date.now();
  } catch { if (id === pedido) fallo = true; }
  if (id === pedido || k === llave()) { pintar(); reloj(); }
}
function mover(i) { const d = datos[llave()]; if (!d || !d.ok) return; const m = d.lectura.tramos.length; est.sel = i === null ? null : Math.max(0, Math.min(m - 1, i)); $('caja').innerHTML = grafica(d.lectura); }
document.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  const x = b.dataset;
  if (x.marca) { est.marca = x.marca; est.sel = null; est.todo = false; guarda('marca', x.marca); pintar(); leer(); }
  else if (x.per) { est.per = x.per; est.sel = null; guarda('per', x.per); pintar(); leer(); }
  else if (x.kpi) { est.kpi = x.kpi; est.sel = null; pintar(); const q = document.querySelector('[data-kpi="' + x.kpi + '"]'); if (q) q.focus({ preventScroll: true }); }
  else if (x.lista) { est.lista = x.lista; est.todo = false; pintar(); }
  else if ('todo' in x) { est.todo = !est.todo; pintar(); }
});
document.addEventListener('toggle', (e) => { if (e.target.id === 'det') est.tabla = e.target.open; }, true);
const apuntar = (e) => { const g = e.target.closest && e.target.closest('#graf'); if (!g) return; const d = datos[llave()], c = g.getBoundingClientRect(); const i = Math.floor((e.clientX - c.left) / c.width * d.lectura.tramos.length); if (i !== est.sel) { const f = document.activeElement === g; mover(i); if (f) $('graf').focus({ preventScroll: true }); } };
document.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') apuntar(e); });
document.addEventListener('pointerdown', apuntar);
document.addEventListener('keydown', (e) => { if (e.target.id !== 'graf') return; const p = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!p) return; e.preventDefault(); mover(est.sel === null ? (p > 0 ? 0 : 999) : est.sel + p); $('graf').focus({ preventScroll: true }); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) leer(); });
setInterval(() => { if (!document.hidden) leer(); }, 15000);
setInterval(reloj, 1000);
pintar(); leer();
}
`;

export function paginaTablero(marcas: { id: string; nombre: string }[]) {
  const json = JSON.stringify(marcas).replace(/</g, "\\u003c");
  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Tablero en vivo</title>
<meta name="robots" content="noindex,nofollow">
<meta name="theme-color" content="#36246f">
<meta name="mobile-web-app-capable" content="yes">
<link rel="icon" href="/marca/icono-192.png">
<link rel="apple-touch-icon" href="/marca/icono-192.png">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Outfit:wght@500;600&display=swap">
<style>${CSS}</style>
</head>
<body data-marca="${marcas[0]?.id ?? ""}">
<header><div class="dentro">
<div class="arriba"><div class="marcas" id="marcasb" role="group" aria-label="Marca"></div><div class="pulso" id="pulso"><i></i><span id="hace">Conectando</span></div></div>
<h1 id="titulo">Leyendo los datos…</h1>
<div id="per"></div>
<div id="cuerpo"></div>
</div></header>
<main id="main"></main>
<noscript>Este tablero necesita JavaScript.</noscript>
<script type="application/json" id="marcas">${json}</script>
<script>${JS}</script>
</body>
</html>`;
}
