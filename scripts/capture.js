#!/usr/bin/env node
/* Captura real de una página en el navegador + coordenadas de los elementos que la cámara va a enfocar.

  node capture.js --url https://github.com/owner/repo --out caps/repo.png \
     --find titulo=css:strong[itemprop=name] --find estrellas=text:Star --find readme=css:article.markdown-body \
     [--mobile] [--width 1440 --height 900] [--max 6000] [--wait 1500] [--hide css:selector] [--scroll 0] [--ua windows|mac]

  Escribe caps/repo.png (captura de página completa a 2x, o 3x en --mobile) y caps/repo.json:
  { url, url_display, title, vw, vh, dsf, pageH, targets:{nombre:{x,y,w,h}}, meta:{description, h1} }
  Las coordenadas están en píxeles CSS de la página (las usa el motor para encuadrar y resaltar).
*/
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const args = process.argv.slice(2), get = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const all = k => args.reduce((a, v, i) => (v === '--' + k ? a.concat(args[i + 1]) : a), []);
(async () => {
  const url = get('url'), out = get('out', 'caps/page.png'), mobile = args.includes('--mobile');
  const vw = +get('width', mobile ? 390 : 1440), vh = +get('height', mobile ? 844 : 900), dsf = mobile ? 3 : 2, maxH = +get('max', 6000);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
  const ctx = await browser.newContext({ viewport: { width: vw, height: vh }, deviceScaleFactor: dsf, isMobile: mobile, hasTouch: mobile, locale: 'es-MX',
    colorScheme: args.includes('--dark') ? 'dark' : 'light',
    userAgent: get('ua') === 'windows' ? 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36' : get('ua') === 'mac' ? 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36' : mobile ? 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1' : undefined });
  const page = await ctx.newPage();
  const failed = []; page.on('requestfailed', r => failed.push([r.resourceType(), r.url().slice(0, 90)]));
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
  try { await page.waitForLoadState('networkidle', { timeout: 12000 }); } catch (e) {}
  await page.waitForTimeout(+get('wait', 1200));
  // cerrar banners de cookies comunes
  for (const t of ['Accept all', 'Accept', 'Aceptar todo', 'Aceptar', 'Got it', 'Entendido', 'I agree', 'Allow all']) {
    try { const b = page.getByRole('button', { name: t, exact: true }); if (await b.count()) { await b.first().click({ timeout: 1500 }); await page.waitForTimeout(400); break; } } catch (e) {}
  }
  for (const h of all('hide')) { const sel = h.replace(/^css:/, ''); await page.addStyleTag({ content: `${sel}{visibility:hidden!important}` }); }
  // fijar elementos "sticky" para que no se repitan en la captura de página completa
  await page.addStyleTag({ content: '*{scroll-behavior:auto!important} [style*="position: sticky"],header[class*=sticky]{position:relative!important}' });
  // cargar imágenes perezosas
  await page.evaluate(async (maxH) => { for (let y = 0; y < Math.min(document.body.scrollHeight, maxH); y += 700) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 120)); } window.scrollTo(0, 0); }, maxH);
  await page.waitForTimeout(500);
  const pageH = await page.evaluate(() => document.documentElement.scrollHeight);
  const targets = {};
  for (const f of all('find')) {
    const [name, spec] = [f.slice(0, f.indexOf('=')), f.slice(f.indexOf('=') + 1)];
    try {
      const loc = spec.startsWith('text:') ? page.getByText(spec.slice(5), { exact: false }).first() : page.locator(spec.replace(/^css:/, '')).first();
      const bb = await loc.boundingBox({ timeout: 3000 });
      const sy = await page.evaluate(() => window.scrollY);
      if (bb) targets[name] = { x: Math.round(bb.x), y: Math.round(bb.y + sy), w: Math.round(bb.width), h: Math.round(bb.height) };
      else console.warn('sin caja:', name);
    } catch (e) { console.warn('no encontrado:', name, spec); }
  }
  // ¿cargaron los estilos? (si el CSS viene de un host bloqueado, la página sale "en crudo")
  const cssFail = failed.filter(f => f[0] === 'stylesheet');
  if (cssFail.length) console.warn(`AVISO SIN ESTILOS: ${cssFail.length} hojas CSS no cargaron (p. ej. ${cssFail[0][1]}). Revisa la captura; si se ve en crudo, no la uses: pide acceso al host o una captura a la persona.`);
  if (args.includes('--dump')) {
    const els = await page.evaluate((maxH) => [...document.querySelectorAll('h1,h2,h3,button,a,input,textarea,code,pre,[role=tab],img,svg[aria-label],span[class*=count],strong')]
      .map(e => { const r = e.getBoundingClientRect(); return { tag: e.tagName.toLowerCase(), text: (e.innerText || e.value || e.getAttribute('aria-label') || e.getAttribute('placeholder') || e.alt || '').trim().replace(/\s+/g, ' ').slice(0, 70), x: Math.round(r.x), y: Math.round(r.y + scrollY), w: Math.round(r.width), h: Math.round(r.height) }; })
      .filter(e => e.w > 8 && e.h > 8 && e.y < maxH && e.text), maxH);
    fs.writeFileSync(out.replace(/\.png$/, '.elements.json'), JSON.stringify(els, null, 0).replace(/},{/g, '},\n{'));
    console.log(`dump: ${els.length} elementos -> ${out.replace(/\.png$/, '.elements.json')}  (úsalos como --find nombre=css:... o como rect [x,y,w,h] en el spec)`);
  }
  const meta = await page.evaluate(() => ({ title: document.title, description: (document.querySelector('meta[name=description]') || {}).content || '', h1: (document.querySelector('h1') || {}).innerText || '' }));
  await page.screenshot({ path: out, fullPage: true, clip: { x: 0, y: 0, width: vw, height: Math.min(pageH, maxH) } });
  const u = new URL(url);
  const info = { css_ok: !cssFail.length, url, url_display: u.host.replace(/^www\./, '') + (u.pathname === '/' ? '' : u.pathname), title: meta.title, vw, vh, dsf, pageH: Math.min(pageH, maxH), targets, meta, captured: new Date().toISOString() };
  fs.writeFileSync(out.replace(/\.png$/, '.json'), JSON.stringify(info, null, 1));
  console.log(`${out}  ${vw}x${Math.min(pageH, maxH)} @${dsf}x  objetivos: ${Object.keys(targets).join(', ') || '(ninguno)'}`);
  await browser.close();
})().catch(e => { console.error('ERROR captura:', e.message); process.exit(1); });
