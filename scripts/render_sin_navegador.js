#!/usr/bin/env node
// Renderiza el motor SFESS SIN navegador (sin Chromium ni playwright), con @napi-rs/canvas.
// Sirve cuando el entorno no deja descargar Chromium. Da los mismos cuadros que render.js
// para todo lo que es Canvas 2D (incluida la escena "ide"); los fondos WebGL (shaders)
// caen a un degradado, así que para escenas con shader conviene render.js si se puede.
//
// Una vez:   npm i @napi-rs/canvas        (en la carpeta del repo o en la del proyecto)
// Uso:
//   node scripts/render_sin_navegador.js <proyecto>                       -> todos los cuadros en <proyecto>/frames
//   node scripts/render_sin_navegador.js <proyecto> --from 0 --to 12      -> solo ese tramo (segundos)
//   node scripts/render_sin_navegador.js <proyecto> --snaps 1.5,8,14.2    -> fotos sueltas para revisar
//   opciones: --fps 30  --out frames  --snapdir snaps
// Luego: python3 scripts/sfx.py <proyecto>  y  ffmpeg -framerate 30 -i <proyecto>/frames/%05d.jpg -i <proyecto>/audio/mix.wav ...
const { createCanvas, GlobalFonts, Image } = require('@napi-rs/canvas');
const fs = require('fs'), path = require('path'), vm = require('vm');
const a = process.argv.slice(2), proj = path.resolve(a[0] || '.'), get = (k, d) => { const i = a.indexOf('--' + k); return i >= 0 ? a[i + 1] : d; };
const rd = path.join(proj, 'render'), html = fs.readFileSync(path.join(rd, 'engine.html'), 'utf8');
// fuentes: las mismas familias que declara engine.html
for (const m of html.matchAll(/font-family:"([^"]+)";src:url\("([^"]+)"\)/g)) {
  const f = path.join(rd, m[2]); if (fs.existsSync(f)) GlobalFonts.registerFromPath(f, m[1]);
}
// mismos scripts que carga engine.html, en orden, dentro de un contexto con document/window falsos
const srcs = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
const code = srcs.map(s => fs.readFileSync(path.join(rd, s), 'utf8')).join('\n;\n');
const main = createCanvas(10, 10);
const doc = { getElementById: () => main, createElement: () => createCanvas(10, 10), fonts: { load: async () => [] }, addEventListener() {} };
const sb = { document: doc, Image, console, setTimeout, clearTimeout, Promise, Math, JSON, Date, performance: { now: () => Date.now() },
  devicePixelRatio: 1, addEventListener() {}, requestAnimationFrame: () => 0 };
sb.window = sb; sb.self = sb; vm.createContext(sb);
vm.runInContext(code, sb, { filename: 'engine.js' });
(async () => {
  await sb.READY;
  const fps = +get('fps', (sb.SPEC && sb.SPEC.fps) || 30);
  const snaps = get('snaps'), out = path.join(proj, snaps ? get('snapdir', 'snaps') : get('out', 'frames'));
  fs.mkdirSync(out, { recursive: true });
  const dur = +get('to', (sb.SPEC && sb.SPEC.duration) || 10);
  const jobs = snaps ? snaps.split(',').map(Number).map((t, i) => ({ t, f: path.join(out, `s${String(i).padStart(2, '0')}_${t}.jpg`) }))
    : (() => { const r = []; const f0 = Math.floor(+get('from', 0) * fps), f1 = Math.ceil(dur * fps); for (let i = f0; i < f1; i++) r.push({ t: i / fps, f: path.join(out, String(i).padStart(5, '0') + '.jpg') }); return r; })();
  const t0 = Date.now();
  for (const j of jobs) { sb.RENDER(j.t); fs.writeFileSync(j.f, main.toBuffer('image/jpeg', 90)); }
  console.log('listo', jobs.length, 'cuadros en', ((Date.now() - t0) / 1000).toFixed(1), 's ->', out);
})().catch(e => { console.error(e); process.exit(1); });
