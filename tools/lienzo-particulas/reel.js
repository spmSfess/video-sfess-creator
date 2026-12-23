// Motor de tomas para videos verticales (1080×1920) sin navegador: fondo de seda, partículas que se transforman
// entre tomas, ventanas reales (navegador, editor o propias), títulos, subtítulos y eventos de sonido para sfx.py.
//
//   const R = require('.../tools/lienzo-particulas/reel.js');
//   const r = R.crear({ words, end: 41.5, root: '/ruta/proyecto/', images: { caja: 'caps/caja.png' } });
//   r.shot(0, { form: maskF(...), bg: { dim: .5 } });                     // toma de partículas
//   r.shot(4.1, { win: (lt, t) => ({ x, y, w, h, img: r.IM.caja, url }) });  // toma con ventana (se arma desde partículas)
//   r.title(0.2, 2.6, 'Tu negocio no necesita\notro *empleado*');
//   r.sound(r.at('clon'), 'burst');                                          // sonido de beUI (assets/sonidos/beui)
//   r.run();   // node main.js --snaps 1,2 | --from 0 --to 300 | --events
//
// Cada cuadro es función pura del tiempo: se puede renderizar en varios procesos por rangos de cuadros.
const { createCanvas, loadImage } = require('@napi-rs/canvas');
const fs = require('fs'), path = require('path');
const L = require('./lib.js'), U = require('./ui.js');
const { deskDraw } = require('./code.js');
const { makeBG } = require('./bg.js');
const { W, H, N, clamp, lerp, hash, eio, lin, mkF, layerF } = L;

