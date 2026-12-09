/** @componente looks
 *  @tipo ayudante
 *  @que Paleta y tipografía de titulares por video ("look" en el spec): ingenieria (hoja técnica), editorial (papel cálido), noche (índigo oscuro), natural (verdes y ocres), tecno (negro y lima). Letra siempre redondeada: Nunito (ingenieria, editorial, tecno) o Fredoka (noche, natural). Los títulos grandes de richText usan DISPLAY.
 *  @cuando Siempre: elígelo en el plan y no repitas el del video anterior.
 *  @ejemplo {"format":"horizontal","look":"editorial","scenes":[…]}
 */
/** @componente transiciones
 *  @tipo ayudante
 *  @que Transiciones motion graphics sin sonido ("tr" en la escena): rise (la nueva escena sube como hoja y la anterior se hunde), portal (un marco "portal":[x,y,w,h] de la escena actual crece y se convierte en la siguiente), slide (empuje lateral con paralaje), fade. Antiguas: zoom, whip, wipe, iris.
 *  @cuando En cada cambio de escena; alterna y usa portal cuando un elemento de la escena lleva a la siguiente (p. ej. la ventana de la terminal se vuelve la página).
 *  @ejemplo {"type":"laptop","tr":"portal","portal":[0.3,0.3,0.4,0.4]}
 */
/* SFESS Video Studio — núcleo: utilidades, tema, texto, fondos, shaders, cámara. Todo es función pura de t. */
/** @componente richText
 *  @tipo ayuda
 *  @que Texto en máscara palabra por palabra con marcas: *concepto* (solo color de acento, sin subrayado), ~advertencia~ (coral), ^dato^ (ámbar). Tipografía redondeada (Nunito) con tracking ajustado.
 *  @cuando Cualquier titular o texto en pantalla que deba entrar al ritmo de la voz.
 *  @ejemplo richText(c, "Esto es un *embedding*", x, y, t, { size: 72 * U, t0: .2, maxW: W * .6 })
 */
/** @componente pill
 *  @tipo ayuda
 *  @que Etiqueta técnica: línea fina + texto mono en mayúsculas que se revela (reemplaza a los badges; sin fondo ni puntos).
 *  @cuando Antetítulos, rótulos de escena, etiquetas de conexiones.
 *  @ejemplo pill(c, "001 / Fundamentos", x, y, t, t0, { rule: 48 })
 */
/** @componente springCam
 *  @tipo ayuda
 *  @que Cámara con resorte (camarógrafo virtual): sigue un objetivo con inercia natural; determinista (mismo t = mismo cuadro).
 *  @cuando Seguir la escritura, la punta del plumón o cualquier cosa que se mueva.
 *  @ejemplo const cam = springCam(sc, 'clave', t, tt => ({ x, y, z: 1.6, w: 7 }))
 */
/** @componente stage3d
 *  @tipo ayuda
 *  @que Escenario 3D WebGL: proyecta una escena sin fondo como objeto en perspectiva (rotación, distancia, sombra, brillo). Lo activa "style":"demo" (o "stage":true por escena) en pantallas.
 *  @cuando Videos de demo o publicidad: pantallas que flotan y giran.
 *  @ejemplo {"style":"demo"}  ó  {"type":"laptop","stage":true,"tilt":[{"at":"palabra","ry":-6,"rx":3}]}
 */
/** @componente background
 *  @tipo ayuda
 *  @que Fondos: 2d (cuadrícula técnica), 3d (piso en perspectiva y alambres), plain; shaders WebGL aurora, mesh y topo SOLO detrás de pantallas (browser, phone, laptop, monitor, terminal, code).
 *  @cuando Lo llama cada escena; elige con "bg" en la escena o "codeBg" en el spec.
 *  @ejemplo {"type":"terminal","bg":"topo"}
 */
const S = window.SPEC;
const W = S.w, H = S.h, VERT = H > W;
const cv = document.getElementById('c'); cv.width = W; cv.height = H;
const ctx = cv.getContext('2d');
const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
const offA = mk(), offB = mk(), ca = offA.getContext('2d'), cb = offB.getContext('2d');

