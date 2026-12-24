import React, { useEffect, useRef, useState } from "react";

// Faro · v6: sonido sintetizado, bitácora con récords, colores de luz que se
// desbloquean y la Tormenta del día (la misma semilla para todos).
// Arrastra para apuntar (quieto se enfoca) · toca dos veces: destello · bengala: botón y luego el mar.

const TAU = Math.PI * 2;
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const MAXR = 24, MAXS = 16;
const rng = (seed) => { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };

// Tipos de barco: velocidad, tamaño, giro, cuánto los mueve el viento, pasaje y memoria de la luz
const TIPOS = {
  pesquero: { sp: 1, r: 1, turn: 2.4, wind: 1, pay: 1, mem: 1.3, hull: [96, 64, 42] },
  velero: { sp: 1.05, r: 0.95, turn: 2.2, wind: 1.9, pay: 2, mem: 1.3, hull: [214, 206, 190] },
  carguero: { sp: 0.65, r: 1.7, turn: 1.1, wind: 0.5, pay: 4, mem: 1.6, hull: [58, 72, 88] },
  lancha: { sp: 1.65, r: 0.8, turn: 3.2, wind: 1, pay: 2, mem: 0.7, hull: [200, 70, 52] },
  fantasma: { sp: 0.85, r: 1.1, turn: 2, wind: 0.4, pay: 10, mem: 2, hull: [150, 220, 230], ghost: true },
};

const MEJORAS = [
  { id: "lente", n: "Lente ancha", d: "El haz abierto cubre 30% más." },
  { id: "memoria", n: "Memoria larga", d: "Los barcos recuerdan la luz el doble." },
  { id: "rapido", n: "Destello rápido", d: "El destello recarga en la mitad." },
  { id: "tanque", n: "Tanque grande", d: "La lámpara gasta 40% menos aceite." },
  { id: "campana", n: "Campana", d: "Cada 10 s suena y muestra las rocas." },
  { id: "boyas", n: "Boyas", d: "Las 3 rocas más peligrosas quedan marcadas." },
  { id: "remolcador", n: "Remolcador", d: "Salva un barco que iba a chocar, una vez por noche." },
  { id: "doble", n: "Segundo haz", d: "Un haz débil gira solo por el mar." },
  { id: "pararrayos", n: "Pararrayos", d: "Los rayos ya no apagan tu faro.", min: 4 },
  { id: "prisma", n: "Lente prisma", d: "Disparas bengalas sin soltar la lámpara.", min: 4 },
  { id: "blanca", n: "Bengala blanca", d: "Los barcos ya no confunden la bengala con el puerto: los guía.", min: 4 },
  { id: "cartuchera", n: "Cartuchera", d: "Cargas 5 bengalas en lugar de 3.", min: 4 },
];

// ---------- sonido: todo sintetizado, sin archivos ----------
function makeSound() {
  let ac = null, out = null, nb = null, rainG = null, seaG = null, muted = false;
  const now = () => ac.currentTime;
  function init() {
    if (ac || typeof window === "undefined") return;
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    ac = new C(); out = ac.createGain(); out.gain.value = 0.55; out.connect(ac.destination);
    nb = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const loop = (type, f, gain) => { const s = ac.createBufferSource(); s.buffer = nb; s.loop = true; const fl = ac.createBiquadFilter(); fl.type = type; fl.frequency.value = f; const g = ac.createGain(); g.gain.value = gain; s.connect(fl).connect(g).connect(out); s.start(); return g; };
    seaG = loop("lowpass", 380, 0.16); rainG = loop("bandpass", 2400, 0);
  }
  function tone(f, dur, type = "sine", vol = 0.2, to, delay = 0) {
    if (!ac || muted) return;
    const t = now() + delay, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(out); o.start(t); o.stop(t + dur + 0.05);
  }
  function noise(dur, type, f, vol, delay = 0, to) {
    if (!ac || muted) return;
    const t = now() + delay, s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = nb; fl.type = type; fl.frequency.setValueAtTime(f, t); if (to) fl.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(fl).connect(g).connect(out); s.start(t, Math.random()); s.stop(t + dur);
  }
  return {
    init, toggle: () => { muted = !muted; if (out) out.gain.value = muted ? 0 : 0.55; return muted; },
    rain: (v) => rainG && rainG.gain.setTargetAtTime(muted ? 0 : v * 0.22, now(), 0.5),
    bell: () => { tone(880, 1.4, "sine", 0.18); tone(1320, 1, "sine", 0.08); },
    coin: () => { tone(1568, 0.12, "square", 0.05); tone(2093, 0.2, "square", 0.05, 0, 0.07); },
    horn: () => { tone(98, 0.9, "sawtooth", 0.06); tone(147, 0.9, "sawtooth", 0.04); },
    crash: () => { noise(0.6, "lowpass", 900, 0.5); tone(70, 0.5, "sine", 0.3, 40); },
    thunder: (delay) => { noise(2.2, "lowpass", 600, 0.7, delay, 60); tone(45, 1.5, "sine", 0.25, 30, delay); },
    whoosh: () => noise(0.6, "bandpass", 600, 0.3, 0, 3000),
    boom: () => { noise(0.4, "highpass", 1500, 0.3); tone(220, 0.25, "triangle", 0.15, 90); },
    flash: () => tone(660, 0.8, "sine", 0.12, 1320),
    near: () => tone(1046, 0.1, "triangle", 0.08),
    dawn: () => [523, 659, 784].forEach((f, i) => tone(f, 2, "sine", 0.08, 0, i * 0.12)),
    roar: () => { tone(55, 1.4, "sawtooth", 0.12, 38); noise(1.2, "lowpass", 300, 0.3); },
  };
}

