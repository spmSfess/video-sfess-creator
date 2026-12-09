#!/usr/bin/env node
/* Renderiza cuadros JPG de <proyecto>/render/engine.html con varios Chromium en paralelo.
   node render.js <proyecto> [--workers 3] [--from 0 --to 12.5]          -> <proyecto>/frames/%05d.jpg
   node render.js <proyecto> --snaps 0.5,3.2,8 [--snapdir snaps]          -> instantes sueltos para revisar
   Reanudable: salta cuadros que ya existen. Escribe a .tmp y renombra. */
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'), os = require('os');
const a = process.argv.slice(2), proj = path.resolve(a[0]), get = (k, d) => { const i = a.indexOf('--' + k); return i >= 0 ? a[i + 1] : d; };
(async () => {
  // servidor local: con file:// las capturas "contaminan" el canvas y no se puede exportar el cuadro
  const http = require('http'), MIME = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.otf': 'font/otf', '.ttf': 'font/ttf', '.json': 'application/json', '.svg': 'image/svg+xml' };
  const srv = http.createServer((q, r) => { const f = path.join(proj, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(proj) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': MIME[path.extname(f).toLowerCase()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const html = `http://127.0.0.1:${srv.address().port}/render/engine.html`;
  const specTxt = fs.readFileSync(path.join(proj, 'render', 'spec.js'), 'utf8'); const S = JSON.parse(specTxt.slice(12, -1));
  const fps = S.fps || 30, W = S.w, H = S.h;
  const snaps = get('snaps'); let jobs, dir;
  if (snaps) { dir = path.join(proj, get('snapdir', 'snaps')); jobs = snaps.split(',').map(Number).map((t, i) => ({ t, f: path.join(dir, `s${String(i).padStart(2, '0')}_${t.toFixed(2)}.jpg`) })); }
  else { dir = path.join(proj, get('out', 'frames')); const n = Math.ceil(S.duration * fps), f0 = Math.floor(+get('from', 0) * fps), f1 = Math.min(n, Math.ceil(+get('to', S.duration) * fps));
    jobs = []; for (let i = f0; i < f1; i++) jobs.push({ t: i / fps, f: path.join(dir, String(i).padStart(5, '0') + '.jpg') }); }
  fs.mkdirSync(dir, { recursive: true }); jobs = jobs.filter(j => !fs.existsSync(j.f));
  const N = Math.max(1, Math.min(+get('workers', Math.max(2, os.cpus().length - 1)), jobs.length || 1));
  const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
  let done = 0; const t0 = Date.now();
  await Promise.all([...Array(N)].map(async (_, w) => {
    const pg = await browser.newPage({ viewport: { width: W, height: H } });
    pg.on('console', m => { if (m.type() === 'warning' || m.type() === 'error') console.log('[page]', m.text()); });
    pg.on('pageerror', e => console.log('[pageerror]', e.message));
    await pg.goto(html); await pg.evaluate(() => window.READY);
    for (let k = w; k < jobs.length; k += N) {
      const { t, f } = jobs[k];
      const b64 = await pg.evaluate(t => { window.RENDER(t); return document.getElementById('c').toDataURL('image/jpeg', 0.9).slice(23); }, t);
      fs.writeFileSync(f + '.tmp', Buffer.from(b64, 'base64')); fs.renameSync(f + '.tmp', f);
      if (++done % 150 === 0) console.log(`${done}/${jobs.length}  ${(done / ((Date.now() - t0) / 1000)).toFixed(1)} cuadros/s`);
    }
  }));
  await browser.close(); srv.close(); console.log(`listo: ${done} cuadros en ${((Date.now() - t0) / 1000).toFixed(0)} s -> ${dir}`);
})().catch(e => { console.error(e); process.exit(1); });
