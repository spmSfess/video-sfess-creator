// Video demo "Terrón": render puro por tiempo. RENDER(t) dibuja el cuadro t (segundos) en #c.
const W = 1920, H = 1080, FPS = 30, BAR = 52;
const VERT = /[?&]v=1/.test(location.search);
const OUT = document.getElementById('c'); OUT.width = VERT ? 1080 : W; OUT.height = VERT ? 1920 : H;
const cv = VERT ? document.createElement('canvas') : OUT; cv.width = W; cv.height = H; const c = cv.getContext('2d');
let TL = null, P = null, DUR = 0;
const SFX = []; window.SFX = SFX;
const sfx = (t, s, g = 1) => SFX.push({ t: +t.toFixed(3), s, g });

/* ---------- utilidades ---------- */
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t, lin = (t, a, d) => clamp((t - a) / d);
const eo = t => 1 - Math.pow(1 - clamp(t), 3), eio = t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const eback = t => { t = clamp(t); const s = 1.70158; return 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2); };
const spring = t => t <= 0 ? 0 : t >= 1.8 ? 1 : 1 - Math.exp(-6 * t) * Math.cos(9 * t);
const lerpR = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), w: lerp(a.w, b.w, k), h: lerp(a.h, b.h, k) });
const F = (px, w = 700, fam = 'ID') => `${w} ${px}px ${fam}`;
function rr(x, y, w, h, r) { w = Math.max(0, w); h = Math.max(0, h); r = Math.max(0, Math.min(r, w / 2, h / 2)); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function txt(s, x, y, o = {}) { c.font = o.f || F(32); c.fillStyle = o.col || '#fff'; c.textAlign = o.al || 'left'; c.textBaseline = o.bl || 'alphabetic'; if (o.ls !== undefined) c.letterSpacing = o.ls + 'px'; c.fillText(s, x, y); c.letterSpacing = '0px'; }
const nrm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
function at(word, p, k = 0) { const m = TL.words.filter(x => x.p === p && nrm(x.w) === nrm(word)); if (!m.length) throw new Error('palabra ' + word + ' p' + p); return (m[k] || m[m.length - 1]).s; }

/* ---------- imágenes ---------- */
const IMG = new Map(), NEED = new Set();
function img(src) { const e = IMG.get(src); if (e) { if (e.ok) { IMG.delete(src); IMG.set(src, e); } return e.ok ? e.im : null; } NEED.add(src); return null; }
async function loadNeeded() {
  const L = [...NEED]; NEED.clear();
  await Promise.all(L.map(src => new Promise(r => { const im = new Image(); im.onload = () => { IMG.set(src, { im, ok: 1 }); r(); }; im.onerror = () => { IMG.set(src, { ok: 0 }); console.warn('falta ' + src); r(); }; im.src = src; })));
  let n = 0; for (const k of IMG.keys()) if (k.startsWith('/foot/')) n++;
  if (n > 160) { for (const k of [...IMG.keys()]) { if (n <= 120) break; if (k.startsWith('/foot/')) { IMG.delete(k); n--; } } }
}
const NF = { hook: 180, aerial: 150, walk: 240, mining: 165, build: 165, cave: 120, animals: 165, night: 200, eat: 80, fall: 110, evo: 330, desert: 80 };
const frameOf = (name, f) => img(`/foot/${name}/${String(Math.max(0, Math.min(NF[name] - 1, Math.floor(f)))).padStart(4, '0')}.jpg`);
function cover(im, x, y, w, h, o = {}) { // dibuja la imagen llenando el rectángulo
  if (!im) { c.fillStyle = '#1b2433'; c.fillRect(x, y, w, h); return; }
  const z = o.zoom || 1, iw = im.width, ih = im.height, s = Math.max(w / iw, h / ih) * z, dw = iw * s, dh = ih * s;
  const fx = o.fx ?? .5, fy = o.fy ?? .5;
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); if (o.filter) c.filter = o.filter;
  c.drawImage(im, x + (w - dw) * fx, y + (h - dh) * fy, dw, dh); c.restore();
}
const clip = (name, f, x, y, w, h, o) => cover(frameOf(name, f), x, y, w, h, o);

/* ---------- fondo shader de seda (WebGL) ---------- */
const gcv = document.createElement('canvas'); gcv.width = 480; gcv.height = 270;
const gl = gcv.getContext('webgl', { preserveDrawingBuffer: true });
let GU = {};
(function initGL() {
  const vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const fs = `precision highp float;uniform float T;uniform vec2 R;uniform float D;uniform float WARM;
  vec2 hs(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return -1.+2.*fract(sin(p)*43758.5453);}
  float ns(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(dot(hs(i),f),dot(hs(i+vec2(1,0)),f-vec2(1,0)),u.x),mix(dot(hs(i+vec2(0,1)),f-vec2(0,1)),dot(hs(i+vec2(1,1)),f-vec2(1,1)),u.x),u.y)*1.4;}
  float fbm(vec2 p){float s=0.,a=.5;mat2 m=mat2(1.9,.6,-.6,1.9);for(int i=0;i<4;i++){s+=a*ns(p);p=m*p+vec2(3.1,1.7);a*=.5;}return s;}
  vec3 pal(float f){f=fract(f);float x=f*7.;vec3 C0=vec3(.024,.031,.082),C1=vec3(.102,.059,.29),C2=vec3(.227,.11,.62),C3=vec3(.54,.165,.66),C4=vec3(.82,.227,.54),C5=vec3(.12,.71,.79),C6=vec3(.043,.165,.42);
   vec3 a=C0,b=C1;float t=fract(x);t=t*t*(3.-2.*t);
   if(x<1.){a=C0;b=C1;}else if(x<2.){a=C1;b=C2;}else if(x<3.){a=C2;b=C3;}else if(x<4.){a=C3;b=C4;}else if(x<5.){a=C4;b=C5;}else if(x<6.){a=C5;b=C6;}else{a=C6;b=C0;}
   return mix(a,b,t);}
  void main(){vec2 uv=gl_FragCoord.xy/R;uv.y=1.-uv.y;vec2 x=vec2(uv.x*1.7,uv.y*.95);
   float qx=fbm(x+vec2(T*.045,-T*.03)),qy=fbm(x+vec2(5.2-T*.035,1.3+T*.04));vec2 p=x+1.15*vec2(qx,qy);
   float f=fbm(p+vec2(T*.02,0.)),fx=fbm(p+vec2(.03+T*.02,0.)),fy=fbm(p+vec2(T*.02,.03));
   vec3 n=normalize(vec3((f-fx)*22.,(f-fy)*22.,1.));float l=max(0.,dot(n,normalize(vec3(-.45,-.6,.65))));
   vec3 col=pal((.5+.5*f)*1.1+.25*qx+T*.01);col=mix(col,col*vec3(1.25,.95,.7),WARM);
   float sp=pow(l,14.)*.9+pow(.5+.5*sin(f*7.+qy*3.+T*.35),26.)*.35;
   float vg=1.-.5*pow(length((uv-.5)*vec2(1.,1.05)),2.)*2.4;
   gl_FragColor=vec4(col*(.45+.85*l)*vg*D+vec3(.92,.84,1.)*sp*D,1.);}`;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr); gl.useProgram(pr);
  const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  GU = { T: gl.getUniformLocation(pr, 'T'), R: gl.getUniformLocation(pr, 'R'), D: gl.getUniformLocation(pr, 'D'), WARM: gl.getUniformLocation(pr, 'WARM') };
})();
const grain = document.createElement('canvas'); grain.width = grain.height = 256;
{ const g = grain.getContext('2d'), d = g.createImageData(256, 256); let s = 99; for (let i = 0; i < d.data.length; i += 4) { s = (s * 16807) % 2147483647; const v = s % 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 16; } g.putImageData(d, 0, 0); }
function bg(t, dim = .62, warm = 0) {
  gl.viewport(0, 0, 480, 270); gl.uniform1f(GU.T, t * 1.4 + 20); gl.uniform2f(GU.R, 480, 270); gl.uniform1f(GU.D, dim); gl.uniform1f(GU.WARM, warm); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  c.save(); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(gcv, 0, 0, W, H); c.restore();
}
function grainOver(t, a = 1) { c.save(); c.globalAlpha = a; c.globalCompositeOperation = 'overlay'; const ox = (Math.floor(t * 30) * 73) % 256, oy = (Math.floor(t * 30) * 151) % 256; for (let y = -oy; y < H; y += 256) for (let x = -ox; x < W; x += 256) c.drawImage(grain, x, y); c.restore(); }

