// Video demo "Faro": render puro por tiempo. RENDER(t) dibuja el cuadro t (segundos) en #c.
const W = 1920, H = 1080, FPS = 30, BAR = 52;
const cv = document.getElementById('c'), c = cv.getContext('2d');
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
const NF = { n1: 450, n2: 360, n4: 450, n5: 900, n6: 450, dawn: 90 };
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
  txt(o.proj || 'FARO', x + 22, y + 38, { f: F(15, 700, 'JB'), col: '#5c6575', ls: 2 });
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