function crear(o) {
  const FPS = o.fps || 30, END = o.end, ROOT = o.root.endsWith('/') ? o.root : o.root + '/';
  const words = o.words, groups = U.makeGroups(words), IM = {};
  const nrm = w => w.replace(/[¿?¡!,.:;…"“”]/g, '').toLowerCase();
  const at = (w, k = 0) => { const m = words.filter(x => nrm(x.v) === nrm(w)); if (!m.length) throw new Error('no está en la voz: ' + w); return (m[k] || m[0]).s; };
  const atE = (w, k = 0) => { const m = words.filter(x => nrm(x.v) === nrm(w)); return (m[k] || m[0]).e; };
  const S = [], TT = [], SND = [], TYP = [];
  const shot = (t0, s) => { S.push({ t0, morph: .6, ...s }); S.sort((a, b) => a.t0 - b.t0); S.forEach((x, i) => x.t1 = S[i + 1] ? S[i + 1].t0 : END); };
  const title = (a, b, txt, opt = {}) => TT.push({ a, b, txt, opt });
  const sound = (t, name, g = 1) => SND.push([+t.toFixed(3), name, g]);
  const typing = (a, b, cps = 16) => TYP.push([+a.toFixed(3), +b.toFixed(3), cps]);

  const main = createCanvas(W, H), mc = main.getContext('2d');
  const pts = createCanvas(W, H), pc = pts.getContext('2d');
  const glow = createCanvas(W / 2, H / 2), gc = glow.getContext('2d');
  const winA = createCanvas(W, H), winB = createCanvas(W, H);
  const bg = makeBG(W, H, 8);
  const FA = mkF(), FB = mkF(), FO = mkF();
  const box = st => { const all = [st, ...(st.extra || [])]; const x0 = Math.min(...all.map(s => s.x)), y0 = Math.min(...all.map(s => s.y)), x1 = Math.max(...all.map(s => s.x + s.w)), y1 = Math.max(...all.map(s => s.y + s.h)); return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }; };
  function drawWins(c, st, t) { c.clearRect(0, 0, W, H); [st, ...(st.extra || [])].forEach(s => U.windowDraw(c, { ...s, a: 1 }, t)); }
  function evalShot(k, t, F, cv) {
    const s = S[k], lt = t - s.t0;
    if (s.win) { const st = s.win(lt, t); drawWins(cv.getContext('2d'), st, t); const b = box(st);
      layerF(() => ({ cv, x: b.x, y: b.y, w: b.w, h: b.h, a: (1 - st.a) * .62 }))(t, lt, F, 0, N); return st; }
    s.form(t, lt, F, 0, N); return null;
  }
  function titles(c, t) {
    TT.forEach(({ a, b, txt, opt }) => { if (t < a || t > b) return; U.titleDraw(c, txt, t - a, opt.hold ? 99 : b - a, opt); });
  }
  function frame(t) {
    const k = Math.max(0, S.findIndex(s => t >= s.t0 && t < s.t1)), s = S[k], lt = t - s.t0;
    const pv = S[k - 1], mp = pv ? eio(lin(lt, 0, .9)) : 1, bga = s.bg || {}, bgb = (pv && pv.bg) || bga;
    bg(mc, t, { dim: lerp(bgb.dim ?? .5, bga.dim ?? .5, mp), red: lerp(bgb.red ?? 0, bga.red ?? 0, mp), hue: lerp(bgb.hue ?? 0, bga.hue ?? 0, mp) });
    const vg = mc.createRadialGradient(540, 930, 100, 540, 930, 900); vg.addColorStop(0, 'rgba(4,5,12,.55)'); vg.addColorStop(1, 'rgba(4,5,12,.2)'); mc.fillStyle = vg; mc.fillRect(0, 0, W, H);
    const stCur = evalShot(k, t, FA, winA);
    let F = FA;
    if (pv && s.morph > 0 && lt < s.morph) {
      evalShot(k - 1, s.t0 - 1e-4, FB, winB); const u = lt / s.morph;
      for (let i = 0; i < N; i++) {
        const d = hash(i * 3.1) * .42, p = eio(clamp((u - d) / .58)), sw = Math.sin(p * Math.PI) * (hash(i * 7.7) - .5) * 260;
        const dx = FA.X[i] - FB.X[i], dy = FA.Y[i] - FB.Y[i], dl = Math.hypot(dx, dy) || 1;
        FO.X[i] = lerp(FB.X[i], FA.X[i], p) - dy / dl * sw; FO.Y[i] = lerp(FB.Y[i], FA.Y[i], p) + dx / dl * sw;
        FO.R[i] = lerp(FB.R[i], FA.R[i], p); FO.G[i] = lerp(FB.G[i], FA.G[i], p); FO.B[i] = lerp(FB.B[i], FA.B[i], p);
        FO.S[i] = lerp(FB.S[i], FA.S[i], p) * (1 + .5 * Math.sin(p * Math.PI)); FO.A[i] = lerp(FB.A[i], FA.A[i], p);
      }
      F = FO;
    }
    if (s.under) s.under(mc, t, lt);
    pc.clearRect(0, 0, W, H); pc.globalCompositeOperation = 'lighter';
    for (let i = 0; i < N; i++) { const a = F.A[i]; if (a < .01) continue; const sz = Math.max(1, F.S[i]); pc.fillStyle = `rgba(${F.R[i] | 0},${F.G[i] | 0},${F.B[i] | 0},${a > 1 ? 1 : a.toFixed(3)})`;
      if (sz > 6) { pc.beginPath(); pc.arc(F.X[i], F.Y[i], sz / 2, 0, 6.283); pc.fill(); } else pc.fillRect(F.X[i] - sz / 2, F.Y[i] - sz / 2, sz, sz); }
    gc.clearRect(0, 0, W / 2, H / 2); gc.filter = 'blur(9px)'; gc.drawImage(pts, 0, 0, W / 2, H / 2); gc.filter = 'none';
    mc.save(); mc.globalCompositeOperation = 'lighter'; mc.globalAlpha = .95; mc.drawImage(glow, 0, 0, W, H); mc.globalAlpha = 1; mc.restore();
    mc.drawImage(pts, 0, 0);
    if (stCur && stCur.desk !== false) deskDraw(mc, stCur.a, stCur.app || 'navegador', t);
    if (stCur && stCur.a > 0.002) { const b = box(stCur), cy = b.y + b.h / 2; mc.save(); mc.globalAlpha = stCur.a; const sc = .94 + .06 * stCur.a; mc.translate(540, cy); mc.scale(sc, sc); mc.translate(-540, -cy); mc.drawImage(winA, 0, 0); mc.restore();
      [stCur, ...(stCur.extra || [])].forEach(w => { if (w.cur) U.cursor(mc, w.cur.x, w.cur.y, w.cur.click ?? -1, (w.cur.a ?? 1) * stCur.a, w.cur.fill); }); }
    if (s.over) s.over(mc, t, lt);
    titles(mc, t);
    if (o.over) o.over(mc, t);
    if (o.subs !== false) U.subsDraw(mc, groups, t, o.subsY || 1470);
  }
  async function run(argv = process.argv) {
    for (const [k, f] of Object.entries(o.images || {})) IM[k] = await loadImage(path.isAbsolute(f) ? f : ROOT + f);
    const arg = k => { const i = argv.indexOf(k); return i > 0 ? argv[i + 1] : null; };
    if (argv.includes('--events')) {   // para scripts/sfx.py del repo (kit beUI)
      const ev = { duration: END, outro: END, outroKind: 'ninguno', transitions: [], typing: TYP, pops: [], impacts: [], kit: 'beui', ui: SND.sort((a, b) => a[0] - b[0]) };
      fs.writeFileSync(ROOT + 'events.json', JSON.stringify(ev, null, 1)); console.log('events.json:', SND.length, 'sonidos,', TYP.length, 'tecleos'); return;
    }
    if (arg('--snaps')) { const dir = ROOT + (arg('--dir') || 'snaps'); fs.mkdirSync(dir, { recursive: true });
      for (const s of arg('--snaps').split(',').map(Number)) { const t0 = Date.now(); frame(s); fs.writeFileSync(`${dir}/s${s.toFixed(2)}.jpg`, main.toBuffer('image/jpeg', 86)); console.log(s, Date.now() - t0, 'ms'); } return; }
    const a = +(arg('--from') || 0), b = Math.min(+(arg('--to') || Math.ceil(END * FPS)), Math.ceil(END * FPS)); const out = ROOT + (arg('--out') || 'frames'); fs.mkdirSync(out, { recursive: true });
    for (let f = a; f < b; f++) { const p = out + '/' + String(f).padStart(5, '0') + '.jpg'; if (fs.existsSync(p)) continue; frame(f / FPS); fs.writeFileSync(p + '.tmp', main.toBuffer('image/jpeg', 90)); fs.renameSync(p + '.tmp', p); if (f % 60 === 0) console.log('f', f); }
  }
  return { shot, title, sound, typing, at, atE, run, frame, IM, S, words, FPS, END };
}
module.exports = { crear };