/* ---------- piezas de interfaz ---------- */
function shadowBox(x, y, w, h, r, a = 1) { c.save(); c.shadowColor = `rgba(0,0,0,${.5 * a})`; c.shadowBlur = 70; c.shadowOffsetY = 26; rr(x, y, w, h, r); c.fillStyle = '#0f1117'; c.fill(); c.restore(); }
// ventana tipo escritorio: o.title | o.url (+o.urlP), o.light (contenido claro)
function windowChrome(R, o = {}) {
  if (R.w < 4 || R.h < 4) return;
  const { x, y, w, h } = R, r = o.r ?? 22, a = o.a ?? 1;
  c.save(); c.globalAlpha *= a;
  shadowBox(x, y, w, h, r, a);
  c.save(); rr(x, y, w, h, r); c.clip();
  const g = c.createLinearGradient(0, y, 0, y + BAR); g.addColorStop(0, '#22252f'); g.addColorStop(1, '#181b23'); c.fillStyle = g; c.fillRect(x, y, w, BAR);
  c.fillStyle = 'rgba(255,255,255,.06)'; c.fillRect(x, y + BAR - 1, w, 1);
  [['#FF5F57', 0], ['#FEBC2E', 1], ['#28C840', 2]].forEach(([col, k]) => { c.beginPath(); c.arc(x + 28 + k * 24, y + BAR / 2, 7.5, 0, 6.283); c.fillStyle = col; c.fill(); });
  if (o.url !== undefined) {
    const ux = x + 110, uw = Math.min(w - 150, 900); rr(ux, y + 11, uw, BAR - 22, 15); c.fillStyle = '#0b0d12'; c.fill();
    c.strokeStyle = '#7d8597'; c.lineWidth = 2; c.beginPath(); c.arc(ux + 22, y + 24, 4.5, Math.PI, 0); c.stroke(); c.fillStyle = '#7d8597'; c.fillRect(ux + 16, y + 24, 12, 9);
    let u = o.url.slice(0, Math.round(o.url.length * (o.urlP ?? 1))); c.font = F(19, 500, 'JB'); while (c.measureText(u).width > uw - 70 && u.length > 4) u = u.slice(0, -2);
    txt(u, ux + 40, y + BAR / 2 + 1, { f: F(19, 400, 'JB'), col: '#c9d1d9', bl: 'middle' });
  } else if (o.title) txt(o.title, x + w / 2, y + BAR / 2 + 1, { f: F(20, 600), col: '#a9b0c0', al: 'center', bl: 'middle' });
  c.restore(); c.restore();
}
function inWindow(R, fn, o = {}) { if (R.h <= BAR + 2 || R.w <= 4) return; const r = Math.max(0, Math.min(o.r ?? 22, (R.h - BAR) / 2, R.w / 2)); c.save(); c.beginPath(); const x = R.x, y = R.y + BAR, w = R.w, h = R.h - BAR; c.moveTo(x, y); c.lineTo(x + w, y); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.closePath(); c.clip(); fn(x, y, w, h); c.restore(); }
function win(R, o, fn) { windowChrome(R, o); c.save(); c.globalAlpha *= (o.a ?? 1); inWindow(R, fn, o); c.restore(); }
function pill(s, x, y, o = {}) { c.font = o.f || F(24, 600); const w = c.measureText(s).width + (o.px ?? 26) * 2, h = o.h ?? 46; const x0 = o.al === 'center' ? x - w / 2 : o.al === 'right' ? x - w : x; rr(x0, y, w, h, h / 2); c.fillStyle = o.bg || 'rgba(255,255,255,.12)'; c.fill(); if (o.stroke) { c.strokeStyle = o.stroke; c.lineWidth = 2; c.stroke(); } txt(s, x0 + w / 2, y + h / 2 + 1, { f: o.f || F(24, 600), col: o.col || '#fff', al: 'center', bl: 'middle' }); return w; }
function pop(k) { return eback(k); }
function check(x, y, s, k, col = '#34D399') { c.save(); c.beginPath(); c.arc(x, y, s, 0, 6.283); c.fillStyle = k > 0 ? col : 'rgba(0,0,0,0)'; c.globalAlpha *= clamp(k * 3); c.fill(); c.restore(); if (k <= 0) { c.beginPath(); c.arc(x, y, s, 0, 6.283); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 2.5; c.stroke(); return; } c.save(); c.strokeStyle = '#fff'; c.lineWidth = s * .22; c.lineCap = 'round'; c.lineJoin = 'round'; const p = clamp(k * 1.4); c.beginPath(); c.moveTo(x - s * .42, y); const m = [x - s * .1, y + s * .32], e = [x + s * .45, y - s * .3]; if (p < .4) { const q = p / .4; c.lineTo(lerp(x - s * .42, m[0], q), lerp(y, m[1], q)); } else { c.lineTo(m[0], m[1]); const q = (p - .4) / .6; c.lineTo(lerp(m[0], e[0], q), lerp(m[1], e[1], q)); } c.stroke(); c.restore(); }
function typed(s, t0, t, cps = 38) { return s.slice(0, clamp(Math.floor((t - t0) * cps), 0, s.length)); }
function typeSfx(t0, n, cps = 38) { for (let i = 0; i < n; i += 3) sfx(t0 + i / cps, 'type', .35); }

/* ---------- código con colores ---------- */
const KW = /\b(import|from|const|let|function|return|for|if|continue|new|export|default|of|else)\b/g;
function codeLine(s, x, y, size = 24) {
  c.font = F(size, 400, 'JB'); c.textBaseline = 'alphabetic'; c.textAlign = 'left';
  const toks = []; const re = /(\/\/.*$)|("[^"]*"|'[^']*')|\b(import|from|const|let|function|return|for|if|continue|new|export|default|of|else)\b|\b(\d+(?:\.\d+)?)\b|([A-Za-z_$][\w$]*)(?=\s*\()|([^\s"'\/\w]+|\s+|\w+|\/)/g;
  let m; let cx = x;
  while ((m = re.exec(s))) {
    const [tok] = m; let col = '#d7dce5';
    if (m[1]) col = '#6b7585'; else if (m[2]) col = '#a5d6a7'; else if (m[3]) col = '#f48fb1'; else if (m[4]) col = '#ffb86b'; else if (m[5]) col = '#82aaff';
    c.fillStyle = col; c.fillText(tok, cx, y); cx += c.measureText(tok).width; if (!tok) break;
  }
  return cx;
}
function editor(x, y, w, h, o) { // o: {files:[], active, lines:[{s, a, hl, err, strike}], top}
  c.fillStyle = '#0d1117'; c.fillRect(x, y, w, h);
  const sw = o.side ?? 230; c.fillStyle = '#0a0d13'; c.fillRect(x, y, sw, h); c.fillStyle = 'rgba(255,255,255,.05)'; c.fillRect(x + sw - 1, y, 1, h);
  txt('TERRON', x + 22, y + 38, { f: F(15, 700, 'JB'), col: '#5c6575', ls: 2 });
  (o.files || []).forEach((f, i) => { const fy = y + 62 + i * 40, k = f.k ?? 1; c.save(); c.globalAlpha *= k; if (f.n === o.active) { c.fillStyle = 'rgba(130,170,255,.12)'; c.fillRect(x + 8, fy - 4, sw - 16, 36); } c.fillStyle = f.col || '#82aaff'; c.fillRect(x + 24, fy + 7, 14, 16); txt(f.n, x + 50, fy + 21, { f: F(18, 400, 'JB'), col: f.n === o.active ? '#e6edf3' : '#8b93a7' }); if (f.kb) txt(f.kb, x + sw - 20, fy + 21, { f: F(15, 400, 'JB'), col: '#5c6575', al: 'right' }); c.restore(); });
  // pestaña
  const tx = x + sw; c.fillStyle = '#11151c'; c.fillRect(tx, y, w - sw, 46); c.fillStyle = '#0d1117'; c.fillRect(tx, y, 220, 46); c.fillStyle = '#82aaff'; c.fillRect(tx, y + 44, 220, 2);
  txt(o.active, tx + 24, y + 30, { f: F(17, 400, 'JB'), col: '#e6edf3' });
  const lh = o.lh ?? 38, x0 = tx + 70, y0 = y + 92 - (o.scroll || 0);
  c.save(); c.beginPath(); c.rect(tx, y + 46, w - sw, h - 46); c.clip();
  (o.lines || []).forEach((L, i) => {
    const ly = y0 + i * lh; if (ly < y + 40 || ly > y + h + lh) return;
    const a = L.a ?? 1; if (a <= 0) return; c.save(); c.globalAlpha *= a;
    if (L.hl) { c.fillStyle = L.hlc || `rgba(52,211,153,${.16 * L.hl})`; c.fillRect(tx, ly - lh * .72, w - sw, lh); }
    txt(String(i + 1), x0 - 22, ly, { f: F(18, 400, 'JB'), col: '#3d4654', al: 'right' });
    const ex = codeLine(L.s, x0, ly, o.size || 23);
    if (L.cursor) { c.fillStyle = '#e6edf3'; c.fillRect(ex + 2, ly - 22, 2.5, 28); }
    if (L.err) { c.strokeStyle = '#ff5370'; c.lineWidth = 2.5; c.beginPath(); const sx = x0 + (L.errFrom || 0); for (let k = 0; k < (ex - sx) / 6; k++) { const px = sx + k * 6; c.lineTo(px, ly + 8 + (k % 2 ? 3 : 0)); } c.stroke(); }
    if (L.strike) { c.fillStyle = '#ff5370'; c.fillRect(x0, ly - 9, (ex - x0) * L.strike, 3); }
    c.restore();
  });
  c.restore();
}

/* ---------- subtítulos ---------- */
let GROUPS = [];
function buildGroups() {
  GROUPS = []; let g = null;
  TL.words.forEach((wd, i) => {
    if (!g || g.p !== wd.p || g.w.length >= 6) { g = { p: wd.p, w: [] }; GROUPS.push(g); }
    g.w.push(wd); if (/[.?!:…]$/.test(wd.w) || (/,$/.test(wd.w) && g.w.length >= 3)) g = null;
  });
  GROUPS.forEach(g => { g.s = g.w[0].s; g.e = g.w[g.w.length - 1].e; }); GROUPS.forEach((g, i) => { const n = GROUPS[i + 1]; g.until = n && n.p === g.p ? n.s : g.e + .35; });
}
function captions(t, o = {}) {
  const g = GROUPS.find(g => t >= g.s - .04 && t < g.until && !(o.skip || []).includes(g.p)); if (!g) return;
  const y = o.y ?? 1012, f = F(44, 700); c.font = f; const sp = 13;
  const ws = g.w.map(w => w.w); const tot = ws.reduce((a, w) => a + c.measureText(w).width, 0) + sp * (ws.length - 1);
  let x = W / 2 - tot / 2; const k = eo(lin(t, g.s - .04, .16));
  c.save(); c.globalAlpha = k; c.shadowColor = 'rgba(0,0,0,.7)'; c.shadowBlur = 22; c.shadowOffsetY = 3;
  g.w.forEach(w => { const on = t >= w.s - .02; txt(w.w, x, y + (1 - k) * 12, { f, col: on ? '#ffffff' : 'rgba(255,255,255,.42)' }); x += c.measureText(w.w).width + sp; });
  c.restore();
}