// ---------- bitácora: se guarda en este navegador ----------
const LUCES = {
  blanca: { c: [1, 0.93, 0.75], n: "Blanca", req: "" },
  ambar: { c: [1, 0.7, 0.32], n: "Ámbar", req: "Llega a la noche 3" },
  menta: { c: [0.55, 1, 0.82], n: "Menta", req: "Salva 100 barcos" },
  morada: { c: [0.78, 0.6, 1], n: "Morada", req: "Vence a La Sombra" },
};
const KEY = "faro-bitacora";
const leer = () => { try { return { best: 0, night: 0, total: 0, types: [], luces: ["blanca"], luz: "blanca", ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch { return { best: 0, night: 0, total: 0, types: [], luces: ["blanca"], luz: "blanca" }; } };
const guardar = (b) => { try { localStorage.setItem(KEY, JSON.stringify(b)); } catch {} };
const hoy = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };

const VS = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
const FS = `precision highp float;
uniform vec2 R;uniform float T;uniform vec2 L;uniform float A,HALF,REACH,BRI,AMB,A2,B2;uniform vec2 WIND;
uniform vec4 RK[${MAXR}];uniform int NR;uniform vec4 SH[${MAXS}];uniform int NS;
uniform vec4 FG[4];uniform int NF;uniform vec4 FL[3];uniform int NB;uniform vec4 SB;uniform vec4 WH[2];uniform int NW;uniform float DAWN;uniform vec3 LC;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}
float cone(vec2 q,float a,float hf,float rc,float br){vec2 d=q-L;float dl=length(d);float g=atan(d.y,d.x);float da=abs(atan(sin(g-a),cos(g-a)));
 return smoothstep(hf,hf*.5,da)*exp(-dl/(rc*.5))*br*smoothstep(0.,40.,dl);}
void main(){
 vec2 q=gl_FragCoord.xy;float u=min(R.x,R.y);vec2 qs=q;
 for(int i=0;i<2;i++){if(i>=NW)break;vec4 o=WH[i];vec2 d=q-o.xy;float dl=length(d);
  if(dl<o.z){float k=1.-dl/o.z;float an=k*k*7.*o.w+T*1.5*k;qs=o.xy+mat2(cos(an),-sin(an),sin(an),cos(an))*d;}}
 vec2 p=qs/u;vec2 w=WIND*T*.05;
 float N=fbm(p*4.+w);float N2=fbm(p*10.-w*1.6+N*2.);
 float wave=sin((p.x*.55+p.y)*36.+T*1.7+N*7.)*.5+.5;float crest=pow(wave,5.)*N2;
 float fog=0.;for(int i=0;i<4;i++){if(i>=NF)break;vec4 f=FG[i];fog+=smoothstep(f.z,f.z*.2,length(q-f.xy))*f.w;}
 fog=clamp(fog*(.55+.7*fbm(q/u*3.+T*.08)),0.,1.);
 float b=(cone(q,A,HALF,REACH,BRI)+cone(q,A2,.12,REACH*.6,B2))*(1.-fog*.75);float light=b+AMB;
 vec3 sea=mix(vec3(.012,.03,.06),vec3(.04,.11,.19),N);
 sea=mix(sea,mix(vec3(.32,.2,.32),vec3(.95,.58,.38),N2),DAWN*.75);
 vec3 col=sea*(.4+light*1.3+DAWN*.6);
 col+=LC*crest*(light+DAWN*.4)*1.3;
 col+=LC*b*.16*(.6+.5*N2);
 for(int i=0;i<${MAXR};i++){if(i>=NR)break;vec4 r=RK[i];vec2 d=q-r.xy;float dd=length(d)/r.z;
  if(dd<2.){float wob=fbm(d/r.z*1.6+r.x*.01);float rk=smoothstep(1.05+wob*.25,.9+wob*.25,dd);
   float lr=light+r.w;
   float fo=smoothstep(1.75,1.08,dd)*(1.-rk)*(.55+.45*sin(dd*15.-T*3.2+N*8.))*(N2+.3);
   col=mix(col,vec3(.17,.18,.2)*(.08+lr*1.9)*(.6+wob*.8),rk*smoothstep(.06,.3,lr));
   col+=vec3(.85,.93,1.)*fo*(.014+lr*.8);
   col+=vec3(1.,.3,.2)*r.w*smoothstep(1.4,1.2,dd)*smoothstep(1.1,1.2,dd)*.6;}}
 for(int i=0;i<2;i++){if(i>=NW)break;vec4 o=WH[i];float dl=length(q-o.xy);
  col*=1.-smoothstep(o.z*.32,0.,dl)*.75;col+=vec3(.8,.9,1.)*smoothstep(o.z,o.z*.2,dl)*pow(N2,2.5)*(.06+light*.6);}
 if(SB.w>0.){vec2 d=(q-SB.xy)/SB.z;float an=atan(d.y,d.x);float rr=length(d*vec2(1.,1.35));
  float body=smoothstep(1.,.55,rr+fbm(vec2(an*2.,T*.6))*.35);
  float arms=smoothstep(.12,0.,abs(sin(an*4.+T*1.3+rr*3.))*rr*.35)*smoothstep(2.3,1.,rr)*(1.-body);
  col*=1.-(body*.8+arms*.55)*SB.w;
  vec2 e=vec2(.32,.18);float eyes=smoothstep(.09,.04,length(d-e))+smoothstep(.09,.04,length(d-vec2(-e.x,e.y)));
  col+=vec3(.9,1.,.6)*eyes*SB.w*(.15+light*1.5);}
 for(int i=0;i<3;i++){if(i>=NB)break;vec4 f=FL[i];float dl=length(q-f.xy)/f.z;
  col+=vec3(1.,.22,.12)*f.w*(exp(-dl*dl*2.5)*.55+crest*exp(-dl*dl)*.8);}
 col=mix(col,vec3(.42,.48,.56)*(.1+light*1.1+DAWN*.5),fog*.6);
 for(int i=0;i<${MAXS};i++){if(i>=NS)break;vec4 s=SH[i];float d=length(q-s.xy)/u;col+=vec3(1.,.55,.2)*s.z*.012/(d*d*400.+.012)*.18;}
 vec2 c=q/R-.5;col*=1.-dot(c,c)*1.2;
 gl_FragColor=vec4(pow(col,vec3(.92)),1.);}`;

function makeGL(cv) {
  const gl = cv.getContext("webgl", { antialias: false, preserveDrawingBuffer: true });
  if (!gl) return null;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o);
    if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const U = {};
  for (const k of "R T L A HALF REACH BRI AMB A2 B2 WIND RK NR SH NS FG NF WH NW DAWN LC FL NB SB".split(" ")) U[k] = gl.getUniformLocation(pr, k);
  return { gl, U, rk: new Float32Array(MAXR * 4), sh: new Float32Array(MAXS * 4), fg: new Float32Array(16), wh: new Float32Array(8), fl: new Float32Array(12) };
}