/* ---------- utilidades ---------- */
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lin = (t, a, d) => clamp((t - a) / d);
const eo = x => 1 - Math.pow(1 - clamp(x), 3);
const eio = x => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const eback = x => { x = clamp(x); const c = 1.70158; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const lerp = (a, b, t) => a + (b - a) * t;
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const rgb = h => h[0] === '#' ? [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)) : (h.match(/\d+(\.\d+)?/g) || [0, 0, 0]).slice(0, 3).map(Number);
const mix = (a, b, t) => { const A = rgb(a), B = rgb(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], clamp(t)))).join(',')})`; };
const alpha = (h, a) => { const [r, g, b] = rgb(h); return `rgba(${r},${g},${b},${a})`; };
const SANS = '"Round", "Nunito", "ISans", system-ui, sans-serif';
const LABEL = '"GMono", "Geist Mono", monospace';   // etiquetas técnicas
const HAND = '"Marker", cursive';                      // pizarra
const MONO = '"JBM", "JetBrains Mono", "DejaVu Sans Mono", monospace';
const font = (w, s, f = SANS) => `${w} ${s}px ${f}`;
/* tipografía: titulares con tracking cerrado, etiquetas mono con tracking abierto */
function type(c, w, s, f = SANS, track) { c.font = font(w, s, f); c.letterSpacing = (track != null ? track : (f === SANS && s >= 44 ? -.022 : 0)) * s + 'px'; }
const SCREENS = new Set(['browser', 'terminal', 'code', 'phone', 'laptop', 'monitor']);

const TH = {
  claro: { bg0: '#FFFFFF', tints: ['#EEF3FF', '#FFF4E6', '#F1ECFF', '#EAFBF4', '#FDEFF0'], ink: '#0F172A', sub: '#64748B',
    grid: 'rgba(15,23,42,0.06)', card: '#FFFFFF', line: '#E2E8F0', azul: '#2F5BEA', ambar: '#F59E0B', ambarT: '#B45309',
    coral: '#E5484D', verde: '#10B981', verdeT: '#047857', violeta: '#7C5CFA', shadow: 'rgba(15,23,42,0.18)' },
  oscuro: { bg0: '#0B1020', tints: ['#141B34', '#1B1530', '#0F2230', '#1F1A12', '#1A1424'], ink: '#E8ECF5', sub: '#94A3B8',
    grid: 'rgba(255,255,255,0.05)', card: '#121A30', line: '#26304D', azul: '#7C98FF', ambar: '#FBBF24', ambarT: '#FBBF24',
    coral: '#FF6B6F', verde: '#34D399', verdeT: '#34D399', violeta: '#A78BFA', shadow: 'rgba(0,0,0,0.45)' }
};
/* LOOKS: cada video elige paleta y tipografía de titulares ("look" en el spec) */
const LOOKS = {
  ingenieria: { theme: 'claro', display: SANS, dw: 800 },
  editorial: { theme: 'claro', display: SANS, dw: 800,
    c: { bg0: '#F6F1E7', tints: ['#EFE6D6', '#F3E9DA', '#EDE7DA', '#F1EADF', '#EFE4D5'], ink: '#1F1B16', sub: '#6B6258', azul: '#B4442A', violeta: '#7A5C3E', verde: '#3D6B4F', verdeT: '#3D6B4F', ambar: '#C98A2B', ambarT: '#9A5B12', coral: '#B4442A', grid: 'rgba(31,27,22,0.06)' } },
  noche: { theme: 'oscuro', display: '"Fred", "Fredoka", sans-serif', dw: 700,
    c: { bg0: '#0D1020', tints: ['#171A35', '#1B1433', '#0F2233', '#181A2E', '#1E1530'], azul: '#8EA2FF', violeta: '#B79CFF', verde: '#3DD9B3', verdeT: '#3DD9B3' } },
  natural: { theme: 'claro', display: '"Fred", "Fredoka", sans-serif', dw: 700,
    c: { bg0: '#F3F4EE', tints: ['#E7EEDF', '#EEF0E2', '#E3ECE4', '#F2EEDD', '#E8EDE6'], ink: '#18261E', sub: '#5E6B62', azul: '#2F6B4F', violeta: '#5E7D3A', verde: '#2F6B4F', verdeT: '#2F6B4F', ambar: '#D49A2E', ambarT: '#8E5E0E', coral: '#C2533B', grid: 'rgba(24,38,30,0.06)' } },
  tecno: { theme: 'oscuro', display: SANS, dw: 800,
    c: { bg0: '#07090C', tints: ['#0E1216', '#10140F', '#0C1117', '#12110C', '#0E0F14'], azul: '#C6F432', violeta: '#7CE7FF', verde: '#C6F432', verdeT: '#C6F432', ambar: '#FFB547', ambarT: '#FFB547' } }
};
const LOOK = LOOKS[S.look] || LOOKS.ingenieria;
if (!S.theme) S.theme = LOOK.theme || 'claro';
const P = { ...TH[S.theme], ...(LOOK.c || {}) };
const DISPLAY = LOOK.display || SANS;
const COL = n => ({ azul: P.azul, ambar: P.ambarT, coral: P.coral, verde: P.verdeT, violeta: P.violeta, ink: P.ink, sub: P.sub }[n] || n || P.ink);
const U = VERT ? W / 1080 : H / 1080; // unidad de escala tipográfica

function rrect(c, x, y, w, h, r, keep) { r = Math.min(r, w / 2, h / 2); if (!keep) c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function shadow(c, on, blur = 30, oy = 10, col = P.shadow) { if (on) { c.shadowColor = col; c.shadowBlur = blur; c.shadowOffsetY = oy; } else { c.shadowColor = 'transparent'; c.shadowBlur = 0; c.shadowOffsetY = 0; } }

/* ---------- imágenes ---------- */
const IMG = {};
function img(src) { return IMG[src]; }

/* ---------- texto rico en máscara ----------
   Marcas: *ámbar*  ~coral~  ^azul^ . Cada palabra sube desde abajo recortada. */
function parseRich(s) {
  const out = []; let st = null;
  String(s).split(/\s+/).filter(Boolean).forEach(tok => {
    let w = tok;
    if (!st && '*~^'.includes(w[0]) && w.length > 1) { st = w[0]; w = w.slice(1); }
    let close = false;
    if (st) { const m = w.match(/^(.*?)([*~^])([.,:;!?)…"]*)$/); if (m && m[2] === st) { w = m[1] + m[3]; close = true; } }
    out.push({ w, st }); if (close) st = null;
  });
  return out;
}
function layoutRich(c, s, size, weight, maxW, fam = SANS) {
  type(c, weight, size, fam);
  const words = parseRich(s), sp = c.measureText(' ').width, lines = [[]]; let lw = 0;
  words.forEach(o => { o.wd = c.measureText(o.w).width; if (lw > 0 && lw + sp + o.wd > maxW) { lines.push([]); lw = 0; } lines[lines.length - 1].push(o); lw += (lw > 0 ? sp : 0) + o.wd; });
  return { lines, sp };
}
/* o: {size, weight, color, align:'left'|'center', maxW, t0, step, out, lh, fam, dur} → devuelve alto */
function richText(c, s, x, y, t, o = {}) {
  const size = o.size || 60 * U, big = size >= 46 * U && !o.fam, weight = big ? (LOOK.dw || 700) : (o.weight || 700), defCol = DARKBG ? '#F1F5F9' : P.ink, fam = o.fam || (big ? DISPLAY : SANS), lh = (o.lh || 1.16) * size;
  const L = layoutRich(c, s, size, weight, o.maxW || W * .8, fam);
  let idx = 0;
  L.lines.forEach((ln, li) => {
    const tw = ln.reduce((a, w) => a + w.wd, 0) + L.sp * (ln.length - 1);
    let cx = o.align === 'center' ? x - tw / 2 : o.align === 'right' ? x - tw : x;
    const by = y + li * lh;
    ln.forEach(wd => {
      const ta = (o.t0 || 0) + idx * (o.step ?? .07); idx++;
      const p = eo((t - ta) / (o.dur || .45));
      const q = o.out != null ? eio((t - o.out - idx * .02) / .35) : 0;
      if (p <= 0 || q >= 1) { cx += wd.wd + L.sp; return; }
      const dy = (1 - p) * size * 1.15 - q * size * 1.15;
      c.save(); c.beginPath(); c.rect(cx - 4, by - size * 1.0, wd.wd + 8, size * 1.32); c.clip();
      let col = o.color === P.sub && DARKBG ? '#CBD5E1' : (o.color || defCol);
      if (wd.st === '*') {
        col = DARKBG ? '#8FA8FF' : P.azul;   // concepto: solo color de acento, sin subrayado
      } else if (wd.st === '~') col = P.coral; else if (wd.st === '^') col = P.ambarT;
      type(c, weight, size, fam); c.fillStyle = col; c.textBaseline = 'alphabetic'; c.textAlign = 'left';
      c.fillText(wd.w, cx, by + dy); c.restore();
      cx += wd.wd + L.sp;
    });
  });
  return L.lines.length * lh;
}
/* etiqueta técnica (reemplaza a los "badges"): línea fina + texto mono en mayúsculas que se revela de izquierda a derecha */
function pill(c, text, x, y, t, t0, o = {}) {
  const p = lin(t, t0, .7); if (p <= 0) return 0;
  const size = o.size || 22 * U, col = o.color ? COL(o.color) : (DARKBG ? '#CBD5E1' : P.sub), rule = (o.rule ?? 36) * U;
  type(c, 500, size, LABEL, .14); const txt = String(text).toUpperCase(), tw = c.measureText(txt).width, total = rule + (rule ? 16 * U : 0) + tw;
  const bx = o.align === 'center' ? x - total / 2 : o.align === 'right' ? x - total : x, cy = y + size * .9;
  c.save(); c.fillStyle = col; c.strokeStyle = col; c.lineWidth = Math.max(1.5, 2 * U);
  if (rule) { c.beginPath(); c.moveTo(bx, cy); c.lineTo(bx + rule * eo(p * 1.6), cy); c.stroke(); }
  const tx = bx + (rule ? rule + 16 * U : 0), rv = eo((p - .2) / .8);
  c.beginPath(); c.rect(tx - 2, cy - size, (tw + 6) * rv, size * 2); c.clip();
  c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillText(txt, tx, cy + 1); c.restore();
  c.letterSpacing = '0px'; return size * 1.8;
}

/* ---------- fondos con shader (WebGL): aurora (oscuro), malla (claro), topo (líneas topográficas) ---------- */
const SHADERS = { aurora: 0, mesh: 1, topo: 2 };
const SH_COL = {
  aurora: [[.035, .04, .11], [.18, .12, .52], [.10, .45, .78], [.62, .28, .85]],
  mesh: [[.97, .97, 1.0], [.80, .86, 1.0], [.95, .84, 1.0], [.82, .97, .93]],
  topo: [[.04, .06, .13], [.09, .12, .26], [.35, .55, 1.0], [.55, .70, 1.0]] };
const FRAG = `precision highp float;
uniform vec2 r; uniform float t; uniform vec2 off; uniform int mode; uniform vec3 c0,c1,c2,c3;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
void main(){
  vec2 p=(gl_FragCoord.xy-.5*r)/r.y+off; float tt=t*.06; vec3 col;
  if(mode==0){
    vec2 q=vec2(fbm(p*1.5+tt),fbm(p*1.5-tt+5.2));
    vec2 w=vec2(fbm(p*1.3+2.2*q+vec2(1.7,9.2)+tt*1.4),fbm(p*1.3+2.2*q+vec2(8.3,2.8)-tt));
    float f=fbm(p*1.1+2.6*w);
    col=mix(c0,c1,clamp(f*f*2.2,0.,1.));
    col=mix(col,c2,clamp(length(q)-.45,0.,1.)*.85);
    col=mix(col,c3,clamp(w.y*w.y*1.6-.15,0.,1.)*.6);
    col+=c2*pow(clamp(1.-abs(p.y*1.3+sin(p.x*1.6+t*.22)*.35-f*.6+.1),0.,1.),14.)*.45;
    col*=.55+.6*f;
  } else if(mode==1){
    vec2 a=vec2(sin(tt*2.1)*.6,cos(tt*1.7)*.4),b=vec2(cos(tt*1.3+2.)*.7,sin(tt*1.9+1.)*.45),c=vec2(sin(tt*1.6+4.)*.5,cos(tt*2.3+3.)*.5);
    float wa=exp(-3.*dot(p-a,p-a)),wb=exp(-3.*dot(p-b,p-b)),wc=exp(-3.*dot(p-c,p-c));
    col=c0; col=mix(col,c1,wa*.9); col=mix(col,c2,wb*.85); col=mix(col,c3,wc*.8);
    col+=(fbm(p*3.+tt)-.5)*.04;
  } else {
    float f=fbm(p*1.3+vec2(tt,-tt*.7)+fbm(p*.8-tt)*.8);
    float k=f*14.; float line=smoothstep(.08,0.,abs(fract(k)-.5)-.42);
    float major=smoothstep(.06,0.,abs(fract(k/5.)-.5)-.47);
    col=mix(c0,c1,f); col+=c2*line*.10+c3*major*.16*smoothstep(.3,.7,f);
  }
  vec2 uv=gl_FragCoord.xy/r; col*=mode==1?1.:1.-.35*pow(length(uv-.5)*1.3,2.);
  col+=(h(gl_FragCoord.xy+fract(t*7.))-.5)*.022;
  gl_FragColor=vec4(col,1.);
}`;
let GL = null;
function glInit() {
  const cv2 = document.createElement('canvas'); cv2.width = Math.round(W * .5); cv2.height = Math.round(H * .5);
  const gl = cv2.getContext('webgl', { preserveDrawingBuffer: true, antialias: false }); if (!gl) return (GL = false);
  const sh = (ty, src) => { const o = gl.createShader(ty); gl.shaderSource(o, src); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}')); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr); gl.useProgram(pr);
  const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const u = {}; ['r', 't', 'off', 'mode', 'c0', 'c1', 'c2', 'c3'].forEach(k => u[k] = gl.getUniformLocation(pr, k));
  return (GL = { gl, cv: cv2, u });
}
function shaderBg(c, mode, t, px, py, colors) {
  if (GL === null) glInit(); if (!GL) return false;
  const { gl, cv: g, u } = GL; gl.viewport(0, 0, g.width, g.height);
  gl.uniform2f(u.r, g.width, g.height); gl.uniform1f(u.t, t); gl.uniform2f(u.off, px / H * .25, -py / H * .25); gl.uniform1i(u.mode, SHADERS[mode]);
  (colors || SH_COL[mode]).forEach((cc, i) => gl.uniform3f(u['c' + i], ...(typeof cc === 'string' ? rgb(cc).map(v => v / 255) : cc)));
  gl.drawArrays(gl.TRIANGLES, 0, 3); c.drawImage(g, 0, 0, W, H); return true;
}

/* ---------- fondos: 2d (cuadrícula) y 3d (piso en perspectiva + poliedros) ---------- */
const POLY = (() => {
  const g = (1 + Math.sqrt(5)) / 2;
  const ico = [[-1, g, 0], [1, g, 0], [-1, -g, 0], [1, -g, 0], [0, -1, g], [0, 1, g], [0, -1, -g], [0, 1, -g], [g, 0, -1], [g, 0, 1], [-g, 0, -1], [-g, 0, 1]];
  const icoE = []; for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) { const d = ico[i].map((v, k) => v - ico[j][k]); if (Math.abs(Math.hypot(...d) - 2) < .01) icoE.push([i, j]); }
  const cube = []; for (let i = 0; i < 8; i++) cube.push([i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1]);
  const cubeE = []; for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) { const d = cube[i].map((v, k) => v - cube[j][k]); if (Math.abs(Math.hypot(...d) - 2) < .01) cubeE.push([i, j]); }
  const oct = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].map(v => v.map(x => x * 1.5));
  const octE = []; for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) if (!(Math.floor(i / 2) === Math.floor(j / 2))) octE.push([i, j]);
  return [{ v: ico, e: icoE }, { v: cube, e: cubeE }, { v: oct, e: octE }];
})();
/* fondo de portada: degradado sobrio por look + halo detrás del visual + grano fino (nunca colores al azar) */
const HERO = { ingenieria: ['#FBFCFE', '#E6ECF6', '#7C98FF'], editorial: ['#FBF7F0', '#EEE3D2', '#C98A5B'], noche: ['#161B36', '#090C18', '#8EA2FF'],
  natural: ['#FAFBF6', '#E5ECE1', '#6FA58A'], tecno: ['#12161D', '#06080B', '#C6F432'] };
let HEROGRAIN = null;
function heroBg(c, sc, t) {
  const [a, b, glow] = sc.heroColors || HERO[S.look] || HERO.ingenieria, g = c.createLinearGradient(0, 0, W * .35, H);
  g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const gx = (sc.layout === 'center' || sc.layout === 'top' || VERT) ? W / 2 : W * .7, gy = sc.layout === 'top' || VERT ? H * .3 : H * .45, br = Math.max(W, H) * .5;
  const r = c.createRadialGradient(gx, gy, 0, gx, gy, br); r.addColorStop(0, alpha(glow, .16 + .03 * Math.sin(t * .8))); r.addColorStop(1, alpha(glow, 0)); c.fillStyle = r; c.fillRect(0, 0, W, H);
  if (!HEROGRAIN) { HEROGRAIN = document.createElement('canvas'); HEROGRAIN.width = HEROGRAIN.height = 256; const q = HEROGRAIN.getContext('2d');
    for (let i = 0; i < 5000; i++) { q.fillStyle = `rgba(${hash(i) > .5 ? 255 : 0},${hash(i) > .5 ? 255 : 0},${hash(i) > .5 ? 255 : 0},${hash(i * 7.1) * .05})`; q.fillRect(hash(i * 1.3) * 256, hash(i * 2.9) * 256, 1, 1); } }
  c.fillStyle = c.createPattern(HEROGRAIN, 'repeat'); c.fillRect(0, 0, W, H);
  const v = c.createRadialGradient(W / 2, H / 2, H * .5, W / 2, H / 2, H * 1.1); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, alpha(S.theme === 'oscuro' ? '#000000' : '#1E2430', .12)); c.fillStyle = v; c.fillRect(0, 0, W, H);
}
function background(c, sc, t, cam) {
  if (NOBG) return;
  if (sc.type === 'hook' || sc.hero) { heroBg(c, sc, t); return; }   // escenario 3D: el fondo lo pone el orquestador, la escena va transparente
  const sm =SCREENS.has(sc.type) ? (SHADERS[sc.bg] != null ? sc.bg : (S.codeBg || 'aurora')) : null;  // shader SOLO detrás de pantallas
  if (sm && SHADERS[sm] != null && shaderBg(c, sm, t + (sc.idx || 0) * 13.7, cam ? cam.x - W / 2 : 0, cam ? cam.y - H / 2 : 0, sc.bgColors)) return;
  if (S.art === 'acuarela' && typeof watercolor === 'function') { const pal = { ...(PAL[S.paperPalette || sc.palette || 'sepia'] || PAL.sepia) }; const bg = watercolor({ ...sc, palette: S.paperPalette || sc.palette }, pal), px = cam ? (cam.x - W / 2) * .12 : 0, py = cam ? (cam.y - H / 2) * .12 : 0; c.drawImage(bg, -px - 40, -py - 40, W + 80, H + 80); return; }
  const tint = P.tints[(sc.idx || 0) % P.tints.length];
  const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, P.bg0); g.addColorStop(1, tint); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const px = cam ? (cam.x - W / 2) : 0, py = cam ? (cam.y - H / 2) : 0;
  // manchas
  [[.22, .25, P.violeta], [.8, .75, P.azul]].forEach(([bx, by, col], i) => {
    const x = bx * W + Math.sin(t * .23 + i * 2) * 80 - px * .1, y = by * H + Math.cos(t * .19 + i) * 60 - py * .1;
    const r = c.createRadialGradient(x, y, 0, x, y, Math.max(W, H) * .5); r.addColorStop(0, alpha(col, S.theme === 'oscuro' ? .10 : .05)); r.addColorStop(1, alpha(col, 0));
    c.fillStyle = r; c.fillRect(0, 0, W, H);
  });
  const mode = sc.bg || S.bg || '2d';
  if (mode === '3d') bg3d(c, sc, t, px, py); else if (mode !== 'plain') {
    const step = 30 * U, ox = -((px * .3) % (step * 4)), oy = -((py * .3) % (step * 4));
    [[step, .035], [step * 4, .075]].forEach(([st, a]) => { c.strokeStyle = alpha(S.theme === 'oscuro' ? '#FFFFFF' : '#0F172A', a); c.lineWidth = 1; c.beginPath();
      for (let x = ox; x < W; x += st) { c.moveTo(Math.round(x) + .5, 0); c.lineTo(Math.round(x) + .5, H); }
      for (let y = oy; y < H; y += st) { c.moveTo(0, Math.round(y) + .5); c.lineTo(W, Math.round(y) + .5); } c.stroke(); });
  }

}
function bg3d(c, sc, t, px, py) {
  const hz = H * (VERT ? .58 : .64) - py * .05, f = H * .9, ch = H * .55;
  c.save();
  const fade = c.createLinearGradient(0, hz, 0, H); fade.addColorStop(0, alpha(P.azul, 0)); fade.addColorStop(1, alpha(P.azul, S.theme === 'oscuro' ? .5 : .28));
  c.strokeStyle = fade; c.lineWidth = 1.4; c.beginPath();
  const off = (t * .9) % 1;
  for (let k = 0; k < 28; k++) { const z = 1 + k - off; const y = hz + ch / z * (f / H) * 1.2; if (y > H) continue; c.moveTo(0, y); c.lineTo(W, y); }
  const vx = W / 2 - px * .15;
  for (let k = -24; k <= 24; k++) { const xb = vx + k * W * .09; c.moveTo(vx + (xb - vx) * .02, hz); c.lineTo(vx + (xb - vx) * 3.2, H * 1.6); }
  c.stroke(); c.restore();
  // horizonte suave
  const hg = c.createLinearGradient(0, hz - 120, 0, hz + 20); hg.addColorStop(0, alpha(P.bg0, 0)); hg.addColorStop(1, alpha(P.bg0, .85));
  c.fillStyle = hg; c.fillRect(0, hz - 120, W, 140);
  // poliedros de alambre
  const objs = VERT ? [[.18, .16, 120], [.85, .30, 90], [.75, .08, 60]] : [[.1, .22, 120], [.9, .2, 100], [.78, .52, 60]];
  objs.forEach(([ox, oy, r], i) => {
    const P3 = POLY[(i + (sc.idx || 0)) % 3], a = t * (.35 + .1 * i) + i, b = t * (.25 + .07 * i) + i * 2;
    const cx = ox * W - px * (.25 + .1 * i) + Math.sin(t * .5 + i) * 18, cy = oy * H - py * (.25 + .1 * i) + Math.cos(t * .4 + i) * 14;
    const pr = P3.v.map(([x, y, z]) => {
      let x1 = x * Math.cos(a) - z * Math.sin(a), z1 = x * Math.sin(a) + z * Math.cos(a);
      let y1 = y * Math.cos(b) - z1 * Math.sin(b), z2 = y * Math.sin(b) + z1 * Math.cos(b);
      const s = 4 / (4 + z2); return [cx + x1 * r * U * s * .55, cy + y1 * r * U * s * .55, z2];
    });
    c.strokeStyle = alpha(S.theme === 'oscuro' ? '#C7D2FE' : P.ink, i ? .16 : .24); c.lineWidth = 1.3 * U;
    c.beginPath(); P3.e.forEach(([m, n]) => { c.moveTo(pr[m][0], pr[m][1]); c.lineTo(pr[n][0], pr[n][1]); }); c.stroke();
  });
}

/* ---------- escenario 3D (estilo "demo"): la pantalla como objeto en perspectiva real (WebGL) ---------- */
let NOBG = false;   // cuando es true, background() no pinta: la escena se dibuja transparente para proyectarla en 3D
let GL3 = null;
function stageInit() {
  const cv3 = document.createElement('canvas'); cv3.width = W; cv3.height = H;
  const gl = cv3.getContext('webgl', { preserveDrawingBuffer: true, premultipliedAlpha: true, alpha: true, antialias: true }); if (!gl) return (GL3 = false);
  const sh = (ty, src) => { const o = gl.createShader(ty); gl.shaderSource(o, src); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, `attribute vec2 uv; uniform mat3 R; uniform float dist, f, asp, hs, sh; uniform vec2 off; varying vec2 v;
    void main(){ v = uv; float s = 1. + sh * .07; vec3 p = vec3((uv.x - .5) * 2. * asp * hs * s, (.5 - uv.y) * 2. * hs * s, 0.);
      p = R * p; p += vec3(0., -sh * hs * .09, sh * .12); p.z += dist; gl_Position = vec4((p.x + off.x) * f / asp, (p.y + off.y) * f, 0., p.z); }`));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, `precision highp float; varying vec2 v; uniform sampler2D tex; uniform float sh, gloss;
    void main(){ if (sh > .5) { float e = min(min(v.x, 1. - v.x), min(v.y, 1. - v.y)); float a = smoothstep(0., .09, e) * .42; gl_FragColor = vec4(0., 0., 0., a); return; }
      vec4 c = texture2D(tex, v); float g = smoothstep(.0, .5, 1. - abs(v.x + v.y * .6 - .55 - gloss) * 3.) * .07; gl_FragColor = vec4(c.rgb + g * c.a, c.a); }`));
  gl.linkProgram(pr); gl.useProgram(pr);
  const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'uv'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR)); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE));
  const u = {}; ['R', 'dist', 'f', 'asp', 'hs', 'sh', 'off', 'gloss', 'tex'].forEach(k => u[k] = gl.getUniformLocation(pr, k));
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  return (GL3 = { gl, cv: cv3, u });
}
/* proyecta el canvas "src" (escena sin fondo) como plano 3D; rot = {rx, ry, rz} en grados, dist = distancia de cámara */
function stage3d(c, src, rot, dist, gloss = 0, off = [0, 0]) {
  if (GL3 === null) stageInit(); if (!GL3) { c.drawImage(src, 0, 0); return; }
  const { gl, cv: g, u } = GL3, d2r = Math.PI / 180, ax = rot.rx * d2r, ay = rot.ry * d2r, az = (rot.rz || 0) * d2r;
  const cx = Math.cos(ax), sx = Math.sin(ax), cy = Math.cos(ay), sy = Math.sin(ay), cz = Math.cos(az), sz = Math.sin(az);
  // R = Ry * Rx * Rz (columnas para GLSL)
  const Rz = [cz, sz, 0, -sz, cz, 0, 0, 0, 1], Rx = [1, 0, 0, 0, cx, sx, 0, -sx, cx], Ry = [cy, 0, -sy, 0, 1, 0, sy, 0, cy];
  const mm = (A, B) => { const o = []; for (let col = 0; col < 3; col++) for (let row = 0; row < 3; row++) { let s = 0; for (let k = 0; k < 3; k++) s += A[k * 3 + row] * B[col * 3 + k]; o.push(s); } return o; };
  const R = mm(Ry, mm(Rx, Rz)), f = 1 / Math.tan(15 * d2r);
  gl.viewport(0, 0, g.width, g.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
  gl.uniformMatrix3fv(u.R, false, new Float32Array(R)); gl.uniform1f(u.dist, dist); gl.uniform1f(u.f, f); gl.uniform1f(u.asp, W / H); gl.uniform1f(u.hs, 4.2 / f * .96);
  gl.uniform2f(u.off, off[0], off[1]); gl.uniform1f(u.gloss, gloss); gl.uniform1i(u.tex, 0);
  gl.uniform1f(u.sh, 1); gl.drawArrays(gl.TRIANGLES, 0, 6);   // sombra suave
  gl.uniform1f(u.sh, 0); gl.drawArrays(gl.TRIANGLES, 0, 6);   // pantalla
  c.drawImage(g, 0, 0);
}
/* ¿hay algo que leer ahora (escritura o resaltado)? -> 1; la pantalla 3D se endereza para que se lea */
function readingAt(sc, tt) {
  const on = (a, d) => tt >= a - .3 && tt <= a + d + .4;
  if ((sc.typing || []).some(ty => on(ty.t, typeDur(ty.text, ty.cps || 14)))) return 1;
  if ((sc.highlight || []).some(h => on(h.t, h.d || 2.6))) return 1;
  if (sc.type === 'terminal' && (sc.lines || []).some(l => l.cmd != null && l.t != null && on(l.t, typeDur(l.cmd, l.cps || 17)))) return 1;
  if (sc.type === 'code' && sc.typed !== false && on(sc.typeAt ?? .4, typeDur(sc.code || '', sc.cps || 28))) return 1;
  return 0;
}

/* ---------- cámara con resorte (camarógrafo virtual) ----------
   Integra un resorte críticamente amortiguado desde t=0 con pasos fijos de 1/60 s: el resultado es
   determinista (mismo t = mismo cuadro) y se guarda para continuar desde el último cuadro en el mismo proceso.
   targetFn(tt) -> {x, y, z, w?}; w = rigidez (más alto = sigue más pegado). */
function springCam(sc, key, t, targetFn, w0 = 6.5) {
  const dt = 1 / 60, k = '_sp_' + key; let st = sc[k];
  if (!st || st.t > t + 1e-6) { const p = targetFn(0); st = { t: 0, x: p.x, y: p.y, z: p.z, vx: 0, vy: 0, vz: 0 }; }
  while (st.t + dt <= t + 1e-9) {
    const g = targetFn(st.t + dt), w = g.w || w0;
    for (const a of ['x', 'y', 'z']) { const v = 'v' + a; st[v] += ((g[a] - st[a]) * w * w - 2 * w * st[v]) * dt; st[a] += st[v] * dt; }
    st.t += dt;
  }
  sc[k] = st; return { x: st.x, y: st.y, z: st.z };
}

/* ---------- cámara ---------- */
function camBlend(a, b, p) { return { x: lerp(a.x, b.x, p), y: lerp(a.y, b.y, p), z: lerp(a.z, b.z, p), s: lerp(a.s ?? 0, b.s ?? (a.s ?? 0), p) }; }
function camAt(kfs, t, def) {
  let s = { ...def }, prev = null, from = { ...def };
  for (const kf of kfs) {
    const tt = Math.min(t, kf.t);
    if (prev) s = camBlend(from, prev, eio((tt - prev.t) / (prev.d || .9)));
    if (t < kf.t) return s;
    from = { ...s }; prev = kf;
  }
  if (prev) s = camBlend(from, prev, eio((t - prev.t) / (prev.d || .9)));
  return s;
}
function applyCam(c, cam, t, sc) {
  let z = cam.z, x = cam.x, y = cam.y;
  // deriva suave
  x += Math.sin(t * .6) * 5 / z; y += Math.cos(t * .5) * 4 / z; z *= 1 + .006 * Math.sin(t * .8);
  // golpes (punch): zoom + sacudida en frases clave
  (sc.punch || []).forEach(pt => { const d = t - pt; if (d > 0 && d < .8) { const e = Math.exp(-d * 7); z *= 1 + .07 * e; x += Math.sin(d * 80) * 6 * e; y += Math.cos(d * 70) * 5 * e; } });
  c.translate(W / 2, H / 2); c.scale(z, z); c.translate(-x, -y);
  return { x, y, z };
}
/* encuadra un rect [x,y,w,h] (espacio de escena) dejando margen */
function frameRect(r, pad = .18, zmax = 3.2) {
  const z = clamp(Math.min(W / (r[2] * (1 + pad * 2)), (H * .82) / (r[3] * (1 + pad * 2))), 1, zmax);
  return { x: r[0] + r[2] / 2, y: r[1] + r[3] / 2 + (VERT ? 0 : H * .03 / z), z };
}


/* ---------- registro de componentes: cada archivo de components/ agrega su función aquí ---------- */
const DRAW = {};
let DARKBG = false;