/* ---------- datos de escenas ---------- */
const MAP_PATH = [[256, 430], [244, 352], [214, 280], [196, 214], [238, 150], [300, 118], [352, 100]];
function samplePath(k) { const n = MAP_PATH.length - 1, x = clamp(k) * n, i = Math.min(n - 1, Math.floor(x)), f = x - i; return [lerp(MAP_PATH[i][0], MAP_PATH[i + 1][0], f), lerp(MAP_PATH[i][1], MAP_PATH[i + 1][1], f)]; }
let REVEAL = null; // tiempo (0..1 del recorrido) en que cada chunk aparece
function buildReveal() { REVEAL = new Float32Array(32 * 32).fill(2); for (let s = 0; s <= 400; s++) { const k = s / 400, [px, pz] = samplePath(k), cx = Math.floor(px / 16), cz = Math.floor(pz / 16); for (let dz = -3; dz <= 3; dz++) for (let dx = -3; dx <= 3; dx++) { const X = cx + dx, Z = cz + dz; if (X < 0 || Z < 0 || X > 31 || Z > 31) continue; const j = X + Z * 32; if (REVEAL[j] > k) REVEAL[j] = k + (Math.abs(dx) + Math.abs(dz)) * .004; } } }

const TILES = [ // [nombre, índice en el atlas]
  ['Adobe', 18], ['Talavera', 19], ['Nopal', 16], ['Jade', 12],
  ['Pasto', 0], ['Arena', 4], ['Nieve', 13], ['Tablas', 9], ['Carbón', 11], ['Cristal', 20], ['Farol', 21], ['Tronco', 6]];
function tile(idx, x, y, s) { const a = img('/assets/atlas.png'); if (!a) return; c.save(); c.imageSmoothingEnabled = false; c.drawImage(a, (idx % 8) * 16, Math.floor(idx / 8) * 16, 16, 16, x, y, s, s); c.restore(); }

const CODE_MESH = [
  '// malla de un chunk: solo las caras que se ven',
  'function meshChunk(cx, cz) {',
  '  for (let y = 0; y < WH; y++)',
  '  for (let z = 0; z < CS; z++)',
  '  for (let x = 0; x < CS; x++) {',
  '    const id = chunk[x + z * CS + y * CS * CS];',
  '    if (id === AIR) continue;',
  '    for (const F of FACES) {',
  '      const nb = getB(wx + F.n[0], y + F.n[1], wz + F.n[2]);',
  '      if (isOpaque(nb)) continue; // cara escondida',
  '      const tile = BLOCKS[id].t[F.k];',
  '      const ao = vertexAO(wx, y, wz, F);',
  '      pushQuad(F, tile, ao);',
  '    }',
  '  }',
  '}',
  '',
  'function tick(dt) {',
  '  playerTick(dt);   // gravedad, salto, caída',
  '  mobsTick(dt);     // guajolotes, pecaríes, venados',
  '  hungerTick(dt);   // los elotes bajan',
  '  S.time = (S.time + dt / DAY_LEN) % 1;',
  '}',
];