function createGame(glc, cv, setHud) {
  const ctx = cv.getContext("2d");
  const snd = makeSound();
  let bit = leer();
  const G = makeGL(glc);
  const REC = typeof window !== "undefined" && window.__FARO_REC;
  const g = {
    W: 0, H: 0, dpr: 1, t: 0, aim: -Math.PI / 2, lastAim: 0, focus: 0, half: 0.2, reach: 1, bri: 1, amb: 0.06,
    ships: [], rocks: [], barrels: [], fx: [], wind: { x: 0, y: 0 }, rand: rng(7),
    state: "menu", night: 0, toSpawn: 0, spawnT: 0, lives: 3, score: 0, coins: 0, streak: 0, saved: 0, lost: 0,
    oil: 100, flash: 0, flashCd: 0, bell: 0, sweep: 0, tow: 0, mods: {}, offer: [], auto: false, pairT: 0,
    rain: [], fogs: [], whirls: [], tide: 0, storm: 0, lightning: 0, boltT: 9, bolt: null, lampOff: 0, shake: 0, dawn: 0, bonus: 0, lc: (LUCES[leer().luz] || LUCES.blanca).c, daily: false,
    flares: 0, flarePrice: 6, aimFlare: false, busy: 0, shots: [], reds: [], sombra: null, remoras: [], remT: 12, pearl: false,
  };
  const M = (k) => !!g.mods[k];

  function resize() {
    const r = cv.getBoundingClientRect();
    g.dpr = Math.min(2, window.devicePixelRatio || 1);
    for (const c of [cv, glc]) { c.width = r.width * g.dpr; c.height = r.height * g.dpr; }
    ctx.setTransform(g.dpr, 0, 0, g.dpr, 0, 0);
    g.W = r.width; g.H = r.height; g.u = Math.min(g.W, g.H);
    g.L = { x: g.W / 2, y: g.H * 0.9 };
    g.docks = [{ x: g.W * 0.16, y: g.H * 0.975 }, { x: g.W * 0.84, y: g.H * 0.975 }];
    g.diag = Math.hypot(g.W, g.H);
    if (G) G.gl.viewport(0, 0, glc.width, glc.height);
  }

  function makeRocks(n) {
    g.rocks = [];
    let tries = 0;
    while (g.rocks.length < n && tries++ < 900) {
      const r = g.u * (0.025 + g.rand() * 0.03);
      const x = g.W * (0.07 + g.rand() * 0.86), y = g.H * (0.2 + g.rand() * 0.52);
      if (g.rocks.every((k) => Math.hypot(k.x - x, k.y - y) > k.r + r + g.u * 0.075)) g.rocks.push({ x, y, r, mark: 0 });
    }
    if (M("boyas")) [...g.rocks].sort((a, b) => b.y - a.y).slice(0, 3).forEach((k) => (k.mark = 1));
    g.rocks.push({ x: g.L.x, y: g.L.y, r: g.u * 0.065, base: true, mark: 0 });
  }

  // ---------- noches ----------
  function startNight() {
    g.night++; g.state = "play";
    g.ships = []; g.barrels = []; g.fx = [];
    g.toSpawn = 4 + g.night * 2; g.spawnT = 1; g.tow = M("remolcador") ? 1 : 0;
    g.rand = rng(g.seed + g.night * 101);
    makeRocks(Math.min(MAXR - 2, 5 + g.night * 1.5));
    const n = g.night;
    g.storm = n >= 2 ? Math.min(1, (n - 1) * 0.25) : 0;
    g.rain = Array.from({ length: Math.round(520 * g.storm) }, () => ({ x: g.rand() * g.W, y: g.rand() * g.H, l: 6 + g.rand() * 10, v: 0.8 + g.rand() * 0.5 }));
    if (n >= 3) g.rocks.filter((k) => !k.base && !k.mark).slice(0, 3).forEach((k) => (k.reef = 1));
    g.fogs = n >= 4 ? Array.from({ length: Math.min(4, n - 2) }, () => ({ x: g.rand() * g.W, y: g.H * (0.15 + g.rand() * 0.5), r: g.u * (0.18 + g.rand() * 0.12) })) : [];
    g.whirls = n >= 6 ? Array.from({ length: n >= 8 ? 2 : 1 }, (_, i) => ({ x: g.W * (i ? 0.7 : 0.32), y: g.H * (0.4 + g.rand() * 0.15), r: g.u * 0.15 })) : [];
    g.boltT = 5 + g.rand() * 6;
    g.shots = []; g.reds = []; g.remoras = []; g.remT = 12; g.busy = 0; g.aimFlare = false;
    g.sombra = n >= 4 ? { x: g.W * 0.5, y: -g.u * 0.2, s: g.u * 0.085, st: "dive", dive: 8, anger: 0, hits: [], vis: 0 } : null;
    pop(g.W / 2, g.H * 0.4, `Noche ${g.night}`, 2.2, 34);
  }
  function unlock(id) { if (!bit.luces.includes(id)) { bit.luces.push(id); pop(g.W / 2, g.H * 0.45, `Nueva luz: ${LUCES[id].n}`, 2.2, 22, "#ffe9b0"); } }
  function record() {
    if (g.night >= 3) unlock("ambar"); if (bit.total >= 100) unlock("menta"); if (g.pearl) unlock("morada");
    if (g.score > bit.best) { bit.best = g.score; g.newBest = true; } bit.night = Math.max(bit.night, g.night);
    if (g.daily) bit.dia = { d: hoy(), s: Math.max(g.score, bit.dia?.d === hoy() ? bit.dia.s : 0) };
    guardar(bit);
  }
  function newGame(seed) {
    snd.init(); g.newBest = false; g.daily = seed === "dia"; if (g.daily) seed = hoy();
    Object.assign(g, { night: 0, lives: 3, score: 0, coins: 0, streak: 0, saved: 0, lost: 0, oil: 100, mods: {}, flares: 0, flarePrice: 6, seed: seed ?? (Math.random() * 1e9) | 0 });
    startNight();
  }
  function dawn() {
    g.state = "dawn"; snd.dawn(); record();
    const pool = MEJORAS.filter((m) => !g.mods[m.id] && (m.min || 0) <= g.night);
    g.offer = [];
    while (g.offer.length < 3 && pool.length) g.offer.push(pool.splice((g.rand() * pool.length) | 0, 1)[0]);
    sync(true);
    if (g.auto && !g.holdDawn) { if (g.night >= 3 && g.coins >= g.flarePrice + 4) buy("bengala"); if (g.lives < 3) buy("reparar"); if (g.oil < 60) buy("aceite"); take(g.offer[0]?.id); }
  }
  function take(id) {
    if (id) g.mods[id] = 1;
    if (g.bonus > 0) { g.bonus--; g.offer = MEJORAS.filter((m) => !g.mods[m.id] && (m.min || 0) <= g.night).slice(0, 3); sync(true); if (g.auto) take(g.offer[0]?.id); return; }
    startNight();
  }
  function buy(what) {
    const price = { aceite: 4, reparar: 8, bengala: g.flarePrice }[what];
    if (g.coins < price) return;
    if (what === "aceite") { if (g.oil >= 100) return; g.oil = Math.min(100, g.oil + 50); }
    if (what === "reparar") { if (g.lives >= 5) return; g.lives++; }
    if (what === "bengala") { if (g.flares >= (M("cartuchera") ? 5 : 3)) return; g.flares++; g.flarePrice = Math.round(g.flarePrice * 1.45); }
    g.coins -= price; sync(true);
  }

  function spawn() {
    const n = g.night, R = g.rand();
    let tipo = "pesquero";
    if (n >= 2 && R < 0.3) tipo = "velero";
    if (n >= 3 && R > 0.78) tipo = "carguero";
    if (n >= 5 && R > 0.9) tipo = "lancha";
    if (n >= 3 && R > 0.7 && R < 0.76) tipo = "fantasma";
    const T = TIPOS[tipo];
    const x = g.W * (0.08 + g.rand() * 0.84);
    const d = g.docks[x < g.W / 2 ? 0 : 1];
    g.ships.push({ x, y: -14, h: Math.atan2(d.y + 14, d.x - x), mem: 0, dock: d, r: g.u * 0.02 * T.r, T, tipo, sink: 0, trail: [], tt: 0, seed: g.rand() * 10, dark: 0, near: new Set() });
  }

  function beamAt(x, y) {
    if (g.lampOff > 0 || g.busy > 0 || (g.oil <= 0 && g.t % 0.5 < 0.35)) return Math.max(g.flash > 0 ? 1 : 0, g.lightning > 0.5 ? 1 : 0);
    const dx = x - g.L.x, dy = y - g.L.y, d = Math.hypot(dx, dy);
    const da = Math.abs(wrap(Math.atan2(dy, dx) - g.aim));
    let v = da < g.half && d < g.reach ? 1 - (da / g.half) * 0.5 : 0;
    if (M("doble") && Math.abs(wrap(Math.atan2(dy, dx) - g.sweep)) < 0.12 && d < g.diag * 0.45) v = Math.max(v, 0.5);
    return Math.max(v * (1 - fogAt(x, y) * 0.75), g.flash > 0 ? 1 : 0, g.lightning > 0.5 ? 1 : 0);
  }
  function fogAt(x, y) {
    let f = 0;
    for (const o of g.fogs) f += clamp(1 - Math.hypot(x - o.x, y - o.y) / o.r, 0, 1) * 1.25;
    return clamp(f, 0, 1);
  }

  function steer(s, dt) {
    const T = s.T, speed = g.u * 0.07 * T.sp;
    s.lit = beamAt(s.x, s.y);
    if (M("blanca") && g.reds.some((f) => Math.hypot(f.x - s.x, f.y - s.y) < g.u * 0.3)) s.lit = 1;
    if (s.lit > 0.3) { s.mem = T.mem * (M("memoria") ? 2 : 1); s.dark = 0; } else { s.mem -= dt; s.dark += dt; }
    let tx = s.dock.x - s.x, ty = s.dock.y - s.y;
    const tl = Math.hypot(tx, ty); tx /= tl; ty /= tl;
    let v = speed;
    const avoid = (lk) => {
      const lx = s.x + Math.cos(s.h) * s.r * lk, ly = s.y + Math.sin(s.h) * s.r * lk;
      for (const k of g.rocks) {
        const ox = lx - k.x, oy = ly - k.y, d = Math.hypot(ox, oy), m = k.r + s.r + g.u * 0.045;
        if (d < m) { tx += (ox / d) * (m - d) / (g.u * 0.02); ty += (oy / d) * (m - d) / (g.u * 0.02); }
      }
    };
    if (s.mem > 0) {
      avoid(4);
      s.h += clamp(wrap(Math.atan2(ty, tx) - s.h), -T.turn * dt, T.turn * dt);
    } else {
      // a oscuras ya no saben dónde está el puerto: siguen de frente, dan bandazos y el viento los arrastra
      v *= s.rem ? 0.25 : 0.5;
      const red = g.reds.find((f) => Math.hypot(f.x - s.x, f.y - s.y) < g.u * 0.45);
      if (red) s.h += clamp(wrap(Math.atan2(red.y - s.y, red.x - s.x) - s.h), -1.6 * dt, 1.6 * dt);
      s.h += Math.sin(g.t * 1.1 + s.seed) * 0.9 * dt;
      s.x += g.wind.x * T.wind * dt; s.y += g.wind.y * T.wind * dt;
    }
    s.x += Math.cos(s.h) * v * dt; s.y += Math.sin(s.h) * v * dt;
    for (const o of g.whirls) {
      const dx = s.x - o.x, dy = s.y - o.y, d = Math.hypot(dx, dy);
      if (d < o.r) {
        const k = (1 - d / o.r) * g.u * 0.12 * (s.mem > 0 ? 0.3 : 1);
        s.x += (-dy / d * 1.2 - dx / d * 0.6) * k * dt; s.y += (dx / d * 1.2 - dy / d * 0.6) * k * dt;
        if (d < o.r * 0.14) s.whirl = true;
      }
    }
    s.x = clamp(s.x, 6, g.W - 6); s.y = Math.max(s.y, -20);
  }

  function pop(x, y, txt, life = 1.2, size = 18, color = "#f5f1e6") { g.fx.push({ k: "txt", x, y, txt, life, max: life, size, color }); if (REC) (g.log = g.log || []).push({ t: +g.t.toFixed(2), txt }); }
  function ring(x, y, color, size) { g.fx.push({ k: "ring", x, y, life: 0.9, max: 0.9, color, size }); }

  function lose(s) {
    if (g.tow > 0) { g.tow--; s.mem = 3; s.h += Math.PI * 0.6; pop(s.x, s.y - 20, "¡Remolcador!", 1.2, 16, "#3ddc97"); return; }
    s.sink = 0.01; g.lives--; g.lost++; g.streak = 0;
    ring(s.x, s.y, "255,120,90", g.u * 0.08);
    g.barrels.push({ x: s.x, y: s.y, t: 0, got: 0 });
    snd.crash(); if (navigator.vibrate) navigator.vibrate(120);
    if (g.lives <= 0) { g.state = "over"; record(); snd.roar(); sync(true); }
  }
  function arrive(s) {
    s.done = true; g.saved++; g.streak++; bit.total++; snd.bell(); snd.coin();
    if (!bit.types.includes(s.tipo)) { bit.types.push(s.tipo); pop(g.W / 2, g.H * 0.22, `Bitácora: ${s.tipo}`, 1.6, 18, "#bfe9ff"); }
    if (s.T.ghost) { g.bonus++; pop(g.W / 2, g.H * 0.36, "El fantasma te dejó una mejora", 1.8, 20, "#9fe6f0"); }
    const mult = 1 + Math.min(4, Math.floor(g.streak / 3)) * 0.5;
    g.coins += s.T.pay; g.score += Math.round(s.T.pay * 10 * mult);
    pop(s.x, s.y - 18, `+${s.T.pay}`, 1, 18, "#ffd36b");
    if (g.streak % 3 === 0) pop(g.W / 2, g.H * 0.3, `Racha ×${mult}`, 1.3, 24, "#ffd36b");
    ring(s.dock.x, s.dock.y, "61,220,151", g.u * 0.06);
  }

  function update(dt) {
    g.t += dt;
    for (const f of g.fx) f.life -= dt;
    g.fx = g.fx.filter((f) => f.life > 0);
    const wa = Math.PI * 0.15 + Math.sin(g.t * 0.07) * 1.1, wf = 0.03 + g.night * 0.01;
    g.wind = { x: Math.cos(wa) * g.u * wf, y: Math.sin(wa) * g.u * wf * 0.45 };
    g.dawn = clamp(g.dawn + (g.state === "dawn" ? dt * 0.6 : -dt * 1.5), 0, 1);
    if (g.t % 0.5 < dt) snd.rain(g.state === "play" ? g.storm : 0);
    if (g.state !== "play") return;
    if (g.auto) autopilot(dt);
    const mv = Math.abs(wrap(g.aim - g.lastAim)) / Math.max(dt, 1e-3); g.lastAim = g.aim;
    g.focus = clamp(g.focus + (mv < 0.35 ? dt * 0.7 : -dt * 2.5), 0, 1);
    const dim = g.oil <= 0 ? 0.35 : 1;
    g.half = lerp(0.26, 0.085, g.focus) * (M("lente") ? 1.3 : 1) * (g.oil <= 0 ? 0.6 : 1);
    g.reach = g.diag * lerp(0.7, 1.25, g.focus) * dim; g.bri = lerp(0.85, 1.6, g.focus) * dim;
    // tormenta: marea, niebla, rayos y lluvia
    g.tide = Math.sin(g.t * 0.12);
    for (const k of g.rocks) k.er = k.reef ? k.r * clamp((0.15 - g.tide) * 1.6, 0, 1) : k.r;
    for (const o of g.fogs) { o.x += g.wind.x * 0.6 * dt; o.y += g.wind.y * 0.6 * dt; if (o.x > g.W + o.r) o.x = -o.r; if (o.x < -o.r) o.x = g.W + o.r; }
    g.lightning = Math.max(0, g.lightning - dt * 4); g.shake = Math.max(0, g.shake - dt); g.lampOff = Math.max(0, g.lampOff - dt);
    if (g.bolt) { g.bolt.life -= dt; if (g.bolt.life < 0) g.bolt = null; }
    if (g.storm > 0) { g.boltT -= dt; if (g.boltT < 0) strike(); }
    g.oil = Math.max(0, g.oil - dt * (1.2 + g.focus * 1.6) * (M("tanque") ? 0.6 : 1));
    g.flash = Math.max(0, g.flash - dt); g.flashCd = Math.max(0, g.flashCd - dt);
    g.amb = 0.05 + g.flash * 0.6 + g.lightning * 1.1;
    g.sweep += dt * 0.6;
    if (M("campana")) { g.bell -= dt; if (g.bell < 0) { g.bell = 10; for (const k of g.rocks) if (!k.base) k.ping = 1; ring(g.L.x, g.L.y, "255,236,170", g.diag); } }
    for (const k of g.rocks) k.ping = Math.max(0, (k.ping || 0) - dt);
    g.spawnT -= dt;
    if (g.spawnT < 0 && g.toSpawn > 0) { spawn(); g.toSpawn--; g.spawnT = Math.max(1.1, 3.6 - g.night * 0.3); }
    let inLight = 0;
    for (const s of g.ships) {
      if (s.sink) { s.sink += dt; continue; }
      steer(s, dt);
      if (s.lit > 0.3) inLight++;
      s.tt -= dt; if (s.tt < 0) { s.tt = 0.08; s.trail.unshift({ x: s.x, y: s.y }); s.trail.length = Math.min(s.trail.length, 14); }
      // bocina: perdido a oscuras y cerca de una roca
      s.horn = s.dark > 2.5 && g.rocks.some((k) => Math.hypot(s.x - k.x, s.y - k.y) < k.r + g.u * 0.12);
      if (s.horn && g.t % 1.2 < dt) { ring(s.x, s.y, "255,177,92", g.u * 0.07); if (g.t % 3.6 < dt) snd.horn(); }
      if (s.T.ghost && s.dark > 3) { s.done = true; ring(s.x, s.y, "150,220,230", g.u * 0.1); pop(s.x, s.y - 16, "Se desvaneció", 1.2, 14, "#9fe6f0"); continue; }
      if (s.whirl) { lose(s); continue; }
      for (const k of g.rocks) {
        if (k.reef && k.er < k.r * 0.3) continue;
        const d = Math.hypot(s.x - k.x, s.y - k.y);
        if (d < (k.er ?? k.r) + s.r * 0.6) { lose(s); break; }
        if (d < k.r + s.r * 1.6 && s.mem > 0 && !s.near.has(k)) { s.near.add(k); g.score += 5; snd.near(); pop(s.x, s.y - 22, "¡Por poco!", 1, 15, "#bfe9ff"); }
      }
      if (!s.sink && Math.hypot(s.x - s.dock.x, s.y - s.dock.y) < g.u * 0.06) arrive(s);
    }
    if (inLight >= 2) { g.pairT += dt; if (g.pairT > 1) { g.pairT = 0; g.score += 4; pop(g.L.x, g.L.y - 60, `×${inLight} en la luz`, 0.8, 14, "#ffe9b0"); } }
    for (const b of g.barrels) {
      b.t += dt;
      if (beamAt(b.x, b.y) > 0.3) b.got += dt;
      if (b.got > 0.6 && !b.done) { b.done = true; g.oil = Math.min(100, g.oil + 20); pop(b.x, b.y - 16, "+20 aceite", 1, 15, "#ffb15c"); }
    }
    g.barrels = g.barrels.filter((b) => !b.done && b.t < 25);
    if (g.rand() < dt / 24 && g.barrels.length < 2) g.barrels.push({ x: g.W * (0.15 + g.rand() * 0.7), y: g.H * (0.15 + g.rand() * 0.5), t: 0, got: 0 });
    monsters(dt);
    for (const r of g.rain) { r.y += g.u * 1.6 * r.v * dt; r.x += g.wind.x * 3 * dt; if (r.y > g.H) { r.y = -r.l; r.x = g.rand() * g.W; } if (r.x > g.W) r.x -= g.W; if (r.x < 0) r.x += g.W; }
    g.ships = g.ships.filter((s) => !s.done && s.sink < 1.6);
    if (g.state === "play" && g.toSpawn === 0 && g.ships.length === 0) dawn();
  }

  function fire(x, y) {
    if (g.state !== "play" || g.flares <= 0 || g.shots.length) return;
    g.flares--; g.aimFlare = false;
    g.shots.push({ x0: g.L.x, y0: g.L.y - 20, x, y, t: 0, dur: 0.7 }); snd.whoosh();
    if (!M("prisma")) { g.busy = 2; pop(g.L.x, g.L.y - 70, "Soltaste la lámpara", 1.4, 15, "#ffb0a0"); }
  }
  function monsters(dt) {
    g.busy = Math.max(0, g.busy - dt);
    for (const f of g.shots) {
      f.t += dt;
      if (f.t >= f.dur) {
        f.done = true; snd.boom(); g.reds.push({ x: f.x, y: f.y, t: 4 }); ring(f.x, f.y, "255,90,60", g.u * 0.18); g.shake = 0.15;
        const S = g.sombra;
        if (S && S.st !== "dead" && S.st !== "dive" && Math.hypot(S.x - f.x, S.y - f.y) < S.s * 1.6) {
          S.hits = S.hits.filter((t) => g.t - t < 3); S.hits.push(g.t);
          if (S.hits.length >= 2) { S.st = "dead"; S.dive = 2.5; g.coins += 25; g.pearl = true; g.score += 300; pop(S.x, S.y - 30, "La Sombra cayó · perla negra", 2.2, 22, "#d7b6ff"); ring(S.x, S.y, "215,182,255", g.u * 0.4); }
          else { S.st = "stun"; S.dive = 3; pop(S.x, S.y - 30, "¡Rápido, otra!", 1.4, 18, "#d7b6ff"); }
        }
        for (const R of g.remoras) if (Math.hypot(R.x - f.x, R.y - f.y) < g.u * 0.2) { R.dead = true; g.coins += 2; pop(R.x, R.y, "+2", 1, 15, "#ffd36b"); }
      }
    }
    g.shots = g.shots.filter((f) => !f.done);
    for (const f of g.reds) f.t -= dt;
    g.reds = g.reds.filter((f) => f.t > 0);
    const S = g.sombra;
    if (S) {
      if (S.st === "stun") {
        // aturdida: si no recibe la segunda bengala a tiempo, se hunde y vuelve más enojada
        S.dive -= dt; if (S.dive < 0) { S.st = "dive"; S.dive = 8; S.anger++; pop(S.x, S.y - 30, "Se hundió… volverá", 1.6, 16, "#d7b6ff"); }
      } else if (S.st === "dive" || S.st === "dead") {
        S.vis = Math.max(0, S.vis - dt * 1.5); S.dive -= dt;
        if (S.st === "dive" && S.dive < 0) { S.st = "hunt"; S.x = g.W * (0.15 + g.rand() * 0.7); S.y = g.H * (0.12 + g.rand() * 0.2); }
        if (S.st === "dead" && S.dive < 0) g.sombra = null;
      } else {
        S.vis = Math.min(1, S.vis + dt * 0.8);
        if (beamAt(S.x, S.y) > 0.3) {
          // odia la luz: huye lejos del faro
          const a = Math.atan2(S.y - g.L.y, S.x - g.L.x);
          S.x += Math.cos(a) * g.u * 0.09 * dt; S.y += Math.sin(a) * g.u * 0.09 * dt; S.rest = 0.6;
        } else if ((S.rest = (S.rest || 0) - dt) < 0) {
          let best = null, bd = 1e9;
          for (const s of g.ships) if (!s.sink && s.mem <= 0 && !s.T.ghost) { const d = Math.hypot(s.x - S.x, s.y - S.y); if (d < bd) { bd = d; best = s; } }
          if (best) {
            const a = Math.atan2(best.y - S.y, best.x - S.x), sp = g.u * 0.04 * (1 + S.anger * 0.35);
            S.x += Math.cos(a) * sp * dt; S.y += Math.sin(a) * sp * dt;
            if (bd < S.s * 0.8) { lose(best); pop(best.x, best.y - 20, "La Sombra lo volteó", 1.4, 15, "#d7b6ff"); S.rest = 3; }
          }
        }
        S.x = clamp(S.x, -S.s, g.W + S.s); S.y = clamp(S.y, -S.s, g.H * 0.8);
      }
    }
    if (g.night >= 5) { g.remT -= dt; if (g.remT < 0) { g.remT = 16 - Math.min(8, g.night); const side = g.rand() < 0.5; g.remoras.push({ x: side ? -10 : g.W + 10, y: g.H * (0.2 + g.rand() * 0.4), att: null, lit: 0, ph: g.rand() * 9 }); } }
    for (const R of g.remoras) {
      if (R.att && (R.att.sink || R.att.done)) R.att = null;
      if (R.att) {
        R.x = R.att.x; R.y = R.att.y; R.att.rem = true;
        R.lit = beamAt(R.x, R.y) > 0.3 ? R.lit + dt : 0;
        if (R.lit > 1.5) { R.att.rem = false; R.att = null; R.flee = 3; pop(R.x, R.y - 14, "Rémoras fuera", 1, 13, "#bfe9ff"); }
      } else if (R.flee > 0) { R.flee -= dt; R.x += (R.x < g.W / 2 ? -1 : 1) * g.u * 0.2 * dt; if (R.flee <= 0) R.dead = true; }
      else {
        let best = null, bd = 1e9;
        for (const s of g.ships) if (!s.sink && s.mem <= 0) { const d = Math.hypot(s.x - R.x, s.y - R.y); if (d < bd) { bd = d; best = s; } }
        if (best) { const a = Math.atan2(best.y - R.y, best.x - R.x); R.x += Math.cos(a) * g.u * 0.1 * dt; R.y += Math.sin(a) * g.u * 0.1 * dt; if (bd < best.r * 1.5) R.att = best; }
      }
    }
    for (const R of g.remoras) if (R.dead && R.att) R.att.rem = false;
    g.remoras = g.remoras.filter((R) => !R.dead);
  }
  function strike() {
    g.boltT = Math.max(4, 7 + g.rand() * 12 - g.night * 0.5);
    const hitFaro = g.night >= 5 && g.rand() < 0.35 && !M("pararrayos");
    const tx = hitFaro ? g.L.x : g.W * (0.1 + g.rand() * 0.8), ty = hitFaro ? g.L.y : g.H * (0.2 + g.rand() * 0.5);
    const pts = []; let x = tx + (g.rand() - 0.5) * g.W * 0.3, y = -10;
    while (y < ty) { pts.push([x, y]); y += g.u * (0.03 + g.rand() * 0.05); x += (tx - x) * 0.25 + (g.rand() - 0.5) * g.u * 0.08; }
    pts.push([tx, ty]);
    g.bolt = { pts, life: 0.35 }; g.lightning = 1; g.shake = 0.35; snd.thunder(0.2 + g.rand() * 0.8);
    for (const s of g.ships) s.mem = Math.max(s.mem, 0.6);
    if (hitFaro) { g.lampOff = 2; pop(g.L.x, g.L.y - 70, "¡Un rayo apagó el faro!", 1.8, 18, "#ff9b7a"); }
  }
  function doFlash() {
    if (g.state !== "play" || g.flashCd > 0) return;
    g.flash = 1.4; g.flashCd = M("rapido") ? 7 : 14; snd.flash();
    for (const s of g.ships) s.mem = Math.max(s.mem, 2);
  }

  // piloto automático (para grabar y para medir la dificultad): mira quién va a chocar primero
  let pick = null, pickT = 0;
  function impact(s) {
    let x = s.x, y = s.y;
    const v = g.u * 0.07 * s.T.sp * 0.55;
    for (let t = 0; t < 4; t += 0.2) {
      x += (Math.cos(s.h) * v + g.wind.x * s.T.wind) * 0.2; y += (Math.sin(s.h) * v + g.wind.y * s.T.wind) * 0.2;
      for (const k of g.rocks) if (!k.base && Math.hypot(x - k.x, y - k.y) < k.r + s.r) return t;
    }
    return 9;
  }
  function autopilot(dt) {
    pickT -= dt;
    let risk = 0;
    if (!pick || pick.sink || pick.done || pickT < 0) {
      let bs = 1e9; pick = null;
      for (const s of g.ships) {
        if (s.sink || s.y < 0) continue;
        const t = impact(s) + Math.max(0, s.mem) * 1.2;
        if (t < 1.2) risk++;
        if (t < bs) { bs = t; pick = s; }
      }
      if (bs > 5 && g.oil < 50) for (const b of g.barrels) { pick = b; break; }
      pickT = 0.7;
    }
    if (pick) g.aim += clamp(wrap(Math.atan2(pick.y - g.L.y, pick.x - g.L.x) - g.aim), -2.8 * dt, 2.8 * dt);
    if (risk >= 2) doFlash();
    const S = g.sombra;
    if (S && g.flares > 0 && !g.shots.length && (S.st === "stun" || (S.st === "hunt" && S.vis > 0.6 && g.ships.some((s) => !s.sink && Math.hypot(s.x - S.x, s.y - S.y) < S.s * 3)))) fire(S.x, S.y);
  }

  function drawGL() {
    if (!G) return;
    const { gl, U } = G, d = g.dpr, H = g.H;
    gl.uniform2f(U.R, glc.width, glc.height); gl.uniform1f(U.T, g.t);
    gl.uniform2f(U.L, g.L.x * d, (H - g.L.y) * d); gl.uniform1f(U.A, -g.aim);
    const on = g.state === "play" ? (g.lampOff > 0 || g.busy > 0 || (g.oil <= 0 && g.t % 0.5 > 0.35) ? 0 : 1) : 0.6;
    gl.uniform1f(U.HALF, g.half); gl.uniform1f(U.REACH, g.reach * d); gl.uniform1f(U.BRI, g.bri * on); gl.uniform1f(U.AMB, g.amb);
    gl.uniform1f(U.A2, -g.sweep); gl.uniform1f(U.B2, M("doble") ? 0.5 : 0);
    gl.uniform2f(U.WIND, (g.wind.x / g.u) * 10, (-g.wind.y / g.u) * 10);
    gl.uniform1f(U.DAWN, g.dawn); gl.uniform3f(U.LC, ...g.lc);
    g.reds.slice(0, 3).forEach((f, i) => G.fl.set([f.x * d, (H - f.y) * d, g.u * 0.16 * d, Math.min(1, f.t) * (0.85 + 0.15 * Math.sin(g.t * 30 + i))], i * 4));
    gl.uniform4fv(U.FL, G.fl); gl.uniform1i(U.NB, Math.min(3, g.reds.length));
    const S = g.sombra; gl.uniform4f(U.SB, S ? S.x * d : 0, S ? (H - S.y) * d : 0, S ? S.s * d : 1, S ? S.vis : 0);
    g.fogs.forEach((o, i) => G.fg.set([o.x * d, (H - o.y) * d, o.r * d, 1], i * 4)); gl.uniform4fv(U.FG, G.fg); gl.uniform1i(U.NF, g.fogs.length);
    g.whirls.forEach((o, i) => G.wh.set([o.x * d, (H - o.y) * d, o.r * d, 1], i * 4)); gl.uniform4fv(U.WH, G.wh); gl.uniform1i(U.NW, g.whirls.length);
    const n = Math.min(MAXR, g.rocks.length);
    g.rocks.slice(0, n).forEach((k, i) => G.rk.set([k.x * d, (H - k.y) * d, (k.er ?? k.r) * d, k.mark * 0.35 + (k.ping || 0) * 0.6], i * 4));
    gl.uniform4fv(U.RK, G.rk); gl.uniform1i(U.NR, n);
    const ss = g.ships.filter((s) => !s.sink).slice(0, MAXS);
    ss.forEach((s, i) => G.sh.set([s.x * d, (H - s.y) * d, s.T.ghost ? 0 : (s.horn ? (Math.sin(g.t * 20) > 0 ? 1.6 : 0.2) : 0.7 + 0.3 * Math.sin(g.t * 9 + s.seed)), 0], i * 4));
    gl.uniform4fv(U.SH, G.sh); gl.uniform1i(U.NS, ss.length);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  // ---------- barcos ----------
  function boat(s, x = s.x, y = s.y, h = s.h, scale = 1, vis) {
    const r = s.r * scale, T = s.T;
    vis = vis ?? clamp(0.3 + (s.mem > 0 ? 0.7 : 0), 0, 1);
    const [cr, cg, cb] = T.hull, sh = (k) => `rgb(${Math.round(cr * k)},${Math.round(cg * k)},${Math.round(cb * k)})`;
    ctx.save(); ctx.translate(x, y); ctx.rotate(h);
    if (T.ghost) { ctx.globalAlpha = 0.15 + 0.6 * clamp(s.mem, 0, 1); ctx.shadowColor = "#9fe6f0"; ctx.shadowBlur = r * 1.5; }
    if (s.sink) { ctx.globalAlpha = Math.max(0, 1 - s.sink / 1.6); ctx.rotate(s.sink * 1.5); ctx.scale(1 - s.sink * 0.4, 1 - s.sink * 0.4); }
    const k = 0.25 + 0.75 * vis;
    if (k < 0.99) ctx.filter = `brightness(${k})`;
    // sombra en el agua
    ctx.fillStyle = "rgba(0,0,0,0.35)"; ctx.beginPath(); ctx.ellipse(-r * 0.1, r * 0.25, r * 1.8, r * 0.75, 0, 0, TAU); ctx.fill();
    // casco
    ctx.fillStyle = sh(1); ctx.beginPath(); ctx.moveTo(r * 1.9, 0);
    ctx.quadraticCurveTo(r * 0.9, r * 0.9, -r * 1.25, r * 0.7); ctx.lineTo(-r * 1.25, -r * 0.7);
    ctx.quadraticCurveTo(r * 0.9, -r * 0.9, r * 1.9, 0); ctx.fill();
    // borda clara del lado de la luz
    ctx.strokeStyle = `rgba(255,240,210,${0.15 + 0.55 * vis})`; ctx.lineWidth = r * 0.12; ctx.stroke();
    // cubierta
    ctx.fillStyle = sh(0.62); ctx.beginPath(); ctx.moveTo(r * 1.4, 0);
    ctx.quadraticCurveTo(r * 0.7, r * 0.58, -r * 1.05, r * 0.48); ctx.lineTo(-r * 1.05, -r * 0.48);
    ctx.quadraticCurveTo(r * 0.7, -r * 0.58, r * 1.4, 0); ctx.fill();
    if (s.tipo === "velero") {
      ctx.fillStyle = `rgba(245,241,230,${0.35 + 0.6 * vis})`;
      ctx.beginPath(); ctx.moveTo(r * 0.9, 0); ctx.quadraticCurveTo(r * 0.1, r * 1.3, -r * 0.9, r * 0.1); ctx.closePath(); ctx.fill();
      ctx.fillStyle = sh(0.3); ctx.fillRect(-r * 0.9, -r * 0.06, r * 1.8, r * 0.12);
    } else if (s.tipo === "carguero") {
      const cols = ["#c8432b", "#3ddc97", "#e9b949", "#5b8def"];
      for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) {
        ctx.fillStyle = cols[(i + j * 2 + (s.seed | 0)) % 4]; ctx.globalAlpha *= 1;
        ctx.fillRect(r * (0.75 - i * 0.42), r * (j ? 0.02 : -0.36), r * 0.38, r * 0.34);
      }
      ctx.fillStyle = `rgba(245,241,230,${0.3 + 0.6 * vis})`; ctx.fillRect(-r * 1.15, -r * 0.4, r * 0.32, r * 0.8);
    } else if (s.tipo === "lancha") {
      ctx.fillStyle = `rgba(200,230,255,${0.3 + 0.6 * vis})`; ctx.beginPath(); ctx.ellipse(r * 0.2, 0, r * 0.45, r * 0.32, 0, 0, TAU); ctx.fill();
    } else {
      ctx.fillStyle = `rgba(245,241,230,${0.3 + 0.6 * vis})`; ctx.fillRect(-r * 0.7, -r * 0.38, r * 0.85, r * 0.76);
      ctx.fillStyle = sh(0.5); ctx.fillRect(-r * 0.7, -r * 0.38, r * 0.85, r * 0.12);
    }
    // farol
    ctx.fillStyle = s.horn && Math.sin(g.t * 20) > 0 ? "#fff1c9" : "#ffb15c";
    ctx.beginPath(); ctx.arc(-r * 1.05, 0, r * 0.2, 0, TAU); ctx.fill();
    ctx.restore();
  }

  function draw2D() {
    const { W, H } = g;
    ctx.clearRect(0, 0, W, H);
    ctx.lineCap = "round";
    for (const b of g.barrels) {
      const bob = Math.sin(g.t * 2 + b.x) * 2, lit = beamAt(b.x, b.y) > 0;
      ctx.fillStyle = lit ? "#b5723a" : "#3a2616"; ctx.fillRect(b.x - 6, b.y - 8 + bob, 12, 16);
      ctx.fillStyle = lit ? "#2a2a2a" : "#160f09"; ctx.fillRect(b.x - 6, b.y - 4 + bob, 12, 2); ctx.fillRect(b.x - 6, b.y + 3 + bob, 12, 2);
      if (lit) { ctx.strokeStyle = "#ffb15c"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(b.x, b.y + bob, 14, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, b.got / 0.6)); ctx.stroke(); }
    }
    for (const s of g.ships) {
      for (let i = 1; i < s.trail.length; i++) {
        ctx.strokeStyle = `rgba(220,235,255,${0.18 * (1 - i / s.trail.length)})`; ctx.lineWidth = s.r * (1.2 - i / s.trail.length);
        ctx.beginPath(); ctx.moveTo(s.trail[i - 1].x, s.trail[i - 1].y); ctx.lineTo(s.trail[i].x, s.trail[i].y); ctx.stroke();
      }
    }
    for (const d of g.docks) {
      ctx.fillStyle = "#2b2118"; ctx.fillRect(d.x - g.u * 0.07, d.y - g.u * 0.012, g.u * 0.14, g.u * 0.03);
      for (let i = -3; i <= 3; i++) { ctx.fillStyle = "#3a2c20"; ctx.fillRect(d.x + i * g.u * 0.02 - 1, d.y - g.u * 0.012, 2, g.u * 0.03); }
      ctx.fillStyle = Math.sin(g.t * 3) > 0 ? "#3ddc97" : "#1d6b4b";
      ctx.beginPath(); ctx.arc(d.x, d.y - g.u * 0.02, g.u * 0.008, 0, TAU); ctx.fill();
    }
    for (const s of g.ships) boat(s);
    // lluvia: casi invisible a oscuras, brilla dentro del haz
    const [lr, lg, lb] = g.lc.map((c) => Math.round(c * 255));
    ctx.lineWidth = 1;
    for (const r of g.rain) {
      const lit = beamAt(r.x, r.y) + g.flash + g.lightning;
      ctx.strokeStyle = `rgba(${lr},${lg},${lb},${0.04 + Math.min(1, lit) * 0.75})`;
      ctx.beginPath(); ctx.moveTo(r.x, r.y); ctx.lineTo(r.x - g.wind.x * 0.05 * r.l / 8, r.y - r.l); ctx.stroke();
    }
    for (const f of g.shots) {
      const k = f.t / f.dur, x = lerp(f.x0, f.x, k), y = lerp(f.y0, f.y, k) - Math.sin(k * Math.PI) * g.u * 0.25;
      ctx.fillStyle = "#ff6a3d"; ctx.shadowColor = "#ff3d1f"; ctx.shadowBlur = 16; ctx.beginPath(); ctx.arc(x, y, 4, 0, TAU); ctx.fill(); ctx.shadowBlur = 0;
    }
    for (const f of g.reds) {
      for (let i = 0; i < 5; i++) { const a = g.t * 7 + i * 1.3; ctx.fillStyle = `rgba(255,${150 + i * 20},90,${Math.min(1, f.t)})`; ctx.fillRect(f.x + Math.cos(a) * 5, f.y + Math.sin(a * 1.3) * 5 - ((g.t * 30 + i * 7) % 14), 2, 2); }
      ctx.fillStyle = "#fff0d0"; ctx.beginPath(); ctx.arc(f.x, f.y, 3, 0, TAU); ctx.fill();
    }
    for (const R of g.remoras) for (let i = 0; i < 6; i++) {
      const a = g.t * 4 + i * 1.05 + R.ph, rr = R.att ? R.att.r * 1.3 : g.u * 0.025, x = R.x + Math.cos(a) * rr, y = R.y + Math.sin(a) * rr * 0.8;
      const lit = beamAt(x, y) > 0.3;
      ctx.save(); ctx.translate(x, y); ctx.rotate(a + Math.PI / 2); ctx.fillStyle = lit ? "#7fd1a8" : "#1f3b33";
      ctx.beginPath(); ctx.ellipse(0, 0, 5, 1.8, 0, 0, TAU); ctx.fill(); ctx.restore();
    }
    if (g.bolt) {
      ctx.save(); ctx.strokeStyle = `rgba(235,240,255,${g.bolt.life / 0.35})`; ctx.shadowColor = "#cfe0ff"; ctx.shadowBlur = 18; ctx.lineWidth = 3;
      ctx.beginPath(); g.bolt.pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); ctx.restore();
    }
    const R = g.u * 0.032, L = g.L;
    ctx.fillStyle = "#f5f1e6"; ctx.beginPath(); ctx.arc(L.x, L.y, R, 0, TAU); ctx.fill();
    ctx.strokeStyle = "#c8432b"; ctx.lineWidth = R * 0.35; ctx.beginPath(); ctx.arc(L.x, L.y, R * 0.72, 0, TAU); ctx.stroke();
    const gr = ctx.createRadialGradient(L.x, L.y, 0, L.x, L.y, R * 2.2), on = g.lampOff > 0 ? 0.05 : g.oil > 0 ? 1 : 0.4;
    gr.addColorStop(0, `rgba(255,240,190,${on})`); gr.addColorStop(0.3, `rgba(255,220,140,${0.6 * on})`); gr.addColorStop(1, "rgba(255,200,100,0)");
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(L.x, L.y, R * 2.2, 0, TAU); ctx.fill();
    for (const f of g.fx) {
      const a = f.life / f.max;
      if (f.k === "ring") { ctx.strokeStyle = `rgba(${f.color},${a * 0.8})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(f.x, f.y, f.size * (1 - a) + 4, 0, TAU); ctx.stroke(); }
      else { ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = f.color; ctx.font = `700 ${f.size}px system-ui`; ctx.textAlign = "center"; ctx.fillText(f.txt, f.x, f.y - (1 - a) * 24); ctx.globalAlpha = 1; }
    }
  }

  let raf = 0, last = 0, hudT = 0;
  function sync(force) {
    setHud({ state: g.state, night: g.night, lives: g.lives, score: g.score, coins: g.coins, oil: g.oil, flashCd: g.flashCd, flashMax: M("rapido") ? 7 : 14, offer: g.offer, saved: g.saved, tide: g.night >= 3 && g.tide < -0.25, bonus: g.bonus, flares: g.flares, flareMax: M("cartuchera") ? 5 : 3, flarePrice: g.flarePrice, aimFlare: g.aimFlare, busy: g.busy > 0, best: bit.best, bnight: bit.night, total: bit.total, luces: bit.luces, luz: bit.luz, newBest: g.newBest, daily: g.daily, dia: bit.dia?.d === hoy() ? bit.dia.s : 0, streak: g.streak, left: g.toSpawn + g.ships.filter((s) => !s.sink).length });
  }
  const wrapEl = cv.parentElement;
  function frame(dt) {
    update(dt); drawGL(); draw2D();
    wrapEl.style.transform = g.shake > 0 ? `translate(${(Math.random() - 0.5) * g.shake * 16}px,${(Math.random() - 0.5) * g.shake * 16}px)` : "";
    hudT -= dt; if (hudT < 0) { hudT = 0.15; sync(); }
  }
  function loop(ts) { const dt = Math.min(0.05, (ts - last) / 1000 || 0); last = ts; frame(dt); raf = requestAnimationFrame(loop); }
  let lastTap = 0;
  function onMove(e) {
    const r = cv.getBoundingClientRect();
    g.aim = clamp(Math.atan2(e.clientY - r.top - g.L.y, e.clientX - r.left - g.L.x), -Math.PI + 0.12, -0.12);
  }
  function onDown(e) {
    const r = cv.getBoundingClientRect();
    if (g.aimFlare || e.button === 2) { fire(e.clientX - r.left, e.clientY - r.top); return; }
    onMove(e); const n = performance.now(); if (n - lastTap < 300) doFlash(); lastTap = n;
  }
  const onKey = (e) => { if (e.code === "Space") doFlash(); if (e.code === "KeyF") g.aimFlare = !g.aimFlare; };
  cv.addEventListener("contextmenu", (e) => e.preventDefault());
  cv.addEventListener("pointermove", onMove); cv.addEventListener("pointerdown", onDown);
  window.addEventListener("resize", resize); window.addEventListener("keydown", onKey);
  resize(); g.seed = 7; makeRocks(8);

  const api = { g, fire, mute: () => snd.toggle(), bit: () => bit, luz: (id) => { if (bit.luces.includes(id)) { bit.luz = id; g.lc = LUCES[id].c; guardar(bit); sync(); } }, menu: () => { g.state = "menu"; sync(); }, aimFlare: () => { if (g.flares > 0) g.aimFlare = !g.aimFlare; sync(); }, jump: (n, seed = 7) => { g.auto = true; newGame(seed); g.night = n - 1; g.lives = 5; g.flares = 3; startNight(); }, sim: (sec) => { for (let i = 0; i < sec * 30; i++) update(1 / 30); return api.stats(); }, newGame, take, buy, doFlash, step: frame, stats: () => ({ night: g.night, saved: g.saved, lost: g.lost, score: g.score, coins: g.coins, state: g.state, oil: Math.round(g.oil) }),
    start: (seed = 7) => { g.auto = true; newGame(seed); },
    taller: (tipo, x, y, h, sc) => { const s = { r: g.u * 0.02 * TIPOS[tipo].r, T: TIPOS[tipo], tipo, seed: 1, mem: 1 }; boat(s, x, y, h, sc, 1); } };
  if (REC) window.__faro = api; else raf = requestAnimationFrame(loop);
  return { api, destroy() { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); window.removeEventListener("keydown", onKey); } };
}

const btn = { border: 0, borderRadius: 999, padding: "12px 22px", font: "700 16px system-ui", cursor: "pointer" };

export default function Faro() {
  const glc = useRef(null), cv = useRef(null), game = useRef(null);
  const [h, setHud] = useState({ state: "menu" });
  useEffect(() => { game.current = createGame(glc.current, cv.current, setHud); game.current.api.menu(); return () => game.current.destroy(); }, []);
  const [muted, setMuted] = useState(false);
  const A = () => game.current.api;
  const full = { position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" };
  const panel = { position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14, color: "#f5f1e6", textAlign: "center", padding: 20 };
  return (
    <div style={{ position: "relative", width: "100%", height: "100%", minHeight: 480, background: "#000", touchAction: "none", overflow: "hidden", fontFamily: "system-ui" }}>
      <canvas ref={glc} style={full} />
      <canvas ref={cv} style={full} />
      {h.state === "play" && (
        <>
          <div style={{ position: "absolute", top: 12, left: 16, color: "#f5f1e6", font: "700 18px system-ui" }}>Noche {h.night} · {h.left} barcos{h.tide && <div style={{ font: "600 13px system-ui", color: "#9fe6f0", marginTop: 4 }}>Marea baja: salen arrecifes</div>}</div>
          <div style={{ position: "absolute", top: 12, right: 16, color: "#f5f1e6", font: "700 16px system-ui", textAlign: "right" }}>
            {"⛵".repeat(Math.max(0, h.lives))} · {h.coins} monedas<br /><span style={{ fontWeight: 500, opacity: 0.7 }}>{h.score} puntos</span>
          </div>
          <button onClick={() => setMuted(A().mute())} style={{ ...btn, position: "absolute", top: 54, right: 12, padding: "6px 10px", font: "600 12px system-ui", background: "rgba(255,255,255,0.08)", color: "#f5f1e6" }}>{muted ? "Sin sonido" : "Sonido"}</button>
          <div style={{ position: "absolute", left: 16, bottom: 16, width: 140, height: 8, borderRadius: 8, background: "rgba(255,255,255,0.15)" }}>
            <div style={{ width: `${h.oil}%`, height: "100%", borderRadius: 8, background: h.oil < 20 ? "#ff7a5c" : "#ffb15c" }} />
          </div>
          <button onClick={() => A().aimFlare()} style={{ ...btn, position: "absolute", left: 16, bottom: 34, padding: "10px 16px", background: h.aimFlare ? "#ff6a3d" : h.flares ? "rgba(255,106,61,0.25)" : "rgba(255,255,255,0.08)", color: "#fff", opacity: h.flares ? 1 : 0.5 }}>
            {h.aimFlare ? "Toca dónde cae" : `Bengala ${h.flares}/${h.flareMax}`}
          </button>
          <button onClick={() => A().doFlash()} style={{ ...btn, position: "absolute", right: 16, bottom: 16, width: 64, height: 64, padding: 0, background: h.flashCd > 0 ? "rgba(255,255,255,0.15)" : "#ffe9b0", color: "#111" }}>
            {h.flashCd > 0 ? Math.ceil(h.flashCd) : "✦"}
          </button>
        </>
      )}
      {h.state === "menu" && (
        <div style={{ ...panel, background: "radial-gradient(circle at 50% 85%, rgba(255,233,176,0.18), rgba(0,0,0,0.55) 60%)" }}>
          <div style={{ font: "800 72px system-ui", letterSpacing: -3, lineHeight: 1 }}>Faro</div>
          <div style={{ opacity: 0.85, maxWidth: 380, fontSize: 17 }}>Los barcos solo ven lo que toca tu luz. Lo que no iluminas, se lo lleva el mar.</div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center" }}>
            <button style={{ ...btn, background: "#ffe9b0", color: "#111" }} onClick={() => A().newGame()}>Encender el faro</button>
            <button style={{ ...btn, background: "rgba(255,255,255,0.12)", color: "#f5f1e6" }} onClick={() => A().newGame("dia")}>Tormenta del día{h.dia ? ` · ${h.dia}` : ""}</button>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            {Object.entries(LUCES).map(([id, l]) => {
              const ok = (h.luces || []).includes(id);
              return (
                <button key={id} title={ok ? l.n : l.req} onClick={() => A().luz(id)} style={{ ...btn, padding: "8px 12px", font: "600 13px system-ui", opacity: ok ? 1 : 0.4, color: "#111", background: `rgb(${l.c.map((c) => Math.round(c * 255)).join(",")})`, outline: h.luz === id ? "2px solid #fff" : "none" }}>
                  {ok ? l.n : l.req}
                </button>
              );
            })}
          </div>
          <div style={{ font: "500 14px system-ui", opacity: 0.75, lineHeight: 1.6 }}>
            Arrastra para apuntar; si lo dejas quieto, el haz se enfoca.<br />Toca dos veces para el destello. Bengala: tócala y luego toca el mar.
          </div>
          {h.best > 0 && <div style={{ font: "600 14px system-ui", color: "#ffd36b" }}>Récord: {h.best} puntos · noche {h.bnight} · {h.total} barcos salvados</div>}
        </div>
      )}
      {h.state === "dawn" && (
        <div style={{ ...panel, background: "linear-gradient(#f3b36a55,#2a1c3a99)" }}>
          <div style={{ font: "800 40px system-ui" }}>Amaneció</div>
          <div style={{ opacity: 0.85 }}>Noche {h.night} superada · {h.coins} monedas</div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
            {(h.offer || []).map((m) => (
              <button key={m.id} onClick={() => A().take(m.id)} style={{ ...btn, borderRadius: 18, width: 180, background: "rgba(20,24,36,0.85)", color: "#f5f1e6", textAlign: "left" }}>
                <div>{m.n}</div><div style={{ font: "500 13px system-ui", opacity: 0.75, marginTop: 4 }}>{m.d}</div>
              </button>
            ))}
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button style={{ ...btn, background: "rgba(255,255,255,0.12)", color: "#f5f1e6" }} onClick={() => A().buy("aceite")}>Aceite · 4</button>
            <button style={{ ...btn, background: "rgba(255,255,255,0.12)", color: "#f5f1e6" }} onClick={() => A().buy("reparar")}>Reparar · 8</button>
            <button style={{ ...btn, background: "rgba(255,106,61,0.3)", color: "#fff" }} onClick={() => A().buy("bengala")}>Bengala · {h.flarePrice} ({h.flares}/{h.flareMax})</button>
          </div>
        </div>
      )}
      {h.state === "over" && (
        <div style={{ ...panel, background: "rgba(0,0,0,0.55)" }}>
          <div style={{ font: "800 44px system-ui" }}>El mar ganó esta vez</div>
          <div style={{ opacity: 0.85 }}>Llegaste a la noche {h.night} · {h.saved} barcos salvados · {h.score} puntos</div>
          {h.newBest && <div style={{ color: "#ffd36b", font: "700 18px system-ui" }}>¡Nuevo récord!</div>}
          <div style={{ display: "flex", gap: 8 }}>
            <button style={{ ...btn, background: "#ffe9b0", color: "#111" }} onClick={() => A().newGame(h.daily ? "dia" : undefined)}>Otra noche</button>
            <button style={{ ...btn, background: "rgba(255,255,255,0.12)", color: "#f5f1e6" }} onClick={() => A().menu()}>Menú</button>
          </div>
        </div>
      )}
    </div>
  );
}
