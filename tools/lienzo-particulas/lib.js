// Utilidades, fuentes, nube de puntos del cerebro y formaciones de partículas.
const { createCanvas, GlobalFonts } = require('@napi-rs/canvas');
const FD = process.env.FONTS_DIR || require('path').join(__dirname, '../../engine/fonts/');
GlobalFonts.registerFromPath(FD + 'Nunito-ExtraBold.ttf', 'NunitoX');
GlobalFonts.registerFromPath(FD + 'Nunito-SemiBold.ttf', 'NunitoS');
GlobalFonts.registerFromPath(FD + 'GeistMono-Bold.ttf', 'GeistB');
GlobalFonts.registerFromPath(FD + 'GeistMono-Regular.ttf', 'GeistR');
// Tipografía de la marca para títulos y textos: LIENZO_TITULOS=/ruta/Bold.otf y LIENZO_TEXTOS=/ruta/SemiBold.otf
// (p. ej. Inter Display de Workenta) reemplazan a Nunito con los mismos nombres, sin tocar los componentes.
if (process.env.LIENZO_TITULOS) GlobalFonts.registerFromPath(process.env.LIENZO_TITULOS, 'NunitoX');
if (process.env.LIENZO_TEXTOS) GlobalFonts.registerFromPath(process.env.LIENZO_TEXTOS, 'NunitoS');