/* ---------- escenas ---------- */
const FULL = { x: 0, y: 0, w: W, h: H };
let SC = [];
function scene(i, o) { SC[i] = { i, ...o }; }
function setup() {
  P = TL.paras; DUR = TL.dur; buildGroups(); buildReveal();
  const S = i => P[i].s, E = i => P[i].e;

  // 0 · gancho: el juego terminado, borroso, con suspenso
  scene(0, { full: true, rect: () => FULL, chrome: null,
    content(x, y, w, h, lt, t) {
      const bl = lerp(26, 12, eio(lin(lt, 0, 7))); clip('hook', lt * 30 * .9, x, y, w, h, { filter: `blur(${bl}px) saturate(1.15) brightness(.8)`, zoom: 1.12 + lt * .012 });
      const g = c.createRadialGradient(W / 2, H / 2, 200, W / 2, H / 2, 1100); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.75)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    },
    over(t, lt) {
      const lines = [['Este juego no existía', 'hace unas horas.'], ['Y al final, lo vas a', 'poder jugar tú.']];
      const s1 = at('Este', 0), s2 = at('Y', 0);
      const L = t < s2 - .1 ? 0 : 1, t0 = L ? s2 : s1, k = eo(lin(t, t0, .5));
      c.save(); c.globalAlpha = k * (1 - lin(t, E(0) + .15, .25)); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 30;
      lines[L].forEach((s, j) => txt(s, W / 2, 500 + j * 104 + (1 - k) * 24, { f: F(92, 700), al: 'center', col: '#fff', ls: -2 }));
      c.restore();
    } });
  sfx(0, 'riser', 1); sfx(S(0) + .2, 'drone', 1);

  // 1 · corte, título y la promesa con su URL
  const WIN1 = { x: 260, y: 112, w: 1400, h: 790 };
  scene(1, { rect: lt => lerpR(FULL, WIN1, eio(lin(lt, 1.7, .9))), chrome: lt => ({ url: 'agente.sfess.com/explorar/nota/terrone', urlP: lin(lt, 2.4, 1.3), a: lin(lt, 1.8, .6), r: lerp(0, 22, lin(lt, 1.7, .9)) }),
    content(x, y, w, h, lt, t) {
      if (lt < 2.2) clip('aerial', 40 + lt * 30, x, y, w, h); else clip('walk', (lt - 2.2) * 30 * .82, x, y, w, h);
      if (lt < 2.6) { c.fillStyle = `rgba(0,0,0,${.28 * (1 - lin(lt, 1.6, .8))})`; c.fillRect(x, y, w, h); }
    },
    over(t, lt) {
      if (lt < .22) { c.fillStyle = `rgba(255,255,255,${1 - lt / .22})`; c.fillRect(0, 0, W, H); }
      voxelBurst(lt);
      if (lt < 2.1) { // título
        const s = 'TERRÓN', fade = 1 - lin(lt, 1.5, .45); c.save(); c.globalAlpha = fade; c.font = F(230, 800); c.letterSpacing = '-4px';
        const tw = c.measureText(s).width; let x = W / 2 - tw / 2;
        [...s].forEach((ch, j) => { const k = spring(lin(lt, .12 + j * .06, 1.2) * 1.8); const cw = c.measureText(ch).width; c.save(); c.translate(x + cw / 2, 560); c.scale(k, k); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 40; txt(ch, 0, 0, { f: F(230, 800), al: 'center', col: '#fff' }); c.restore(); x += cw - 4; });
        c.letterSpacing = '0px';
        const k2 = eo(lin(lt, .7, .5)); c.globalAlpha = fade * k2; c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 20;
        txt('un juego de bloques hecho en la nube', W / 2, 660 + (1 - k2) * 14, { f: F(44, 600), al: 'center', col: '#fff' });
        c.restore();
      }
      ctaCard(t, at('Comenta', 1), E(1) + .3, { x: 1290, y: 770, w: 560, s: 1 });
    } });
  sfx(S(1), 'impact', 1); sfx(S(1) + .02, 'burst', .9); sfx(S(1) + 1.75, 'swipe', .8); typeSfx(S(1) + 2.4, 34, 26); sfx(at('Comenta', 1), 'notify', .9);

  // 2 · ¿qué necesita un juego así?
  const R2 = { x: 110, y: 110, w: 860, h: 800 }, SIDE2 = { x: 1010, y: 200, w: 800, h: 520 };
  const ITEMS = [
    ['Bloques', 'Bloques que puedas picar y poner', 'build', 0], ['mundo', 'Un mundo enorme', 'aerial', 0, 'Isla de 512 × 512 bloques, no infinito'],
    ['Cuevas', 'Cuevas con minerales', 'cave', 0], ['Animales', 'Animales', 'animals', 0], ['Enemigos', 'Enemigos de noche', 'night', 40],
    ['sobrevivir', 'Sobrevivir', 'eat', 0, 'Hambre, daño por caída, ahogo y muerte']];
  ITEMS.forEach(it => { it.t = at(it[0], 2); sfx(it.t, 'pop', .7); sfx(it.t + .45, 'check', .6); });
  const tMorir = at('morir', 2);
  scene(2, { rect: () => R2, chrome: () => ({ title: 'Plan · Terrón.md' }),
    content(x, y, w, h, lt, t) {
      c.fillStyle = '#fbfaf7'; c.fillRect(x, y, w, h);
      const kq = eo(lin(t, at('Primero', 2), .5)); c.save(); c.globalAlpha = kq;
      txt('¿Qué necesita', x + 60, y + 100, { f: F(56, 800), col: '#121418', ls: -1.5 }); txt('un juego así?', x + 60, y + 164, { f: F(56, 800), col: '#9aa0aa', ls: -1.5 }); c.restore();
      ITEMS.forEach((it, j) => {
        const k = eo(lin(t, it.t, .4)); if (k <= 0) return; const iy = y + 250 + j * 84;
        c.save(); c.globalAlpha = k; c.translate((1 - k) * 30, 0);
        check(x + 82, iy - 12, 19, lin(t, it.t + .45, .35));
        txt(it[1], x + 124, iy, { f: F(36, 700), col: '#121418', ls: -.5 });
        if (it[4]) txt(it[4], x + 124, iy + 34, { f: F(24, 500), col: '#7b818c' });
        c.restore();
      });
    },
    over(t, lt) {
      const t0 = ITEMS[0].t, k = spring(lin(t, t0 - .1, 1) * 1.8); if (k <= 0) return;
      let cur = ITEMS[0]; for (const it of ITEMS) if (t >= it.t) cur = it;
      const R = { x: SIDE2.x + SIDE2.w * (1 - k) / 2, y: SIDE2.y + SIDE2.h * (1 - k) / 2, w: SIDE2.w * k, h: SIDE2.h * k };
      const names = { build: 'Construir', aerial: 'Mundo', cave: 'Cuevas', animals: 'Animales', night: 'Nahuales', eat: 'Supervivencia' };
      win(R, { title: 'Terrón · ' + names[cur[2]] }, (x, y, w, h) => {
        const lt2 = t - cur.t;
        if (cur[2] === 'eat') { if (t < tMorir - 1.6) clip('eat', 10 + lt2 * 30, x, y, w, h); else { const f = (t - (tMorir - 1.6)) * 30; clip('fall', f, x, y, w, h); deathOverlay(x, y, w, h, lin(f, 58, 12), 'Caíste desde muy alto'); } }
        else clip(cur[2], cur[3] + lt2 * 30, x, y, w, h);
        const kk = lin(lt2, 0, .25); if (kk < 1) { c.fillStyle = `rgba(255,255,255,${(1 - kk) * .5})`; c.fillRect(x, y, w, h); }
      });
    } });
  sfx(ITEMS[0].t - .1, 'open', .7); sfx(tMorir - 1.6, 'whisper', .5); sfx(tMorir - 1.6 + 58 / 30, 'warning', .7);

  // 3 · el truco del mundo grande: chunks
  const R3 = { x: 470, y: 96, w: 980, h: 840 };
  const tCh = at('chunks', 3), tWalk = at('Caminas', 3), tAp = at('aparece', 3);
  scene(3, { rect: () => R3, chrome: () => ({ title: 'Mundo · 512 × 512 bloques' }),
    content(x, y, w, h, lt, t) {
      c.fillStyle = '#0b1220'; c.fillRect(x, y, w, h);
      const ms = 700, mx = x + (w - ms) / 2, my = y + 40, cs = ms / 32, map = img('/assets/map.png');
      const showAll = 1 - eio(lin(t, tCh - .1, .6)); // al decir chunks, el mapa se apaga y aparece por partes
      const walkK = eio(lin(t, tCh + .4, (E(3) - tCh - .4)));
      c.save(); c.imageSmoothingEnabled = false;
      if (map) { c.globalAlpha = .25 + .75 * showAll; c.drawImage(map, mx, my, ms, ms); c.globalAlpha = 1; }
      for (let j = 0; j < 1024; j++) { const X = j % 32, Z = Math.floor(j / 32), r = REVEAL[j]; const rk = showAll > .01 ? 0 : clamp((walkK - r) * 30); if (map && rk > 0) { const s = .55 + .45 * eback(rk); const cx0 = mx + X * cs + cs / 2, cz0 = my + Z * cs + cs / 2; c.drawImage(map, X * 16, Z * 16, 16, 16, cx0 - cs * s / 2, cz0 - cs * s / 2, cs * s, cs * s); } else if (showAll < .99) { c.fillStyle = `rgba(11,18,32,${(1 - showAll) * .82})`; c.fillRect(mx + X * cs, my + Z * cs, cs, cs); } }
      c.restore();
      c.strokeStyle = 'rgba(255,255,255,.09)'; c.lineWidth = 1; for (let k = 0; k <= 32; k++) { c.beginPath(); c.moveTo(mx + k * cs, my); c.lineTo(mx + k * cs, my + ms); c.moveTo(mx, my + k * cs); c.lineTo(mx + ms, my + k * cs); c.stroke(); }
      // jugador
      if (t > tCh + .2) { const [px, pz] = samplePath(walkK), sx = mx + px / 512 * ms, sy = my + pz / 512 * ms; const pr = 6 * cs * 3.5 / 3.5; c.strokeStyle = 'rgba(255,255,255,.55)'; c.setLineDash([6, 6]); c.strokeRect(sx - 3.5 * cs, sy - 3.5 * cs, 7 * cs, 7 * cs); c.setLineDash([]); c.beginPath(); c.arc(sx, sy, 9, 0, 6.283); c.fillStyle = '#fff'; c.fill(); c.beginPath(); c.arc(sx, sy, 9 + 10 * ((t * 1.5) % 1), 0, 6.283); c.strokeStyle = `rgba(255,255,255,${1 - (t * 1.5) % 1})`; c.lineWidth = 2; c.stroke(); }
      // cotas
      const kd = eo(lin(t, at('isla', 2) - 1, .1)) * showAll;
      c.save(); c.globalAlpha = .9 * Math.max(showAll, 0); c.strokeStyle = '#9fb3d1'; c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(mx, my + ms + 26); c.lineTo(mx + ms, my + ms + 26); c.stroke(); txt('512 bloques', mx + ms / 2, my + ms + 62, { f: F(22, 500, 'JB'), col: '#9fb3d1', al: 'center' }); c.restore();
      // un chunk de 16 × 16
      const t16 = at('dieciséis', 3), k16 = eo(lin(t, t16 - .2, .4)) * (1 - lin(t, tWalk, .4));
      if (k16 > 0) { const X = 15, Z = 24, bx = mx + X * cs, by = my + Z * cs; c.save(); c.globalAlpha = k16; c.strokeStyle = '#34D399'; c.lineWidth = 3; c.strokeRect(bx, by, cs, cs); c.beginPath(); c.moveTo(bx + cs, by); c.lineTo(bx + cs + 70, by - 60); c.stroke(); pill('1 chunk = 16 × 16', bx + cs + 70, by - 84, { bg: '#34D399', col: '#06261b', f: F(24, 700) }); c.restore(); }
    } });
  sfx(tCh, 'collapse', .7); sfx(at('dieciséis', 3) - .2, 'snap', .7); for (let k = 0; k < 14; k++) sfx(tCh + .5 + k * .5, 'tick', .3); sfx(tAp, 'reveal', .7);

  // 4 · la tecnología: three.js no, WebGL sí
  const R4 = { x: 120, y: 100, w: 1080, h: 820 }, PAN4 = { x: 1240, y: 170, w: 560, h: 680 };
  const tReact = at('React', 4), tThree = at('three.js', 4), tSolo = at('importar', 4), tGL = at('WebGL', 4), tSeis = at('seis', 4), tTreinta = at('treinta', 4), tMil4 = at('cuatrocientas', 4);
  const L2 = 'import * as THREE from "three";', L2b = 'const gl = canvas.getContext("webgl2"); // 3D a mano';
  scene(4, { rect: () => R4, chrome: () => ({ title: 'Terron.jsx — editor' }),
    content(x, y, w, h, lt, t) {
      const lines = [
        { s: 'import { useEffect, useRef, useState } from "react";', hl: lin(t, tReact, .3) * (1 - lin(t, tThree, .3)) },
        t < tGL ? { s: typed(L2, tThree, t, 30), cursor: t < tSolo, err: t > tSolo, errFrom: 0, strike: lin(t, tGL - .5, .4) } : { s: typed(L2b, tGL + .1, t, 34), hl: lin(t, tGL + .1, .3) },
        { s: '' }, { s: 'export default function Terron() {' }, { s: '  const ref = useRef(null);' },
        { s: '  useEffect(() => {', a: lin(t, tGL + .8, .3) }, { s: '    const game = createGame(ref.current);', a: lin(t, tGL + 1, .3) }, { s: '    return () => game.destroy();', a: lin(t, tGL + 1.2, .3) }, { s: '  }, []);', a: lin(t, tGL + 1.4, .3) },
        { s: '  return <canvas ref={ref} />;' }, { s: '}' }];
      editor(x, y, w, h, { files: [{ n: 'Terron.jsx' }], active: 'Terron.jsx', lines });
      const ke = eo(lin(t, tSolo, .3)) * (1 - lin(t, tGL - .3, .3));
      if (ke > 0) { c.save(); c.globalAlpha = ke; const bx = x + 330, by = y + 152; shadowBox(bx, by, 620, 112, 14); rr(bx, by, 620, 112, 14); c.fillStyle = '#1c1f27'; c.fill(); c.strokeStyle = '#ff5370'; c.lineWidth = 2; c.stroke();
        txt('No se puede importar "three"', bx + 24, by + 44, { f: F(26, 700), col: '#ff8a9a' }); txt('Una nota de SFESS solo importa react, motion, gsap', bx + 24, by + 84, { f: F(21, 500), col: '#aab2c0' }); c.restore(); }
    },
    over(t, lt) {
      const k = spring(lin(t, tSeis - .3, 1) * 1.8); if (k <= 0) return;
      const R = { x: PAN4.x + PAN4.w * (1 - k) / 2, y: PAN4.y + PAN4.h * (1 - k) / 2, w: PAN4.w * k, h: PAN4.h * k };
      win(R, { title: 'Un chunk' }, (x, y, w, h) => {
        c.fillStyle = '#0d1117'; c.fillRect(x, y, w, h);
        const rows = [[tSeis, 6015, 'bloques', '#d7dce5'], [tTreinta, 36092, 'caras si dibujas cada cubo', '#ff6b81'], [tMil4, 1415, 'caras que sí se ven', '#34D399']];
        rows.forEach(([t0, n, lab, col], j) => {
          const kk = eo(lin(t, t0 - .15, .35)); if (kk <= 0) return; const ry = y + 60 + j * 180;
          c.save(); c.globalAlpha = kk; const v = Math.round(n * eo(lin(t, t0 - .15, .9)));
          txt(v.toLocaleString('es-MX'), x + 40, ry + 70, { f: F(84, 800), col, ls: -2 }); txt(lab, x + 44, ry + 112, { f: F(25, 600), col: '#9aa3b2' });
          if (j) { c.fillStyle = 'rgba(255,255,255,.08)'; rr(x + 44, ry + 132, w - 88, 12, 6); c.fill(); c.fillStyle = col; rr(x + 44, ry + 132, Math.max(12, (w - 88) * (n / 36092) * eo(lin(t, t0, .8))), 12, 6); c.fill(); }
          c.restore();
        });
        const kr = eo(lin(t, tMil4 + 1.2, .5)); if (kr > 0) { c.save(); c.globalAlpha = kr; txt('25 veces menos trabajo', x + 44, y + h - 40, { f: F(28, 700), col: '#fff' }); c.restore(); }
      });
    } });
  sfx(tThree, 'type', .4); typeSfx(tThree, L2.length, 30); sfx(tSolo, 'error', .9); sfx(tGL - .5, 'delete', .7); typeSfx(tGL + .1, L2b.length, 34); sfx(tSeis - .3, 'open', .7); sfx(tSeis, 'pop', .7); sfx(tTreinta, 'warning', .6); sfx(tMil4, 'success', .8);

  // 5 · diseño con sabor a México
  const R5 = { x: 110, y: 110, w: 880, h: 790 }, SIDE5 = { x: 1030, y: 190, w: 780, h: 520 };
  const tAdobe = at('adobe', 5), tTal = at('talavera,', 5), tNop = at('nopales', 5), tJade = at('jade.', 5), tElote = at('elotes.', 5), tAni = at('Animales:', 5), tNah = at('nahuales.', 5);
  const T5 = [[0, tAdobe], [1, tTal], [2, tNop], [3, tJade]];
  scene(5, { rect: () => R5, chrome: () => ({ title: 'Paleta · texturas hechas con código' }),
    content(x, y, w, h, lt, t) {
      c.fillStyle = '#111319'; c.fillRect(x, y, w, h);
      T5.forEach(([j, t0]) => { const k = eback(lin(t, t0 - .1, .45)); if (k <= 0) return; const s = 170, tx = x + 50 + j * 200, ty = y + 70; c.save(); c.translate(tx + s / 2, ty + s / 2); c.scale(k, k); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 24; tile(TILES[j][1], -s / 2, -s / 2, s); c.restore(); c.save(); c.globalAlpha = clamp(k); txt(TILES[j][0], tx + s / 2, ty + s + 44, { f: F(30, 700), al: 'center', col: '#fff' }); c.restore(); });
      for (let j = 4; j < 12; j++) { const k = eo(lin(lt, .3 + (j - 4) * .06, .4)); const s = 82, tx = x + 50 + (j - 4) * 100, ty = y + 400; c.save(); c.globalAlpha = k * .9; tile(TILES[j][1], tx, ty + (1 - k) * 20, s); txt(TILES[j][0], tx + s / 2, ty + s + 30, { f: F(18, 600), al: 'center', col: '#8b93a7' }); c.restore(); }
      // barra de hambre: elotes (recorte real del juego)
      const ke = eo(lin(t, tElote - .3, .4)); if (ke > 0) { c.save(); c.globalAlpha = ke; const im = frameOf('eat', 4); const bx = x + 50, by = y + 580; rr(bx, by, w - 100, 110, 18); c.fillStyle = '#1a1d26'; c.fill(); if (im) { c.save(); rr(bx, by, w - 100, 110, 18); c.clip(); c.imageSmoothingEnabled = false; c.drawImage(im, 676, 612, 190, 28, bx + 270, by + 22, 760 * .62, 120 * .62); c.restore(); } txt('Hambre', bx + 34, by + 66, { f: F(30, 700), col: '#fff' }); c.restore(); }
    },
    over(t, lt) {
      const k = spring(lin(t, tAni - .2, 1) * 1.8); if (k <= 0) return;
      const R = { x: SIDE5.x + SIDE5.w * (1 - k) / 2, y: SIDE5.y + SIDE5.h * (1 - k) / 2, w: SIDE5.w * k, h: SIDE5.h * k };
      const night = t > tNah - .6;
      win(R, { title: night ? 'Terrón · de noche' : 'Terrón · animales' }, (x, y, w, h) => {
        if (!night) clip('animals', (t - tAni + .2) * 30, x, y, w, h); else { clip('night', 60 + (t - tNah + .6) * 30, x, y, w, h, { zoom: 1.15 }); const g = c.createRadialGradient(x + w / 2, y + h / 2, 80, x + w / 2, y + h / 2, w * .7); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(60,0,10,.55)'); c.fillStyle = g; c.fillRect(x, y, w, h); }
        if (!night) [['guajolote', at('guajolote,', 5)], ['pecarí', at('pecarí', 5)], ['venado', at('venado.', 5)]].forEach(([s, t0], j) => { const kk = eback(lin(t, t0 - .1, .4)); if (kk <= 0) return; c.save(); c.globalAlpha = clamp(kk); pill(s, x + 24 + j * 190, y + h - 70 + (1 - kk) * 20, { bg: 'rgba(10,12,18,.72)', f: F(26, 700) }); c.restore(); });
      });
    } });
  T5.forEach(([j, t0]) => sfx(t0 - .1, 'pop', .8)); sfx(tElote - .3, 'lift', .6); sfx(tAni - .2, 'open', .7); ['guajolote,', 'pecarí', 'venado.'].forEach(wd => sfx(at(wd, 5) - .1, 'bubble', .55)); sfx(tNah - .6, 'whisper', .7); sfx(tNah - .4, 'growl', 1);

  // 6 · se lo paso a Claude con el plan completo
  const R6 = { x: 340, y: 96, w: 1240, h: 840 };
  const tHaz = at('hazme', 6), tLe = at('le', 6, 1), tReglas = at('reglas.', 6);
  const PLAN = ['Haz un juego de bloques y supervivencia en React (JSX),', 'sin librerías 3D: WebGL puro, todo en una nota de SFESS.', '• Mundo: isla de 512 × 512 en chunks de 16 × 16', '• Bloques: pasto, piedra, adobe, talavera, nopal, jade', '• Animales: guajolote, pecarí, venado. De noche, nahuales', '• Sobrevivir: hambre (elotes), caída, ahogo y muerte', '• Estilo: pixel art propio, con sabor a México'];
  const planLen = PLAN.join('').length, tType0 = tLe - .2, cps6 = planLen / Math.max(1.5, tReglas - tType0);
  const tSend = tReglas + .5, tReply = tSend + 1.3, REPLY = 'Va. Empiezo por el mundo y los chunks, luego el motor en WebGL y al final la supervivencia. Te enseño cada versión.';
  scene(6, { rect: () => R6, chrome: () => ({ title: 'Claude' }),
    content(x, y, w, h, lt, t) {
      c.fillStyle = '#16171d'; c.fillRect(x, y, w, h);
      const ke0 = 1 - lin(t, tHaz - .4, .3); if (ke0 > 0) { c.save(); c.globalAlpha = ke0 * eo(lin(lt, .2, .5)); txt('¿Qué hacemos hoy?', x + w / 2, y + h / 2 - 40, { f: F(60, 800), al: 'center', col: '#e9eaef', ls: -1.5 }); txt('Pega tu plan y Claude lo construye contigo', x + w / 2, y + h / 2 + 14, { f: F(28, 500), al: 'center', col: '#8a8f9c' }); c.restore(); }
      // intento corto, tachado
      const kh = eo(lin(t, tHaz - .2, .3)) * (1 - lin(t, tLe - .4, .3)); if (kh > 0) { c.save(); c.globalAlpha = kh; const bw = 330, bx = x + w - bw - 50, by = y + 60; rr(bx, by, bw, 70, 22); c.fillStyle = '#2b2e3a'; c.fill(); txt('Hazme un juego', bx + 30, by + 45, { f: F(28, 600), col: '#e6e8ee' }); c.fillStyle = '#ff5370'; c.fillRect(bx + 26, by + 34, 230 * lin(t, tHaz + .5, .35), 3.5); c.restore(); }
      // plan completo
      if (t > tType0) {
        let left = Math.floor((t - tType0) * cps6); const shown = PLAN.map(s => { const r = s.slice(0, Math.max(0, left)); left -= s.length; return r; });
        const bw = 900, bx = x + w - bw - 50, by = y + 50, bh = 60 + PLAN.length * 44; const up = (t > tReply) ? eo(lin(t, tReply - .2, .5)) * 0 : 0;
        rr(bx, by - up, bw, bh, 26); c.fillStyle = '#2b2e3a'; c.fill();
        shown.forEach((s, j) => txt(s, bx + 34, by + 56 + j * 44 - up, { f: F(j < 2 ? 27 : 26, j < 2 ? 600 : 500), col: j < 2 ? '#f1f2f6' : '#cfd3dc' }));
        const ks = lin(t, tSend, .25); if (ks > 0 && ks < 1) { c.strokeStyle = `rgba(130,170,255,${1 - ks})`; c.lineWidth = 3; rr(bx - 6 * ks, by - 6 * ks, bw + 12 * ks, bh + 12 * ks, 30); c.stroke(); }
      }
      // respuesta
      if (t > tSend + .3) {
        const ry = y + 460; txt('Claude', x + 60, ry, { f: F(24, 700), col: '#d9a27c' });
        if (t < tReply) [0, 1, 2].forEach(j => { c.beginPath(); c.arc(x + 76 + j * 26, ry + 50, 8, 0, 6.283); c.fillStyle = `rgba(255,255,255,${.3 + .6 * Math.max(0, Math.sin(t * 9 - j))})`; c.fill(); });
        else { const s = typed(REPLY, tReply, t, 55); const words = s.split(' '); let line = '', ly = ry + 56; c.font = F(30, 500); words.forEach(wd => { if (c.measureText(line + wd).width > 1040) { txt(line, x + 60, ly, { f: F(30, 500), col: '#e9eaef' }); line = ''; ly += 46; } line += wd + ' '; }); txt(line, x + 60, ly, { f: F(30, 500), col: '#e9eaef' }); }
      }
      // caja de texto
      rr(x + 50, y + h - 100, w - 100, 64, 20); c.fillStyle = '#20222b'; c.fill(); txt('Escribe un mensaje…', x + 80, y + h - 58, { f: F(24, 500), col: '#5f6472' });
    } });
  sfx(tHaz - .2, 'pop', .5); sfx(tHaz + .5, 'delete', .6); typeSfx(tType0, planLen, cps6); sfx(tSend, 'send', .9); sfx(tReply, 'receive', .8);

  // 7 · desarrollo: versión tras versión
  const R7 = { x: 70, y: 100, w: 850, h: 820 }, GAME7 = { x: 960, y: 150, w: 890, h: 560 };
  const ST = [['cubos', 'Cubos de colores'], ['texturas', 'Texturas en pixel art'], ['Sombras', 'Sombras en las esquinas'], ['Agua,', 'Agua, árboles y cuevas'], ['Animales', 'Animales que caminan'], ['ciclo', 'Ciclo de día y noche']].map(([wd, lab], j) => ({ j, lab, t: at(wd, 7) }));
  ST.forEach((s, j) => { s.e = ST[j + 1] ? ST[j + 1].t : E(7) + .4; sfx(s.t, 'swipe', .5); });
  scene(7, { rect: () => R7, chrome: () => ({ title: 'motor.js — editor' }),
    content(x, y, w, h, lt, t) {
      const n = Math.floor(clamp((t - S(7)) / (E(7) - S(7))) * CODE_MESH.length * 1.05);
      const lines = CODE_MESH.map((s, i) => ({ s, a: i < n ? 1 : 0, hl: i === 9 ? lin(t, ST[2].t - 1, .3) * (1 - lin(t, ST[3].t, .3)) : 0 }));
      editor(x, y, w, h, { files: [{ n: 'mundo.js' }, { n: 'motor.js' }, { n: 'Terron.jsx' }], active: 'motor.js', lines, side: 190, size: 20, lh: 32, scroll: Math.max(0, n - 18) * 32 });
    },
    over(t, lt) {
      const k = spring(lin(t, S(7) - .1, 1) * 1.8); if (k <= 0) return;
      let cur = ST[0]; for (const s of ST) if (t >= s.t) cur = s;
      const R = { x: GAME7.x + GAME7.w * (1 - k) / 2, y: GAME7.y + GAME7.h * (1 - k) / 2, w: GAME7.w * k, h: GAME7.h * k };
      win(R, { title: `Terrón · versión ${cur.j + 1}` }, (x, y, w, h) => {
        const seg = cur.j === 5 ? [300, 329] : [60 * cur.j + 4, 60 * cur.j + 59]; const p = clamp((t - cur.t) / (cur.e - cur.t)); clip('evo', lerp(seg[0], seg[1], t < ST[0].t ? 0 : p), x, y, w, h);
        const kk = lin(t, cur.t, .2); if (kk < 1 && t > ST[0].t) { c.fillStyle = `rgba(255,255,255,${(1 - kk) * .6})`; c.fillRect(x, y, w, h); }
      });
      // etiqueta de la versión
      const kl = eo(lin(t, cur.t, .35)); c.save(); c.globalAlpha = k * (t < ST[0].t ? lin(t, S(7) + .3, .3) : 1);
      txt(`v${cur.j + 1}`, GAME7.x + 6, GAME7.y + GAME7.h + 78, { f: F(30, 400, 'JB'), col: '#34D399' });
      c.globalAlpha *= kl; txt(t < ST[0].t ? 'Primera versión' : cur.lab, GAME7.x + 80, GAME7.y + GAME7.h + 80 + (1 - kl) * 16, { f: F(50, 800), col: '#fff', ls: -1 }); c.restore();
      // puntos de progreso
      ST.forEach((s, j) => { c.beginPath(); c.arc(GAME7.x + 14 + j * 30, GAME7.y + GAME7.h + 122, 7, 0, 6.283); c.fillStyle = t >= s.t ? '#34D399' : 'rgba(255,255,255,.2)'; c.fill(); });
    } });
  for (let k = 0; k < 30; k++) sfx(S(7) + k * .5, 'type', .22);

  // 8 · las fallas y cómo se arreglaron
  const R8 = { x: 260, y: 100, w: 1400, h: 810 };
  const tNota = at('nota', 8), tTres = at('tres.', 8), tNoche = at('noche', 8), tLuna = at('luna.', 8), tPvp = at('PvP', 8), tNah8 = at('nahuales.', 8);
  scene(8, { rect: () => R8, chrome: () => ({ title: 'Pruebas' }),
    content(x, y, w, h, lt, t) {
      c.fillStyle = '#0f1117'; c.fillRect(x, y, w, h);
      if (t < tNoche - .3) { // a) la nota no cabía
        const cx = x + w / 2, k3 = eio(lin(t, tTres - .2, .7));
        const big = { n: 'Terron.jsx', kb: '83 KB' }, parts = [{ n: 'mundo.js', kb: '30 KB' }, { n: 'motor.js', kb: '47 KB' }, { n: 'Terron.jsx', kb: '9 KB' }];
        const row = (r, ry, a, col) => { c.save(); c.globalAlpha = a; rr(cx - 330, ry, 660, 92, 18); c.fillStyle = '#1a1d26'; c.fill(); c.strokeStyle = col || 'rgba(255,255,255,.08)'; c.lineWidth = 2; c.stroke(); c.fillStyle = '#82aaff'; c.fillRect(cx - 290, ry + 30, 26, 32); txt(r.n, cx - 240, ry + 58, { f: F(32, 400, 'JB'), col: '#e6edf3' }); txt(r.kb, cx + 300, ry + 58, { f: F(30, 700), col: col ? '#ff8a9a' : '#9aa3b2', al: 'right' }); c.restore(); };
        row(big, y + 300 - k3 * 140, 1 - k3, lin(t, tNota + .3, .2) > 0 && k3 < 1 ? '#ff5370' : null);
        parts.forEach((r, j) => { const kk = eback(lin(t, tTres - .1 + j * .12, .45)); if (kk > 0) row(r, y + 200 + j * 120 + (1 - kk) * 40, clamp(kk), '#34D399'); });
        const ke = eo(lin(t, tNota + .3, .3)) * (1 - lin(t, tTres - .3, .3)); if (ke > 0) { c.save(); c.globalAlpha = ke; pill('Los datos son demasiado grandes', cx, y + 160 - (1 - ke) * 20, { al: 'center', bg: '#3a1720', stroke: '#ff5370', col: '#ff8a9a', f: F(28, 700), h: 60 }); c.restore(); }
      } else if (t < tPvp - .3) { // b) de noche no se veía nada
        const pw = (w - 90) / 2, ph = h - 160, f = 80 + (t - tNoche) * 30;
        const wipe = eio(lin(t, tLuna - 1.2, .9));
        clip('night', f, x + 30, y + 70, pw, ph, { filter: 'brightness(.28)' });
        clip('night', f, x + 60 + pw, y + 70, pw, ph, { filter: `brightness(${lerp(.28, 1, wipe)})` });
        pill('Antes', x + 54, y + 94, { bg: 'rgba(0,0,0,.6)', f: F(24, 700) }); pill('Después: más luz de luna', x + 84 + pw, y + 94, { bg: 'rgba(0,0,0,.6)', f: F(24, 700), col: wipe > .5 ? '#34D399' : '#fff' });
      } else { // c) PvP necesita servidor
        const kf = eio(lin(t, tNah8 - .5, .6));
        if (kf < 1) { c.save(); c.globalAlpha = 1 - kf; const cy = y + h / 2 - 20, cx = x + w / 2;
          const box = (s, bx, by, bw, col) => { rr(bx - bw / 2, by - 50, bw, 100, 22); c.fillStyle = '#1a1d26'; c.fill(); c.strokeStyle = col; c.lineWidth = 2.5; c.stroke(); txt(s, bx, by + 11, { f: F(30, 700), col: '#fff', al: 'center' }); };
          c.strokeStyle = 'rgba(255,255,255,.35)'; c.setLineDash([10, 10]); c.lineWidth = 3; c.beginPath(); c.moveTo(cx - 420, cy); c.lineTo(cx + 420, cy); c.stroke(); c.setLineDash([]);
          box('Jugador 1', cx - 470, cy, 260, 'rgba(255,255,255,.2)'); box('Jugador 2', cx + 470, cy, 260, 'rgba(255,255,255,.2)'); box('Servidor multijugador', cx, cy, 420, '#ff5370');
          const kx = eo(lin(t, tPvp + 1.4, .4)); if (kx > 0) { c.strokeStyle = '#ff5370'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(cx - 60 * kx, cy - 90 - 60 * kx); c.lineTo(cx + 60 * kx, cy - 90 + 60 * kx); c.moveTo(cx + 60 * kx, cy - 90 - 60 * kx); c.lineTo(cx - 60 * kx, cy - 90 + 60 * kx); c.stroke(); }
          txt('Una nota corre sola, sin servidor', cx, cy + 140, { f: F(30, 600), col: '#9aa3b2', al: 'center' }); c.restore(); }
        if (kf > 0) { c.save(); c.globalAlpha = kf; clip('night', 120 + (t - tNah8 + .5) * 30, x, y, w, h); c.restore(); }
      }
    } });
  sfx(tNota + .3, 'error', .9); [0, 1, 2].forEach(j => sfx(tTres - .1 + j * .12, 'snap', .6)); sfx(tNoche - .3, 'swipe', .6); sfx(tLuna - 1.2, 'toggle-on', .7); sfx(tPvp - .3, 'swipe', .6); sfx(tPvp + 1.4, 'buzz', .7); sfx(tNah8 - .5, 'whisper', .6);

  // 9 · subirlo a SFESS con su conector MCP
  const R9 = { x: 330, y: 110, w: 1260, h: 780 };
  const tSub = at('subo', 9), tNotaN = at('nota,', 9), tServ = at('servidor', 9), tDom = at('dominio,', 9), tEnl = at('enlace.', 9);
  const TERM = [['› Sube Terrón a mi SFESS', '#ffffff', 0], ['⏺ sfess · create_component_note  "Terron mundo"', '#c9d1d9', .9, '30 KB'], ['⏺ sfess · create_component_note  "Terron motor"', '#c9d1d9', 1.6, '47 KB'], ['⏺ sfess · create_component_note  "Terrón · juego"', '#c9d1d9', 2.3, '9 KB'], ['Listo: el código ya está en tu SFESS.', '#34D399', 3.1]];
  scene(9, { rect: () => R9, chrome: () => ({ title: 'Terminal · Claude Code' }),
    content(x, y, w, h, lt, t) {
      c.fillStyle = '#0b0d12'; c.fillRect(x, y, w, h);
      TERM.forEach(([s, col, d, kb], j) => { const t0 = tSub + d - .3; if (t < t0) return; const ty = y + 80 + j * 66; const sh = typed(s, t0, t, 70); txt(sh, x + 50, ty, { f: F(27, j ? 400 : 700, 'JB'), col }); if (kb && t > t0 + .55) { check(x + w - 150, ty - 9, 15, lin(t, t0 + .55, .3)); txt(kb, x + w - 50, ty, { f: F(24, 400, 'JB'), col: '#7d8597', al: 'right' }); } });
      [['Sin servidor', tServ], ['Sin dominio', tDom], ['Se abre con un enlace', tEnl]].forEach(([s, t0], j) => { const k = eback(lin(t, t0 - .15, .4)); if (k <= 0) return; c.save(); c.globalAlpha = clamp(k); pill(s, x + 50 + [0, 260, 520][j], y + h - 130 + (1 - k) * 20, { bg: j === 2 ? '#34D399' : 'rgba(255,255,255,.1)', col: j === 2 ? '#06261b' : '#fff', f: F(28, 700), h: 62 }); c.restore(); });
    } });
  TERM.forEach(([s, , d, kb], j) => { sfx(tSub + d - .3, j ? 'connect' : 'send', .5); if (kb) sfx(tSub + d + .25, 'check', .6); }); [tServ, tDom, tEnl].forEach(t0 => sfx(t0 - .15, 'pop', .6));

  // 10 · aquí está Terrón: la URL y el juego
  const R10 = { x: 150, y: 92, w: 1620, h: 850 }, R10b = { x: 70, y: 130, w: 880, h: 560 };
  const tT10 = at('Terrón.', 10), tPic = at('Picas,', 10), tCon = at('construyes,', 10), tCom = at('comes…', 10), tSob = at('sobrevives', 10), tOtros = at('otros', 10), tNaves = at('naves', 10), tPul = at('pulpo', 10);
  const CUTS = [[S(10) - .3, 'walk', 30], [tPic - .1, 'mining', 15], [tCon - .1, 'build', 25], [tCom - .1, 'eat', 12], [tSob - .1, 'night', 130]];
  scene(10, { rect: lt => lerpR(R10, R10b, eio(lin(S(10) + lt, tOtros - .2, .8))), chrome: () => ({ url: 'agente.sfess.com/explorar/nota/terrone', urlP: 1 }),
    content(x, y, w, h, lt, t) {
      let cur = CUTS[0]; for (const k of CUTS) if (t >= k[0]) cur = k;
      const pg = img('/assets/terrone-page.png'); c.fillStyle = '#fff'; c.fillRect(x, y, w, h);
      // la página real se acerca al escenario del juego conforme avanza la escena
      const zk = eio(lin(lt, .4, 1.4)); const s0 = w / 1149, s1 = Math.max(w / 796, h / 515) * 1.0, sc = lerp(s0, s1, zk);
      const ox = lerp(0, 23, zk), oy = lerp(0, 123, zk); const px = x - ox * sc, py = y - oy * sc;
      if (pg) c.drawImage(pg, px, py, 1149 * sc, 728 * sc);
      const sx = px + 23 * sc, sy = py + 123 * sc, sw = 796 * sc, sh = 515 * sc;
      c.save(); rr(sx, sy, sw, sh, 10 * sc / s0 * .5); c.clip(); clip(cur[1], cur[2] + (t - cur[0]) * 30, sx, sy, sw, sh);
      const kk = lin(t, cur[0], .15); if (kk < 1) { c.fillStyle = `rgba(255,255,255,${(1 - kk) * .5})`; c.fillRect(sx, sy, sw, sh); } c.restore();
    },
    over(t, lt) {
      const shot = (R, url, src, k) => { if (k <= 0) return; const RR = { x: R.x, y: R.y + (1 - k) * 60, w: R.w, h: R.h }; c.save(); c.globalAlpha = clamp(k); win(RR, { url }, (x, y, w, h) => cover(img(src), x, y, w, h, { fy: 0 })); c.restore(); };
      shot({ x: 980, y: 130, w: 880, h: 560 }, 'agente.sfess.com/explorar/nota/pixel-shooter', '/assets/pixel-page.png', eo(lin(t, tNaves - .2, .5)));
      shot({ x: 520, y: 380, w: 880, h: 560 }, 'Pulpo de SFESS', '/assets/pulpo-page.png', eo(lin(t, tPul - .2, .5)));
    } });
  CUTS.forEach(k => sfx(k[0], 'whisper', .5)); typeSfx(S(10) - .2, 40, 40); sfx(tOtros - .2, 'collapse', .6); sfx(tNaves - .2, 'lift', .7); sfx(tPul - .2, 'lift', .7);

  // 11 · cierre: pregunta y llamado a comentar
  scene(11, { rect: lt => lerpR(R10b, { x: 960, y: 540, w: 0, h: 0 }, eio(lin(lt, 0, .6))), chrome: lt => ({ url: '', a: 1 - lin(lt, 0, .5) }),
    content(x, y, w, h, lt, t) { c.save(); c.globalAlpha = 1 - lin(lt, 0, .5); clip('night', 200, x, y, w, h); c.restore(); },
    over(t, lt) {
      const kq = eo(lin(t, S(11), .5)) * (1 - lin(t, at('Comenta', 11) - .3, .4));
      if (kq > 0) { c.save(); c.globalAlpha = kq; txt('¿Qué le agregarías?', W / 2, 330 + (1 - kq) * 20, { f: F(96, 800), al: 'center', ls: -2 });
        [['Multijugador', at('multijugador', 11), 0], ['Herramientas', at('herramientas?', 11), 1]].forEach(([s, t0, j]) => { const k = eback(lin(t, t0 - .15, .45)); if (k <= 0) return; const bx = W / 2 - 470 + j * 500, by = 420; c.save(); c.globalAlpha *= clamp(k); c.translate(bx + 220, by + 150); c.scale(.85 + .15 * k, .85 + .15 * k); c.translate(-220, -150); shadowBox(0, 0, 440, 300, 28); rr(0, 0, 440, 300, 28); c.fillStyle = '#fbfaf7'; c.fill();
          if (j === 0) { [[150, 110], [290, 110]].forEach(([px, py]) => { c.beginPath(); c.arc(px, py - 22, 26, 0, 6.283); c.fillStyle = '#121418'; c.fill(); rr(px - 40, py + 10, 80, 50, 20); c.fill(); }); c.strokeStyle = '#34D399'; c.lineWidth = 5; c.setLineDash([10, 9]); c.beginPath(); c.moveTo(190, 110); c.lineTo(250, 110); c.stroke(); c.setLineDash([]); }
          else { c.save(); c.translate(220, 115); c.rotate(-.7); c.fillStyle = '#8a5a2b'; c.fillRect(-9, -10, 18, 110); c.fillStyle = '#5b6270'; rr(-70, -40, 140, 34, 14); c.fill(); c.restore(); }
          txt(s, 220, 250, { f: F(40, 800), al: 'center', col: '#121418' }); c.restore(); }); c.restore(); }
      ctaCard(t, at('Comenta', 11) - .2, DUR + 1, { x: W / 2 - 400, y: 330, w: 800, s: 1.35 });
      const ke = eo(lin(t, at('Comenta', 11) + .6, .6)); if (ke > 0) { c.save(); c.globalAlpha = ke; txt('Contenido de SFESS', W / 2, 838, { f: F(40, 700), al: 'center' }); txt('SPM · CPM', W / 2, 892, { f: F(24, 400, 'JB'), al: 'center', col: 'rgba(255,255,255,.7)', ls: 3 }); c.restore(); }
    } });
  ['multijugador', 'herramientas?'].forEach(wd => sfx(at(wd, 11) - .15, 'pop', .7)); sfx(at('Comenta', 11) - .2, 'notify', .9); sfx(at('Comenta', 11) + .6, 'chime', .6);

  // límites de escenas
  SC.forEach((s, i) => { s.t0 = i === 0 ? 0 : P[i].s - .25; s.t1 = i < SC.length - 1 ? P[i + 1].s - .25 : DUR; });
  SC[1].t0 = P[1].s; SC[0].t1 = P[1].s;
  SFX.sort((a, b) => a.t - b.t);
}