const W = 1080, H = 1920, N = 3200;
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
const lerp = (a, b, t) => a + (b - a) * t;
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const eo = x => 1 - Math.pow(1 - clamp(x), 3);
const eo5 = x => 1 - Math.pow(1 - clamp(x), 5);
const ei = x => Math.pow(clamp(x), 3);
const eio = x => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const eback = x => { x = clamp(x); const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const spring = (x, k = 1) => x <= 0 ? 0 : 1 - Math.exp(-6 * x / k) * Math.cos(11 * x / k);
const lin = (t, a, d) => clamp((t - a) / d);
const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const C = { amber: hex('#FBBF24'), violet: hex('#A78BFA'), blue: hex('#7C98FF'), cyan: hex('#67E8F9'), pink: hex('#F472B6'), coral: hex('#FB7185'), white: [240, 244, 255], grey: [120, 130, 150], mint: hex('#6EE7B7'), orange: hex('#FB923C') };
const mixc = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const rgba = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
function rrect(c, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

/* ---------- arreglos de partículas ---------- */
const mkF = () => ({ X: new Float32Array(N), Y: new Float32Array(N), R: new Float32Array(N), G: new Float32Array(N), B: new Float32Array(N), S: new Float32Array(N), A: new Float32Array(N) });
function put(F, i, x, y, c, s, a) { F.X[i] = x; F.Y[i] = y; F.R[i] = c[0]; F.G[i] = c[1]; F.B[i] = c[2]; F.S[i] = s; F.A[i] = a; }
const comp = parts => (t, lt, F, i0 = 0, n = N) => { let k = i0; const tot = parts.reduce((s, p) => s + p[1], 0); parts.forEach(([fn, cnt], j) => { const m = j === parts.length - 1 ? i0 + n - k : Math.round(cnt / tot * n); fn(t, lt, F, k, m); k += m; }); };
const hide = (x = W / 2, y = H / 2) => (t, lt, F, i0, n) => { for (let j = 0; j < n; j++) put(F, i0 + j, x + (hash(j * 3.3) - .5) * 400, y + (hash(j * 5.1) - .5) * 400, C.violet, 2, 0); };

/* ---------- cerebro de nube de puntos ---------- */
const PTS = [];
for (let i = 0; i < N; i++) {
  const u = hash(i * 1.13 + .1), v = hash(i * 2.71 + .3), w = hash(i * 5.17 + .7), k = hash(i * 9.71 + .2);
  let x, y, z, reg;
  if (k < .80) {
    const side = u < .5 ? -1 : 1, th = Math.acos(2 * v - 1), ph = 2 * Math.PI * w;
    const dx = Math.sin(th) * Math.cos(ph), dy = Math.cos(th), dz = Math.sin(th) * Math.sin(ph);
    const fold = 1 + .055 * Math.sin(15 * th + 3 * side) * Math.sin(11 * ph) + .03 * Math.sin(23 * ph + 7 * th);
    x = side * .36 + dx * .58 * fold; y = .12 + dy * .62 * fold; z = dz * .98 * fold;
    if (side * x < .025) x = side * (.025 + hash(i * 3.3) * .02);
    if (y < -.36) y = -.36 + (y + .36) * .35;
    reg = z < -.58 ? 'occ' : (y < -.02 && Math.abs(x) > .5 && z > -.45 && z < .55) ? 'tmp' : z > .42 ? 'fro' : 'par';
  } else if (k < .90) {
    const th = Math.acos(2 * v - 1), ph = 2 * Math.PI * w, f = 1 + .06 * Math.sin(34 * th);
    x = Math.sin(th) * Math.cos(ph) * .5 * f; y = -.44 + Math.cos(th) * .22 * f; z = -.62 + Math.sin(th) * Math.sin(ph) * .3 * f; reg = 'cer';
  } else if (k < .94) {
    const a = 2 * Math.PI * u; x = Math.cos(a) * .1; z = -.28 + Math.sin(a) * .1; y = -.42 - v * .62; reg = 'stem';
  } else {
    const th = Math.acos(2 * v - 1), ph = 2 * Math.PI * w, r = Math.cbrt(u) * .72;
    x = Math.sin(th) * Math.cos(ph) * .6 * r; y = .1 + Math.cos(th) * .55 * r; z = Math.sin(th) * Math.sin(ph) * .9 * r; reg = 'in';
  }
  const sa = hash(i * 7.3) * 6.283, sb = Math.acos(2 * hash(i * 8.1) - 1), sr = 2.2 + hash(i * 4.4) * 2.6;
  PTS.push({ x, y, z, reg, sx: Math.sin(sb) * Math.cos(sa) * sr, sy: Math.cos(sb) * sr * 1.6, sz: Math.sin(sb) * Math.sin(sa) * sr, d: hash(i * 6.6), ph: hash(i * 2.2) * 6.283 });
}
const RC = { occ: C.amber, tmp: C.pink, fro: C.blue, par: C.blue, cer: C.violet, stem: C.violet, in: C.cyan };
function proj(x, y, z, o) {
  const ca = Math.cos(o.yaw), sa = Math.sin(o.yaw), cb = Math.cos(o.pitch), sb = Math.sin(o.pitch);
  const x1 = x * ca + z * sa, z1 = -x * sa + z * ca, y1 = y * cb - z1 * sb, z2 = y * sb + z1 * cb;
  const d = o.dist - z2; return d < .15 ? null : [o.cx + x1 * o.F / d, o.cy - y1 * o.F / d, d];
}
// o(lt,t) -> {cx, cy, size, dist, yaw, pitch, form, glow:{reg:k}, gcol, red, a, dot}
const brainF = of => (t, lt, F, i0, n) => {
  const o = of(lt, t), dist = o.dist ?? 4, Fm = (o.size ?? 340) * 4, form = o.form ?? 1, red = o.red || 0, q = { cx: o.cx, cy: o.cy, F: Fm, dist, yaw: o.yaw ?? 0, pitch: o.pitch ?? .18 };
  const step = N / Math.max(1, n);
  for (let j = 0; j < n; j++) {
    const i = Math.min(N - 1, Math.floor(j * step)), p = PTS[i], f = eo(clamp((form - p.d * .45) / .55));
    const wob = .012 * Math.sin(t * 2 + p.ph);
    const x = lerp(p.sx, p.x, f) + wob, y = lerp(p.sy, p.y, f), z = lerp(p.sz, p.z, f) - wob;
    const r = proj(x, y, z, q); if (!r) { put(F, i0 + j, o.cx, o.cy, C.violet, 1, 0); continue; }
    const g = (o.glow && o.glow[p.reg]) || 0, dep = clamp(1.25 - (r[2] - dist + 1) * .55, .25, 1);
    let col = RC[p.reg]; if (g > 0) col = mixc(col, o.gcol || C.amber, g); if (red > 0) col = mixc(col, C.coral, red);
    const fl = .78 + .22 * Math.sin(t * 4 + p.ph * 3) + g * .5 * (.6 + .4 * Math.sin(t * 9 + p.ph));
    const s = clamp((4.6 + g * 2) * (dist / r[2]) * (o.dot ?? 1) * Math.sqrt(Fm / 1360), 1.6, 24);
    put(F, i0 + j, r[0], r[1], col, s, clamp((p.reg === 'in' ? .5 : 1) * (.32 + .68 * dep) * fl * (o.a ?? 1) * (.35 + .65 * f)));
  }
};
// anillo de resonador (3D)
const ringF = of => (t, lt, F, i0, n) => {
  const o = of(lt, t), q = { cx: o.cx, cy: o.cy, F: (o.size ?? 340) * 4, dist: o.dist ?? 4, yaw: o.yaw ?? (Math.PI / 2 - .5), pitch: o.pitch ?? .2 };
  for (let j = 0; j < n; j++) {
    const a = j / n * 6.283 + t * (o.spin ?? .6), rr = (o.r ?? 1.5) + .06 * hash(j), zz = (hash(j * 3) - .5) * (o.depth ?? .7);
    const r = proj(Math.cos(a) * rr, Math.sin(a) * rr, zz, q); if (!r) { put(F, i0 + j, o.cx, o.cy, C.white, 1, 0); continue; }
    const sweep = .5 + .5 * Math.cos(a - t * 3.2); const col = mixc(o.col || [203, 213, 225], C.cyan, sweep * (o.sweep ?? 1));
    put(F, i0 + j, r[0], r[1], col, 2.6 * q.dist / r[2], clamp((.25 + .6 * sweep) * (o.a ?? 1)));
  }
};
// nube dispersa que gira
const cloudF = of => (t, lt, F, i0, n) => {
  const o = of(lt, t);
  for (let j = 0; j < n; j++) { const p = PTS[(j * 7) % N], a = (o.yaw ?? 0) + t * .3, x = p.sx * Math.cos(a) + p.sz * Math.sin(a), z = -p.sx * Math.sin(a) + p.sz * Math.cos(a), d = 6 - z;
    put(F, i0 + j, o.cx + x * 1300 / d * (o.k ?? 1), o.cy - p.sy * 900 / d * (o.k ?? 1), mixc(C.violet, C.cyan, hash(j)), 3 * 6 / d, (o.a ?? .8) * (.4 + .6 * hash(j * 2))); }
};

/* ---------- imagen de puntos ---------- */
const IMGK = {
  paisaje: (u, v, t) => { const sun = Math.hypot(u - .68 - .03 * Math.sin(t * .4), v - .32) < .11; const hill = v > .62 + .08 * Math.sin(u * 7 + .6 + t * .3); const hill2 = v > .74 + .05 * Math.sin(u * 11 + 2 - t * .4);
    return sun ? [255, 196, 84] : hill2 ? [44, 140, 100] : hill ? [80, 180, 120] : [lerp(90, 255, v * .8), lerp(120, 160, v), lerp(230, 170, v)]; },
  ciudad: (u, v, t) => { const b = Math.floor(u * 9), hgt = .35 + hash(b * 3.1) * .4; if (v > 1 - hgt) { const win = (Math.floor(u * 45) % 3 === 1 && Math.floor(v * 50) % 3 === 1 && hash(b + Math.floor(v * 50) * 7 + Math.floor(t * 1.5)) > .4); return win ? [255, 214, 120] : [44, 56, 96]; } return [lerp(40, 140, v), lerp(40, 90, v), lerp(110, 170, v)]; },
  mar: (u, v, t) => { const wv = .55 + .04 * Math.sin(u * 14 + t * 2.5); return v > wv ? [20, lerp(110, 60, v), lerp(190, 120, v)] : Math.hypot(u - .3, v - .3) < .09 ? [255, 236, 190] : [lerp(250, 130, v), lerp(150, 110, v), lerp(110, 180, v)]; },
  cuarto: (u, v, t) => { const win = u > .58 && u < .86 && v > .18 && v < .5; const lamp = Math.hypot(u - .25, v - .42) < .07 + .01 * Math.sin(t * 3); const floor = v > .72; const table = v > .6 && v < .66 && u > .15 && u < .7;
    return lamp ? [255, 210, 130] : win ? [130, 190, 250] : table ? [160, 100, 64] : floor ? [110, 76, 60] : [lerp(210, 150, v), lerp(170, 120, v), lerp(140, 110, v)]; },
  noche: (u, v, t) => { const moon = Math.hypot(u - .7, v - .25) < .07; const st = hash(Math.floor(u * 60) * 91 + Math.floor(v * 90)) > .975 && v < .6; const ground = v > .78 + .04 * Math.sin(u * 5);
    return moon ? [235, 235, 210] : st ? [220, 230, 255] : ground ? [16, 30, 50] : [lerp(16, 50, v), lerp(16, 36, v), lerp(60, 110, v)]; }
};
// o(lt,t) -> {x,y,w,h,kind,reveal,a,jit}
const dotImgF = of => (t, lt, F, i0, n) => {
  const o = of(lt, t), cols = Math.max(4, Math.floor(Math.sqrt(n * o.w / o.h))), rows = Math.floor(n / cols), cw = o.w / cols, ch = o.h / rows, fn = IMGK[o.kind] || IMGK.paisaje;
  for (let j = 0; j < n; j++) {
    if (j >= cols * rows) { put(F, i0 + j, o.x + hash(j) * o.w, o.y + hash(j * 2) * o.h, [255, 255, 255], 1, 0); continue; }
    const r = Math.floor(j / cols), k = j % cols, u = (k + .5) / cols, v = (r + .5) / rows;
    let col = fn(u, v, t); if (o.kind2 && o.mix > 0) { const c2 = (IMGK[o.kind2])(u, v, t); const m = clamp((o.mix * 1.6 - u * .6)); col = mixc(col, c2, m); }
    const rv = o.reveal ?? 1, hs = hash(r * 131 + k * 7.7); const vis = hs < rv ? 1 : 0;
    const jit = o.jit || 0;
    put(F, i0 + j, o.x + (k + .5) * cw + (hash(j * 3 + Math.floor(t * 10)) - .5) * jit, o.y + (r + .5) * ch + (hash(j * 5 + Math.floor(t * 10)) - .5) * jit, col, Math.min(cw, ch) * (o.dot ?? .82), (o.a ?? 1) * vis);
  }
};
/* ---------- corte de fMRI (vóxeles) ---------- */
function sliceCells(nn) { const out = []; for (let r = 0; r < nn; r++) for (let k = 0; k < nn; k++) { const u = (k + .5) / nn * 2 - 1, v = (r + .5) / nn * 2 - 1, e = u * u / .72 + v * v / .95; if (e <= 1) out.push([u, v, e]); } return out; }
const SC = {};
const voxCol = (u, v, e, tick, seed) => { const act = Math.max(0, Math.sin(u * 4.1 + tick * 1.7 + seed) * Math.cos(v * 3.3 - tick * 1.3) + (hash(u * 17 + v * 31 + tick * 7 + seed) - .5) * .7); return e > .84 ? [[200, 210, 230], .45] : act > .55 ? [mixc(C.amber, C.coral, (act - .55) * 2), 1] : [mixc([60, 80, 130], [140, 160, 200], 1 - e), .55 + .2 * (1 - e)]; };
// o -> {cx,cy,R,nn,tick,a,seed}
const sliceF = of => (t, lt, F, i0, n) => {
  const o = of(lt, t), nn = o.nn || 36, cells = SC[nn] || (SC[nn] = sliceCells(nn)), cell = o.R * 2 / nn;
  for (let j = 0; j < n; j++) {
    if (j >= cells.length) { const c0 = cells[j % cells.length]; put(F, i0 + j, o.cx + c0[0] * o.R, o.cy + c0[1] * o.R, C.white, 1, 0); continue; }
    const [u, v, e] = cells[j], [col, a] = voxCol(u, v, e, o.tick || 0, o.seed || 0);
    put(F, i0 + j, o.cx + u * o.R, o.cy + v * o.R, col, cell * .78, a * (o.a ?? 1));
  }
};
// mosaico de cortes: o -> {x,y,w,h,cols,rows,shown (0..1), tick}
const gridF = of => (t, lt, F, i0, n) => {
  const o = of(lt, t), tot = o.cols * o.rows, per = Math.floor(n / tot), cw = o.w / o.cols, ch = o.h / o.rows, R = Math.min(cw, ch) * .42;
  const nn = Math.max(6, Math.floor(Math.sqrt(per / .74))), cells = SC[nn] || (SC[nn] = sliceCells(nn));
  for (let j = 0; j < n; j++) {
    const s = Math.floor(j / per), m = j % per; if (s >= tot || m >= cells.length) { put(F, i0 + j, o.x + o.w / 2, o.y + o.h / 2, C.white, 1, 0); continue; }
    const cx = o.x + (s % o.cols + .5) * cw, cy = o.y + (Math.floor(s / o.cols) + .5) * ch, vis = clamp((o.shown * tot - s) * 1.5);
    const [u, v, e] = cells[m], [col, a] = voxCol(u, v, e, (o.tick || 0) + s * 1.3, s);
    const pp = eback(vis);
    put(F, i0 + j, cx + u * R * pp, cy + v * R * pp, col, R * 2 / nn * .8, a * vis);
  }
};

/* ---------- máscaras (texto y formas) muestreadas en puntos ---------- */
const MC = {};
function maskPts(key, draw, n) {
  const k = key + '|' + n; if (MC[k]) return MC[k];
  const cv = createCanvas(W, H), c = cv.getContext('2d'); draw(c); const d = c.getImageData(0, 0, W, H).data;
  let cnt = 0; for (let y = 0; y < H; y += 3) for (let x = 0; x < W; x += 3) if (d[(y * W + x) * 4 + 3] > 120) cnt++;
  const step = Math.max(2, Math.sqrt(cnt * 9 / n) * 1.02), out = [];
  for (let y = step / 2; y < H; y += step) for (let x = step / 2; x < W; x += step) { const i = ((y | 0) * W + (x | 0)) * 4; if (d[i + 3] > 120) out.push([x, y, d[i], d[i + 1], d[i + 2], d[i + 3] / 255]); }
  out.step = step; MC[k] = out; return out;
}
// o -> {key, draw(c), a, dot, col(override fn x,y,j), jit}
const maskF = of => (t, lt, F, i0, n) => {
  const o = of(lt, t), pts = maskPts(o.key, o.draw, n), M = pts.length;
  for (let j = 0; j < n; j++) {
    if (!M) { put(F, i0 + j, W / 2, H / 2, C.white, 1, 0); continue; }
    const p = pts[Math.floor(j * M / n) % M], dup = n > M && j % Math.ceil(n / M) !== 0;
    const wx = (o.wob ?? 1) * 1.6 * Math.sin(t * 2.2 + j), wy = (o.wob ?? 1) * 1.6 * Math.cos(t * 1.9 + j * 1.3);
    const col = o.col ? o.col(p[0], p[1], j, t) : [p[2], p[3], p[4]];
    let x = p[0] + wx + (o.dx || 0), y = p[1] + wy + (o.dy || 0);
    if (o.xf) [x, y] = o.xf(x, y, j, t);
    put(F, i0 + j, x, y, col, pts.step * (o.dot ?? .8), dup ? 0 : p[5] * (o.a ?? 1));
  }
};
const textDraw = (txt, size, cx, cy, fill = '#fff', font = 'NunitoX') => c => { c.font = `${size}px ${font}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = fill; txt.split('\n').forEach((l, k, A) => c.fillText(l, cx, cy + (k - (A.length - 1) / 2) * size * 1.0)); };

/* ---------- muestreo de una capa (ventanas) ---------- */
// o -> {cv (canvas W×H), x,y,w,h, a}
const layerF = of => (t, lt, F, i0, n) => {
  const o = of(lt, t);
  if ((o.a ?? 1) <= 0.001) { for (let j = 0; j < n; j++) put(F, i0 + j, o.x + hash(j) * o.w, o.y + hash(j * 2) * o.h, C.white, 2, 0); return; }
  const d = o.cv.getContext('2d').getImageData(o.x | 0, o.y | 0, o.w | 0, o.h | 0).data, ww = o.w | 0, hh = o.h | 0;
  const cols = Math.floor(Math.sqrt(n * ww / hh)), rows = Math.floor(n / cols), cw = ww / cols, ch = hh / rows;
  for (let j = 0; j < n; j++) {
    if (j >= cols * rows) { put(F, i0 + j, o.x + hash(j) * ww, o.y + hash(j * 2) * hh, C.white, 1, 0); continue; }
    const r = Math.floor(j / cols), k = j % cols, px = Math.min(ww - 1, ((k + .5) * cw) | 0), py = Math.min(hh - 1, ((r + .5) * ch) | 0), i = (py * ww + px) * 4;
    const al = d[i + 3] / 255; put(F, i0 + j, o.x + (k + .5) * cw, o.y + (r + .5) * ch, [d[i], d[i + 1], d[i + 2]], Math.min(cw, ch) * .86, al * (o.a ?? 1));
  }
};
/* ---------- señales (líneas de onda) ---------- */
const sig = (x, k, t) => Math.sin(x * 9 + k * 2.1 + t * 3) * .5 + Math.sin(x * 23 + k * 5.3 - t * 2) * .25 + Math.sin(x * 51 + k * 1.7 + t * 5) * .12;
// o -> {x,y,w,h,lines,mask:[ [x0,x1] in 0..1 per line ], maskA, fill (0..1 sweep), flat (0..1)}
const wavesF = of => (t, lt, F, i0, n) => {
  const o = of(lt, t), L = o.lines || 7, per = Math.floor(n / L), gap = o.h / (L - 1);
  for (let j = 0; j < n; j++) {
    const k = Math.min(L - 1, Math.floor(j / per)), m = j - k * per, u = m / per, x = o.x + u * o.w;
    const amp = gap * .42 * (1 - (o.flat || 0)), y = o.y + k * gap + sig(u, k, t) * amp;
    const masked = (o.masks || []).some(([a, b, kk]) => kk === k && u >= a && u <= b);
    let col = mixc(C.cyan, C.violet, k / L), a = 1;
    if (masked) { const fill = clamp(((o.fill || 0) * 1.3 - u * .3)); if (fill > 0) { col = mixc([90, 100, 120], C.amber, fill); a = .4 + .6 * fill; } else { col = [90, 100, 120]; a = (o.maskA ?? 0) > 0 ? .25 : 1; } }
    put(F, i0 + j, x, y, col, 3.6, a * (o.a ?? 1));
  }
};
// vector (columna de celdas) o -> {x,y,w,h,rows,vals(seed),a,grow}
const vecF = of => (t, lt, F, i0, n) => {
  const o = of(lt, t), rows = o.rows || 18, per = Math.floor(n / rows), rh = o.h / rows;
  for (let j = 0; j < n; j++) {
    const r = Math.floor(j / per); if (r >= rows) { put(F, i0 + j, o.x, o.y, C.white, 1, 0); continue; }
    const m = j % per, val = .15 + .85 * (.5 + .5 * Math.sin(r * 2.7 + (o.seed || 0) * 3.1 + t * (o.live ?? 0))), len = val * o.w * (o.grow ?? 1);
    const cols = Math.max(2, Math.floor(o.w / 7)), cpr = Math.min(per, cols * 2), mm = m % cpr, row2 = Math.floor(mm / cols), u = (mm % cols) / cols;
    const x = o.x + u * o.w, y = o.y + r * rh + (row2 + .5) * rh * .38 + rh * .1, on = u * o.w <= len;
    const col = mixc(o.c0 || C.violet, o.c1 || C.cyan, r / rows);
    put(F, i0 + j, x, y, col, 4.2, on && m < cpr ? (o.a ?? 1) : 0);
  }
};
module.exports = { W, H, N, clamp, lerp, hash, eo, eo5, ei, eio, eback, spring, lin, hex, C, mixc, rgba, rrect, mkF, put, comp, hide, brainF, ringF, cloudF, dotImgF, sliceF, gridF, maskF, maskPts, textDraw, layerF, wavesF, vecF, IMGK, PTS, proj };