/* ---------- piezas sueltas ---------- */
function deathOverlay(x, y, w, h, k, cause) { if (k <= 0) return; c.save(); c.globalAlpha = k; c.fillStyle = 'rgba(110,8,16,.55)'; c.fillRect(x, y, w, h); txt('Moriste', x + w / 2, y + h / 2 - 6, { f: F(64, 800), al: 'center', col: '#fff' }); txt(cause, x + w / 2, y + h / 2 + 44, { f: F(28, 600), al: 'center', col: 'rgba(255,255,255,.85)' }); c.restore(); }
function ctaCard(t, t0, t1, o) {
  const k = spring(lin(t, t0 - .05, 1) * 1.8), out = lin(t, t1 - .3, .3); if (k <= 0 || out >= 1) return;
  const s = o.s || 1, w = o.w, hgt = 150 * s; c.save(); c.globalAlpha = 1 - out; c.translate(o.x + w / 2, o.y + hgt / 2 + (1 - k) * 80); c.scale(.8 + .2 * k, .8 + .2 * k); c.translate(-w / 2, -hgt / 2);
  shadowBox(0, 0, w, hgt, 30 * s); rr(0, 0, w, hgt, 30 * s); c.fillStyle = '#ffffff'; c.fill();
  // icono de comentario
  const ix = 38 * s, iy = 36 * s, is = 78 * s; rr(ix, iy, is, is * .78, 18 * s); c.fillStyle = '#34D399'; c.fill(); c.beginPath(); c.moveTo(ix + is * .22, iy + is * .74); c.lineTo(ix + is * .18, iy + is * 1.0); c.lineTo(ix + is * .48, iy + is * .74); c.fill();
  [0, 1, 2].forEach(j => { c.beginPath(); c.arc(ix + is * (.3 + j * .2), iy + is * .39, 5.5 * s, 0, 6.283); c.fillStyle = '#06261b'; c.fill(); });
  txt('Comenta TERRÓN', 140 * s, 74 * s, { f: F(44 * s, 800), col: '#0d0f14', ls: -1 }); txt('y te digo cómo hacer el tuyo', 140 * s, 114 * s, { f: F(27 * s, 600), col: '#5b616d' });
  c.restore();
}
const VOX = Array.from({ length: 90 }, (_, i) => { let s = i * 9301 + 49297; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; return { a: r() * 6.283, v: 500 + r() * 1300, sz: 10 + r() * 26, col: ['#7ac74f', '#5a8f3a', '#c9a46b', '#8a8f98', '#e9f2ff', '#3ddc97'][Math.floor(r() * 6)], rot: r() * 6, vr: (r() - .5) * 8, vy: r() * 300 }; });
function voxelBurst(lt) { if (lt > 1.2) return; const k = lt; c.save(); VOX.forEach(p => { const x = W / 2 + Math.cos(p.a) * p.v * eo(k / 1.2), y = H / 2 + Math.sin(p.a) * p.v * .6 * eo(k / 1.2) + 400 * k * k; c.globalAlpha = 1 - k / 1.2; c.save(); c.translate(x, y); c.rotate(p.rot + p.vr * k); c.fillStyle = p.col; c.fillRect(-p.sz / 2, -p.sz / 2, p.sz, p.sz); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(-p.sz / 2, p.sz * .15, p.sz, p.sz * .35); c.restore(); }); c.restore(); }
function topBar(t, a = 1) { if (a <= 0) return; c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(8,9,14,.45)'; c.fillRect(0, 0, W, 38); txt('Terrón', 28, 25, { f: F(18, 700) }); ['Archivo', 'Editar', 'Ver', 'Ventana'].forEach((s, j) => txt(s, 120 + j * 100, 25, { f: F(18, 500), col: 'rgba(255,255,255,.75)' })); txt('mié 23 dic  6:40 p. m.', W - 28, 25, { f: F(18, 500), al: 'right', col: 'rgba(255,255,255,.8)' }); c.restore(); }

/* ---------- cuadro ---------- */
function sceneAt(t) { for (const s of SC) if (t >= s.t0 && t < s.t1) return s; return SC[SC.length - 1]; }
function drawFrame(t) {
  const s = sceneAt(t), lt = t - s.t0;
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.filter = 'none';
  const deskA = s.i === 0 ? 0 : s.i === 1 ? lin(lt, 1.7, .6) : 1;
  if (deskA > 0) bg(t, .62, 0); else { c.fillStyle = '#000'; c.fillRect(0, 0, W, H); }
  topBar(t, deskA);
  // ventana principal con su transformación entre escenas
  const prev = SC[s.i - 1]; const mk = (s.i >= 2 && prev) ? eio(lin(lt, 0, .7)) : 1;
  let R = s.rect(lt); if (mk < 1) R = lerpR(prev.rect(prev.t1 - prev.t0), R, mk);
  const ch = s.chrome ? s.chrome(lt) : null;
  const drawContent = (sc, ltc, alpha) => { c.save(); c.globalAlpha = alpha; if (sc.chrome) inWindow(R, (x, y, w, h) => sc.content(x, y, w, h, ltc, t), { r: (ch && ch.r) ?? 22 }); else sc.content(R.x, R.y, R.w, R.h, ltc, t); c.restore(); };
  if (R.w > 2 && R.h > 2) {
    if (ch) windowChrome(R, ch);
    const kc = mk < 1 ? lin(lt, .05, .4) : 1;
    if (kc < 1 && prev) { drawContent(prev, prev.t1 - prev.t0, 1); drawContent(s, lt, kc); } else drawContent(s, lt, 1);
  }
  if (s.over) s.over(t, lt);
  if (prev && prev.over && lt < .4 && s.i >= 2) { c.save(); c.globalAlpha = 1 - eo(lin(lt, 0, .4)); prev.over(t, t - prev.t0); c.restore(); }
  if (!VERT) captions(t, { skip: [0] });
  grainOver(t, .8);
}
window.RENDER = async t => { drawFrame(t); for (let k = 0; k < 4 && NEED.size; k++) { await loadNeeded(); drawFrame(t); } if (VERT) composeV(t); return true; };

/* ---------- versión vertical (TikTok): misma escena, recortada y con subtítulos grandes ---------- */
const SM = document.createElement('canvas'); SM.width = 160; SM.height = 90; const smc = SM.getContext('2d');
function composeV(t) {
  const o = OUT.getContext('2d'), VW = 1080, VH = 1920;
  o.setTransform(1, 0, 0, 1, 0, 0); o.globalAlpha = 1; o.filter = 'none';
  smc.drawImage(cv, 0, 0, 160, 90); o.imageSmoothingEnabled = true; o.imageSmoothingQuality = 'high';
  o.drawImage(SM, 80 - 25.3, 0, 50.6, 90, 0, 0, VW, VH); o.fillStyle = 'rgba(4,5,10,.5)'; o.fillRect(0, 0, VW, VH);
  const CX = 100, CWd = 1720, s = VW / CWd, fh = H * s, fy = 600;
  o.save(); o.shadowColor = 'rgba(0,0,0,.6)'; o.shadowBlur = 50; o.shadowOffsetY = 20; o.fillStyle = '#000'; o.beginPath(); o.roundRect(0, fy, VW, fh, 0); o.fill(); o.restore();
  o.drawImage(cv, CX, 0, CWd, H, 0, fy, VW, fh);
  // título fijo arriba
  o.save(); o.textAlign = 'center'; o.textBaseline = 'alphabetic'; o.fillStyle = '#fff'; o.shadowColor = 'rgba(0,0,0,.55)'; o.shadowBlur = 24;
  o.font = F(88, 800); o.letterSpacing = '-2px'; o.fillText('Creé un juego', VW / 2, 300); o.fillText('en la nube con IA', VW / 2, 400); o.letterSpacing = '0px'; o.restore();
  // subtítulos grandes debajo
  const g = GROUPS.find(g => t >= g.s - .04 && t < g.until); if (!g || g.p === 0 && false) return;
  const f = F(66, 800); o.font = f; const sp = 18, maxW = 960; const lines = [[]]; let lw = 0;
  g.w.forEach(w => { const ww = o.measureText(w.w).width; if (lw + ww > maxW && lines[lines.length - 1].length) { lines.push([]); lw = 0; } lines[lines.length - 1].push(w); lw += ww + sp; });
  const k = eo(lin(t, g.s - .04, .16)); o.save(); o.globalAlpha = k; o.shadowColor = 'rgba(0,0,0,.75)'; o.shadowBlur = 26; o.textBaseline = 'alphabetic'; o.textAlign = 'left';
  lines.forEach((L, li) => { const tot = L.reduce((a, w) => a + o.measureText(w.w).width, 0) + sp * (L.length - 1); let x = VW / 2 - tot / 2; const y = fy + fh + 150 + li * 86 + (1 - k) * 14;
    L.forEach(w => { o.fillStyle = t >= w.s - .02 ? '#ffffff' : 'rgba(255,255,255,.42)'; o.fillText(w.w, x, y); x += o.measureText(w.w).width + sp; }); });
  o.restore();
}
window.READY = (async () => {
  const fonts = [['ID', 'InterDisplay-Medium.otf', 500], ['ID', 'InterDisplay-SemiBold.otf', 600], ['ID', 'InterDisplay-Bold.otf', 700], ['ID', 'InterDisplay-ExtraBold.otf', 800], ['JB', 'JetBrainsMono-Regular.ttf', 400], ['JB', 'JetBrainsMono-Bold.ttf', 700]];
  await Promise.all(fonts.map(async ([fam, f, wt]) => { const ff = new FontFace(fam, `url(fonts/${f})`, { weight: String(wt) }); await ff.load(); document.fonts.add(ff); }));
  TL = await (await fetch('timeline.json')).json();
  setup();
  for (const src of ['/assets/terrone-page.png', '/assets/map.png', '/assets/atlas.png', '/assets/pixel-page.png', '/assets/pulpo-page.png']) img(src);
  await loadNeeded();
  return { dur: DUR, sfx: SFX.length };
})();
