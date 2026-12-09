/** @componente story
 *  @tipo escena
 *  @que Escena ilustrada estilo recortes de papel y acuarela para contar historias: fondo de acuarela con textura de papel, personajes y objetos recortados (borde blanco, sombra, sombreado a lápiz) que entran como títeres de papel, se mueven por keyframes, con poses (stand, sit, write, think, point, wave, present, walk, fall), ropa (suit, shirt, hoodie, apron, blouse, sweater), peinados que nunca tapan la cara (short, bun, long, ponytail, curly, wild, buzz, bald), ojos con iris y parpadeo, cejas, nariz, boca que habla (talk), lentes, barba, aretes, escenarios (logo con icono oficial "img", desk, chair, window, clocktower con reloj que avanza, clock, city, train, sun, moon, stars, planet, bulb, note, bubble, caption, arrow, door, roof) y cámara con paralaje por profundidad.
 *  @cuando Historias y aprendizaje: recrear el momento real en que pasó algo (quién, dónde, qué estaba haciendo), metáforas narradas y experimentos mentales. Siempre con hechos verificados.
 *  @ejemplo {"type":"story","palette":"sepia","items":[{"kind":"window","x":0.72,"y":0.35,"s":1},{"kind":"desk","x":0.42,"y":0.82,"s":1.1},{"kind":"person","pose":"write","hair":"wild","mustache":true,"x":0.38,"y":0.84,"at":0.3},{"kind":"caption","text":"Berna, Suiza · 1907","x":0.06,"y":0.1,"at":0.2},{"kind":"bubble","text":"¿Y si caigo?","x":0.5,"y":0.3,"at":"pensó"}],"cam":[{"at":0,"x":0.5,"y":0.5,"z":1},{"at":"escritorio","x":0.42,"y":0.6,"z":1.35}]}
 */
const PAL = {
  sepia: { paper: '#EFE6D2', wash: ['#D9B878', '#8FB3AC', '#C98A5B', '#E8D3A8'], ink: '#2E2418', skin: '#E9C3A0', coat: '#4A5A6A', coat2: '#7A4E36', accent: '#B5532B', light: '#FFE8B0' },
  noche: { paper: '#1D2433', wash: ['#2E4A6B', '#4B3A63', '#203B4A', '#3A4E7A'], ink: '#EDE6D6', skin: '#E2BA96', coat: '#5B6B80', coat2: '#8A5A3E', accent: '#E0A33A', light: '#FFD98A' },
  cielo: { paper: '#EAF0F2', wash: ['#9EC3D8', '#C9DDE6', '#E6CFA0', '#B8D4C8'], ink: '#22303A', skin: '#ECC6A2', coat: '#3E5C76', coat2: '#8C5A3C', accent: '#C2533B', light: '#FFF2C4' }
};
let PAPERTEX = null;
function paperTexture() { // grano de papel + fibras, una sola vez
  if (PAPERTEX) return PAPERTEX; const cv = document.createElement('canvas'); cv.width = 512; cv.height = 512; const g = cv.getContext('2d');
  for (let i = 0; i < 9000; i++) { const x = hash(i * 1.3) * 512, y = hash(i * 2.7 + 9) * 512, a = hash(i * 3.1) * .09; g.fillStyle = hash(i * 5.3) > .5 ? `rgba(0,0,0,${a})` : `rgba(255,255,255,${a * 1.4})`; g.fillRect(x, y, 1.2, 1.2); }
  g.lineWidth = .6; for (let i = 0; i < 140; i++) { const x = hash(i * 7.7) * 512, y = hash(i * 9.1) * 512, a = hash(i * 1.9) * Math.PI; g.strokeStyle = `rgba(90,70,40,${.05 + hash(i) * .05})`; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * 9, y + Math.sin(a) * 9 + 3, x + Math.cos(a) * 18, y + Math.sin(a) * 18); g.stroke(); }
  return (PAPERTEX = cv);
}
const BGCACHE = {};
function watercolor(sc, pal) { // fondo de acuarela estático por escena (manchas con bordes que sangran)
  const key = (sc.idx || 0) + (sc.palette || 'sepia'); if (BGCACHE[key]) return BGCACHE[key];
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  g.fillStyle = pal.paper; g.fillRect(0, 0, W, H);
  const washes = sc.washes || [[.25, .3, .5, 0], [.78, .25, .45, 1], [.6, .85, .55, 2], [.1, .9, .4, 3]];
  washes.forEach(([x, y, r, k], wi) => { const col = pal.wash[k % pal.wash.length];
    for (let j = 0; j < 14; j++) { const rr = r * W * (.55 + hash(wi * 31 + j) * .5), cx = x * W + (hash(wi * 17 + j) - .5) * rr * .5, cy = y * H + (hash(wi * 23 + j) - .5) * rr * .4;
      const gr = g.createRadialGradient(cx, cy, rr * .2, cx, cy, rr); gr.addColorStop(0, alpha(col, .07)); gr.addColorStop(.85, alpha(col, .05)); gr.addColorStop(1, alpha(col, 0)); g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, rr, 0, 7); g.fill(); } });
  g.globalCompositeOperation = 'multiply'; g.fillStyle = g.createPattern(paperTexture(), 'repeat'); g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over';
  const v = g.createRadialGradient(W / 2, H / 2, H * .4, W / 2, H / 2, H * 1.05); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(60,40,20,.22)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
  return (BGCACHE[key] = cv);
}
/* recorte de papel: sombra, borde blanco de papel, relleno, grano y sombreado a lápiz */
function cut(c, path, fill, o = {}) {
  c.save(); path(); c.shadowColor = 'rgba(50,32,16,.35)'; c.shadowBlur = o.blur ?? 10; c.shadowOffsetX = 5; c.shadowOffsetY = 7;
  c.lineJoin = 'round'; c.lineWidth = o.edge ?? 7; c.strokeStyle = o.edgeCol || '#FBF6EA'; c.stroke(); c.restore();
  c.save(); path(); c.fillStyle = fill; c.fill();
  c.clip();
  // volumen pintado: luz arriba a la izquierda, sombra abajo a la derecha (como acuarela sobre el recorte)
  const g = c.createLinearGradient(-300, -500, 300, 200); g.addColorStop(0, 'rgba(255,250,235,.22)'); g.addColorStop(.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(40,24,10,.22)');
  c.fillStyle = g; c.fillRect(-4000, -4000, 8000, 8000);
  c.globalAlpha = .5; c.globalCompositeOperation = 'multiply'; c.fillStyle = c.createPattern(paperTexture(), 'repeat'); c.fillRect(-4000, -4000, 8000, 8000);
  if (o.hatch !== false) { c.globalCompositeOperation = 'source-over'; c.globalAlpha = .13; c.strokeStyle = '#1E140A'; c.lineWidth = 1.2; c.beginPath(); for (let k = -60; k < 60; k++) { c.moveTo(k * 9, 600); c.lineTo(k * 9 + 600, 0); } c.stroke();
    c.globalAlpha = .07; c.beginPath(); for (let k = -60; k < 60; k++) { c.moveTo(k * 13, 0); c.lineTo(k * 13 + 500, 600); } c.stroke(); }
  c.restore();
  // contorno a lápiz, doble trazo ligeramente desfasado para que se vea dibujado a mano
  if (o.sketch !== false) { c.save(); c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = o.ink || '#2A1E14';
    c.globalAlpha = .55; c.lineWidth = 1.8; path(); c.stroke();
    c.globalAlpha = .25; c.lineWidth = 1.2; c.translate(1.6, -1.1); path(); c.stroke(); c.restore(); }
}
const rr = (c, x, y, w, h, r) => () => rrect(c, x, y, w, h, r);
function poly(c, pts) { return () => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); }; }
function ell(c, x, y, rx, ry, rot = 0) { return () => { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, 7); }; }

/* ---- personaje recortado (pies en 0,0; ~420 de alto) ----
   Aspecto (todo opcional, guárdalo en assets/personajes/<nombre>.json):
   outfit: suit | shirt | hoodie | apron | blouse | sweater ; coat (color principal), shirt, tie, pants, skirt (true con blouse), shoes
   hair: short | bun | long | ponytail | curly | wild | buzz | bald ; hairColor ; skin ; eyes (color del iris)
   glasses, beard: full | goatee | stubble, mustache, earrings, mouth: smile | neutral | open, talk (boca que habla), facing (1 | -1) */
function paperPerson(c, it, pal, t) {
  const pose = it.pose || 'stand', outfit = it.outfit || 'suit', main = it.coat || pal.coat, skin = it.skin || pal.skin, pants = it.pants || '#2F3440', shoes = it.shoes || '#1E1A16';
  const hair = it.hair || 'short', hairC = it.hairColor || (hair === 'wild' ? '#E8E4DC' : '#3A2A1E'), shirtC = it.shirt || '#F4EFE3', ink = '#2A1E14', f = it.facing || 1;
  const ph = t * 2.2 + (it.seed || 0), sway = Math.sin(ph * .6) * .02, sit = pose === 'sit' || pose === 'write', skirt = outfit === 'blouse' && it.skirt !== false && !sit;
  const sleeve = outfit === 'shirt' || outfit === 'apron' ? shirtC : main;
  c.save(); if (pose === 'fall') { c.translate(0, -210); c.rotate(-.5 + Math.sin(t * 1.3) * .15); c.translate(0, 210); } else c.rotate(sway);
  const hand = (x, y) => { cut(c, rr(c, x - 15, y - 4, 30, 26, 12), skin, { edge: 4, hatch: false }); cut(c, rr(c, x - 19, y + 2, 9, 15, 4), skin, { edge: 2, hatch: false, sketch: false }); };
  const arm = (sx, sy, ang, len) => { c.save(); c.translate(sx, sy); c.rotate(ang); cut(c, rr(c, -16, 0, 32, len, 15), sleeve, { edge: 5 });
    if (outfit === 'suit' || outfit === 'sweater' || outfit === 'hoodie') cut(c, rr(c, -16, len - 16, 32, 14, 6), outfit === 'suit' ? shirtC : shade(sleeve, -.12), { edge: 2, hatch: false, sketch: false });
    hand(0, len); c.restore(); };
  // piernas o falda
  if (sit) { cut(c, rr(c, -40, -150, 120, 34, 14), pants, { edge: 5 }); cut(c, rr(c, 62, -150, 30, 150, 13), pants, { edge: 5 }); cut(c, rr(c, 52, -14, 58, 18, 9), shoes, { edge: 4, hatch: false }); }
  else if (pose === 'walk') { const sw = Math.sin(t * 5) * .35; [sw, -sw].forEach((a, i) => { c.save(); c.translate(i ? 12 : -12, -170); c.rotate(a); cut(c, rr(c, -16, 0, 32, 165, 13), pants, { edge: 5 }); cut(c, rr(c, -16, 158, 48, 17, 8), shoes, { edge: 4, hatch: false }); c.restore(); }); }
  else if (pose === 'fall') { [[-.7, -18], [.5, 18]].forEach(([a, x]) => { c.save(); c.translate(x, -170); c.rotate(a); cut(c, rr(c, -16, 0, 32, 160, 13), pants, { edge: 5 }); c.restore(); }); }
  else { [-22, 22].forEach(x => { cut(c, rr(c, x - 15, -175, 30, 170, 13), skirt ? skin : pants, { edge: 5 }); cut(c, rr(c, x - 18, -14, 50, 17, 8), shoes, { edge: 4, hatch: false }); }); }
  const by = sit ? -130 : -165; // base del torso
  if (skirt) cut(c, poly(c, [[-52, by], [52, by], [74, by + 92], [-74, by + 92]]), it.skirtColor || shade(main, -.15));
  // brazo de atrás
  const back = { stand: .15, walk: Math.sin(t * 5) * .4, sit: .4, write: -.9, think: .2, point: .2, fall: -2.6, wave: .15, present: .3 }[pose] ?? .15;
  arm(-38, by - 172, back, 140);
  // capucha detrás del cuello
  if (outfit === 'hoodie') cut(c, ell(c, 0, by - 198, 62, 30), shade(main, -.1));
  // torso según la ropa
  const torso = () => poly(c, [[-58, by], [58, by], [50, by - 190], [-50, by - 190]]);
  if (outfit === 'suit') {
    cut(c, torso(), main);
    cut(c, poly(c, [[-16, by - 188], [16, by - 188], [0, by - 130]]), shirtC, { edge: 3, hatch: false });
    cut(c, poly(c, [[-6, by - 176], [6, by - 176], [9, by - 128], [0, by - 118], [-9, by - 128]]), it.tie || pal.accent, { edge: 2, hatch: false });
    cut(c, poly(c, [[-18, by - 190], [-4, by - 150], [-26, by - 120], [-40, by - 186]]), shade(main, .1), { edge: 2, hatch: false });
    cut(c, poly(c, [[18, by - 190], [4, by - 150], [26, by - 120], [40, by - 186]]), shade(main, .1), { edge: 2, hatch: false });
    c.fillStyle = alpha('#1A120A', .55); [by - 100, by - 60].forEach(y => { c.beginPath(); c.arc(0, y, 4.5, 0, 7); c.fill(); });
    c.strokeStyle = alpha('#1A120A', .35); c.lineWidth = 2; c.beginPath(); c.moveTo(22, by - 72); c.lineTo(46, by - 72); c.moveTo(0, by - 120); c.lineTo(0, by); c.stroke();
  } else if (outfit === 'shirt' || outfit === 'apron') {
    cut(c, torso(), shirtC);
    cut(c, poly(c, [[-22, by - 192], [0, by - 176], [-6, by - 160], [-28, by - 178]]), shade(shirtC, -.06), { edge: 2, hatch: false });
    cut(c, poly(c, [[22, by - 192], [0, by - 176], [6, by - 160], [28, by - 178]]), shade(shirtC, -.06), { edge: 2, hatch: false });
    c.fillStyle = alpha('#1A120A', .45); [by - 140, by - 105, by - 70, by - 35].forEach(y => { c.beginPath(); c.arc(0, y, 3.5, 0, 7); c.fill(); });
    c.strokeStyle = alpha('#1A120A', .25); c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, by - 176); c.lineTo(0, by); c.stroke();
    if (outfit === 'apron') { const ac = it.apron || '#C98A5B'; cut(c, poly(c, [[-46, by + 70], [46, by + 70], [44, by - 120], [-44, by - 120]]), ac);
      c.strokeStyle = ac; c.lineWidth = 8; c.beginPath(); c.moveTo(-40, by - 118); c.lineTo(-26, by - 186); c.moveTo(40, by - 118); c.lineTo(26, by - 186); c.stroke();
      cut(c, rr(c, -26, by - 60, 52, 34, 6), shade(ac, -.12), { edge: 2, hatch: false }); }
  } else if (outfit === 'hoodie') {
    cut(c, poly(c, [[-60, by], [60, by], [52, by - 186], [24, by - 196], [-24, by - 196], [-52, by - 186]]), main);
    cut(c, rr(c, -40, by - 74, 80, 52, 14), shade(main, -.1), { edge: 2, hatch: false });
    c.strokeStyle = '#F4EFE3'; c.lineWidth = 3.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(-10, by - 186); c.lineTo(-12, by - 140); c.moveTo(10, by - 186); c.lineTo(12, by - 136); c.stroke();
    c.strokeStyle = alpha('#1A120A', .3); c.lineWidth = 2; c.beginPath(); c.moveTo(-56, by - 12); c.lineTo(56, by - 12); c.stroke();
  } else if (outfit === 'blouse') {
    cut(c, poly(c, [[-54, by], [54, by], [48, by - 188], [-48, by - 188]]), main);
    cut(c, ell(c, 0, by - 186, 22, 12), skin, { edge: 2, hatch: false, sketch: false });
    c.strokeStyle = alpha('#1A120A', .25); c.lineWidth = 2; c.beginPath(); c.moveTo(-50, by - 30); c.quadraticCurveTo(0, by - 18, 50, by - 30); c.stroke();
  } else { // sweater
    cut(c, torso(), main);
    cut(c, ell(c, 0, by - 188, 26, 12), shade(main, -.15), { edge: 2, hatch: false });
    c.strokeStyle = alpha('#1A120A', .18); c.lineWidth = 2; for (let k = -40; k <= 40; k += 10) { c.beginPath(); c.moveTo(k, by - 16); c.lineTo(k, by); c.stroke(); }
  }
  // cabeza
  const hy = by - 252; c.save(); if (pose === 'think') { c.translate(0, hy); c.rotate(-.1); c.translate(0, -hy); }
  // pelo de atrás (detrás de la cara: nunca tapa los ojos)
  if (hair === 'long') cut(c, rr(c, -64, hy - 62, 128, 150, 50), hairC);
  if (hair === 'ponytail') { c.save(); c.translate(-f * 50, hy - 20); c.rotate(-f * .5 + Math.sin(t * 2) * .05); cut(c, rr(c, -16, 0, 32, 96, 16), hairC); c.restore(); }
  if (hair === 'curly') { for (let k = 0; k < 11; k++) { const a = Math.PI * (.95 + k / 10 * 1.1); cut(c, ell(c, Math.cos(a) * 58, hy - 6 + Math.sin(a) * 58, 22, 22), hairC, { edge: 3 }); } }
  if (hair === 'wild') { const pts = []; for (let k = 0; k <= 22; k++) { const a = Math.PI * (1.0 + k / 22), r = 70 + (k % 2 ? 18 : -2) + Math.sin(t * 1.5 + k) * 2.5; pts.push([Math.cos(a) * r, hy - 6 + Math.sin(a) * r * .92]); }
    pts.push([70, hy + 22], [52, hy + 6], [-52, hy + 6], [-70, hy + 22]); cut(c, poly(c, pts), hairC, { edge: 5 }); }
  cut(c, rr(c, -14, by - 206, 28, 24, 6), skin, { edge: 3, hatch: false, sketch: false });           // cuello
  [-50, 50].forEach(x => { cut(c, ell(c, x, hy + 4, 10, 15), skin, { edge: 3, hatch: false }); c.strokeStyle = alpha(ink, .35); c.lineWidth = 1.6; c.beginPath(); c.arc(x, hy + 4, 5, x < 0 ? -1 : 2, x < 0 ? 1.5 : 4.5); c.stroke(); });
  if (it.earrings) { c.fillStyle = '#E8C15A'; [-50, 50].forEach(x => { c.beginPath(); c.arc(x, hy + 20, 4, 0, 7); c.fill(); }); }
  cut(c, ell(c, 0, hy, 50, 58), skin, { hatch: false });                                            // cara
  // rasgos (ojos con blanco, iris, pupila, brillo y párpado; parpadeo cada pocos segundos)
  const ex = x => x + f * 5, ey = hy - 4, blink = ((t + (it.seed || 0) * 1.7) % 4.2) < .12;
  [-17, 17].forEach(x => {
    if (blink) { c.strokeStyle = ink; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(ex(x) - 8, ey); c.quadraticCurveTo(ex(x), ey + 3, ex(x) + 8, ey); c.stroke(); return; }
    c.fillStyle = '#FFFFFF'; c.beginPath(); c.ellipse(ex(x), ey, 9, 7.5, 0, 0, 7); c.fill();
    c.fillStyle = it.eyes || '#5A3B22'; c.beginPath(); c.arc(ex(x) + f * 1.8, ey + .5, 5, 0, 7); c.fill();
    c.fillStyle = '#140D08'; c.beginPath(); c.arc(ex(x) + f * 1.8, ey + .5, 2.6, 0, 7); c.fill();
    c.fillStyle = 'rgba(255,255,255,.95)'; c.beginPath(); c.arc(ex(x) + f * 1.8 + 1.6, ey - 1.6, 1.4, 0, 7); c.fill();
    c.strokeStyle = ink; c.lineWidth = 2.4; c.lineCap = 'round'; c.beginPath(); c.ellipse(ex(x), ey, 9, 7.5, 0, Math.PI * 1.05, Math.PI * 1.95); c.stroke(); });
  const browUp = pose === 'think' ? 5 : 0; c.strokeStyle = shade(hairC === '#E8E4DC' ? '#8A8278' : hairC, -.1); c.lineWidth = 4; c.lineCap = 'round';
  [-17, 17].forEach((x, i) => { const up = i === 1 ? browUp : 0; c.beginPath(); c.moveTo(ex(x) - 9, ey - 13 - up); c.quadraticCurveTo(ex(x), ey - 18 - up, ex(x) + 9, ey - 14 - up); c.stroke(); });
  c.strokeStyle = alpha(ink, .55); c.lineWidth = 2.2; c.beginPath(); c.moveTo(f * 7, hy + 4); c.quadraticCurveTo(f * 13, hy + 14, f * 4, hy + 15); c.stroke();          // nariz
  c.fillStyle = 'rgba(214,110,90,.26)'; [-31, 31].forEach(x => { c.beginPath(); c.ellipse(x + f * 5, hy + 16, 10, 6, 0, 0, 7); c.fill(); });                            // mejillas
  if (it.beard === 'full') cut(c, poly(c, [[-48, hy + 2], [-40, hy + 40], [0, hy + 62], [40, hy + 40], [48, hy + 2], [30, hy + 20], [0, hy + 30], [-30, hy + 20]]), hairC, { edge: 3 });
  else if (it.beard === 'goatee') cut(c, poly(c, [[-12, hy + 34], [12, hy + 34], [8, hy + 52], [-8, hy + 52]]), hairC, { edge: 2, hatch: false });
  else if (it.beard === 'stubble') { c.fillStyle = alpha(hairC, .25); c.beginPath(); c.ellipse(0, hy + 32, 40, 24, 0, 0, Math.PI); c.fill(); }
  if (it.mustache) cut(c, poly(c, [[f * 5 - 24, hy + 26], [f * 5, hy + 18], [f * 5 + 24, hy + 26], [f * 5 + 13, hy + 31], [f * 5, hy + 26], [f * 5 - 13, hy + 31]]), hairC, { edge: 3, hatch: false });
  const talking = it.talk && Math.sin(t * 13) > -.2, mood = it.mouth || 'smile', my = hy + 30;
  if (talking || mood === 'open') { c.fillStyle = '#6E2A22'; c.beginPath(); c.ellipse(f * 5, my, 9, talking ? 4 + Math.abs(Math.sin(t * 13)) * 4 : 6, 0, 0, 7); c.fill(); c.fillStyle = '#F2EDE4'; c.fillRect(f * 5 - 6, my - 4, 12, 2.5); }
  else if (mood === 'neutral') { c.strokeStyle = ink; c.lineWidth = 2.6; c.beginPath(); c.moveTo(f * 5 - 9, my); c.lineTo(f * 5 + 9, my); c.stroke(); }
  else { c.strokeStyle = ink; c.lineWidth = 2.8; c.lineCap = 'round'; c.beginPath(); c.arc(f * 5, my - 9, 12, .35, Math.PI - .35); c.stroke(); }
  // pelo de adelante: solo arriba de las cejas (y por los lados de la cara)
  const cap = (fr) => poly(c, [[-53, hy + 4], [-56, hy - 28], [-40, hy - 56], [0, hy - 70], [40, hy - 56], [56, hy - 28], [53, hy + 4], [47, hy + 4], [45, hy - 26], ...fr, [-45, hy - 26], [-47, hy + 4]]);
  if (hair === 'short') cut(c, cap([[28, hy - 36], [0, hy - 32], [-26, hy - 38]]), hairC);
  else if (hair === 'bun') { cut(c, ell(c, -f * 6, hy - 76, 24, 20), hairC); cut(c, cap([[30, hy - 34], [10, hy - 44], [-20, hy - 40]]), hairC); }
  else if (hair === 'long' || hair === 'ponytail') cut(c, cap([[36, hy - 30], [16, hy - 44], [-14, hy - 40], [-34, hy - 30]]), hairC);
  else if (hair === 'curly') { cut(c, cap([[30, hy - 38], [0, hy - 36], [-30, hy - 38]]), hairC); for (let k = 0; k < 7; k++) cut(c, ell(c, -36 + k * 12, hy - 40 - (k % 2) * 6, 11, 11), hairC, { edge: 2, sketch: false }); }
  else if (hair === 'buzz') { c.save(); c.globalAlpha = .55; cut(c, cap([[30, hy - 38], [0, hy - 36], [-30, hy - 38]]), hairC, { edge: 2 }); c.restore(); }
  // mechones dibujados a lápiz
  if (['short', 'bun', 'long', 'ponytail'].includes(hair)) { c.strokeStyle = alpha(shade(hairC, .35), .55); c.lineWidth = 2; for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(k * 14, hy - 62); c.quadraticCurveTo(k * 18 + 6, hy - 50, k * 16 + 4, hy - 40); c.stroke(); } }
  if (it.glasses) { c.strokeStyle = it.glasses === true ? '#1F1A16' : it.glasses; c.lineWidth = 3; [-17, 17].forEach(x => { rrect(c, ex(x) - 14, ey - 11, 28, 22, 8); c.stroke(); }); c.beginPath(); c.moveTo(ex(-17) + 14, ey - 2); c.lineTo(ex(17) - 14, ey - 2); c.moveTo(ex(-17) - 14, ey - 4); c.lineTo(-48, ey - 6); c.moveTo(ex(17) + 14, ey - 4); c.lineTo(48, ey - 6); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.18)'; [-17, 17].forEach(x => { c.beginPath(); c.moveTo(ex(x) - 8, ey - 8); c.lineTo(ex(x) - 2, ey - 8); c.lineTo(ex(x) - 10, ey + 6); c.closePath(); c.fill(); }); }
  c.restore();
  // brazo de adelante según la pose
  if (pose === 'write') arm(38, by - 172, -1.05 + Math.sin(t * 9) * .05, 140);
  else if (pose === 'think') arm(38, by - 172, 1.0, 70);    // brazo cruzado: pensando (no tapa la cara)
  else if (pose === 'point') arm(38, by - 172, -1.9, 150);
  else if (pose === 'wave') arm(38, by - 172, -2.7 + Math.sin(t * 6) * .25, 130);
  else if (pose === 'present') arm(38, by - 172, -1.35, 140);
  else if (pose === 'fall') arm(38, by - 172, 2.6, 140);
  else if (pose === 'walk') arm(38, by - 172, -Math.sin(t * 5) * .4, 140);
  else arm(38, by - 172, -.15, 140);
  if (pose === 'fall') { c.strokeStyle = alpha(pal.ink, .5); c.lineWidth = 4; for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(-90 + k * 60, -480 - (t * 300 % 80)); c.lineTo(-90 + k * 60, -400 - (t * 300 % 80)); c.stroke(); } }
  c.restore();
}
/* ---- escenografía ---- */
const PROPS = {
  logo: (c, it, pal) => { const im = IMG[it.img]; if (!im) return; const z = 160 * (it.size || 1), h = z * im.height / im.width; cut(c, rr(c, -z / 2 - 26, -h - 52, z + 52, h + 52, 26), '#FFFDF7', { hatch: false }); c.drawImage(im, -z / 2, -h - 26, z, h); },
  desk(c, it, pal) { const w = 420; cut(c, rr(c, -w / 2, -150, w, 26, 6), it.color || '#7A5134'); [-w / 2 + 20, w / 2 - 40].forEach(x => cut(c, rr(c, x, -126, 20, 126, 4), '#5E3E28', { edge: 5 }));
    cut(c, poly(c, [[-150, -152], [-40, -152], [-50, -160], [-140, -160]]), '#F7F1E3', { edge: 3, hatch: false }); cut(c, poly(c, [[-30, -153], [70, -153], [62, -166], [-24, -166]]), '#F7F1E3', { edge: 3, hatch: false });
    cut(c, rr(c, 110, -180, 26, 30, 5), '#2B2B33', { edge: 3, hatch: false });
    if (it.lamp !== false) { cut(c, rr(c, 160, -300, 10, 150, 4), '#3A3A3A', { edge: 3 }); cut(c, poly(c, [[130, -300], [210, -300], [190, -350], [150, -350]]), '#2F5B4A', { edge: 4 });
      const g = c.createRadialGradient(170, -250, 10, 170, -200, 260); g.addColorStop(0, alpha(pal.light, .55)); g.addColorStop(1, alpha(pal.light, 0)); c.fillStyle = g; c.beginPath(); c.moveTo(140, -300); c.lineTo(200, -300); c.lineTo(330, -150); c.lineTo(10, -150); c.closePath(); c.fill(); } },
  chair(c, it) { cut(c, rr(c, -60, -170, 16, 170, 5), '#5E3E28', { edge: 5 }); cut(c, rr(c, -60, -110, 120, 18, 6), '#7A5134'); cut(c, rr(c, 44, -100, 16, 100, 5), '#5E3E28', { edge: 5 }); },
  window(c, it, pal, t) { const w = 300, h = 380; cut(c, rr(c, -w / 2, -h, w, h, 8), '#6B4A32');
    c.save(); rrect(c, -w / 2 + 18, -h + 18, w - 36, h - 36, 4); c.clip(); const g = c.createLinearGradient(0, -h, 0, 0); g.addColorStop(0, it.sky || '#9EC3D8'); g.addColorStop(1, '#E9D9B5'); c.fillStyle = g; c.fillRect(-w, -h, w * 2, h);
    for (let k = 0; k < 6; k++) { const bx = -w / 2 + k * 52, bh = 60 + hash(k * 3) * 90; c.fillStyle = alpha(pal.ink, .25); c.fillRect(bx, -40 - bh, 44, bh); c.beginPath(); c.moveTo(bx - 4, -40 - bh); c.lineTo(bx + 22, -70 - bh); c.lineTo(bx + 48, -40 - bh); c.fill(); } c.restore();
    c.fillStyle = '#6B4A32'; c.fillRect(-5, -h + 18, 10, h - 36); c.fillRect(-w / 2 + 18, -h / 2 - 5, w - 36, 10); },
  clocktower(c, it, pal, t) { cut(c, rr(c, -80, -560, 160, 560, 4), it.color || '#B9875A'); cut(c, poly(c, [[-100, -560], [100, -560], [0, -700]]), '#6E3B2A');
    for (let k = 0; k < 5; k++) cut(c, rr(c, -50 + (k % 2) * 60, -400 + Math.floor(k / 2) * 110, 40, 60, 18), '#5A3E2A', { edge: 3, hatch: false });
    paperClock(c, 0, -470, 62, t * (it.speed ?? 1), pal); },
  clock(c, it, pal, t) { paperClock(c, 0, -90, 90, t * (it.speed ?? 1), pal); },
  city(c, it, pal) { const n = it.n || 7; for (let k = 0; k < n; k++) { const bw = 120 + hash(k * 5) * 60, bh = 200 + hash(k * 7) * 260, x = -n * 80 + k * 160;
    cut(c, rr(c, x, -bh, bw, bh, 4), pal.wash[k % pal.wash.length]); for (let j = 0; j < 4; j++) for (let i = 0; i < 2; i++) { c.fillStyle = alpha(pal.light, .8); c.fillRect(x + 22 + i * 46, -bh + 30 + j * 56, 24, 30); } } },
  roof(c, it) { cut(c, poly(c, [[-260, 0], [260, 0], [200, -120], [-200, -120]]), it.color || '#9B4A33'); cut(c, rr(c, -240, 0, 480, 260, 4), '#C9A27A'); },
  door(c) { cut(c, rr(c, -80, -320, 160, 320, 70), '#6B4A32'); cut(c, ell(c, 50, -150, 9, 9), '#E3C07A', { hatch: false }); },
  train(c, it, pal) { [0, 1, 2].forEach(k => { const x = k * 270; cut(c, rr(c, x, -170, 250, 140, 14), k ? pal.coat2 : pal.accent); for (let j = 0; j < 3; j++) cut(c, rr(c, x + 25 + j * 75, -150, 55, 50, 6), alpha(pal.light, .9), { edge: 3, hatch: false });
    [40, 200].forEach(wx => cut(c, ell(c, x + wx, -24, 26, 26), '#2A2A2A', { edge: 4, hatch: false })); }); cut(c, rr(c, -40, -230, 50, 70, 8), '#3A3A3A'); },
  sun(c, it, pal, t) { c.save(); c.rotate(t * .2); for (let k = 0; k < 12; k++) { c.rotate(Math.PI / 6); cut(c, poly(c, [[-12, -120], [12, -120], [0, -170]]), '#F2B33D', { edge: 4, hatch: false }); } c.restore(); cut(c, ell(c, 0, 0, 100, 100), '#F6C453'); },
  moon(c) { cut(c, () => { c.beginPath(); c.arc(0, 0, 90, 0, 7); c.arc(34, -20, 80, 0, 7, true); }, '#F3E7C4'); },
  stars(c, it, pal, t) { for (let k = 0; k < (it.n || 30); k++) { const x = (hash(k) - .5) * 1600, y = (hash(k + 50) - .5) * 700, s = 4 + hash(k * 3) * 6; c.fillStyle = alpha(pal.light, .6 + .4 * Math.sin(t * 2 + k)); c.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? s * .4 : s, a = i * Math.PI / 5; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.fill(); } },
  planet(c, it, pal, t) { cut(c, ell(c, 0, 0, 150, 150), it.color || '#5E8FB8'); c.save(); c.beginPath(); c.arc(0, 0, 150, 0, 7); c.clip(); c.fillStyle = '#7FAF7A'; for (let k = 0; k < 5; k++) { c.beginPath(); c.ellipse(((hash(k) - .5) * 260 + t * 20) % 300 - 50, (hash(k + 9) - .5) * 220, 50 + hash(k) * 40, 30, hash(k) * 3, 0, 7); c.fill(); } c.restore(); },
  bulb(c, it, pal, t) { const g = c.createRadialGradient(0, -90, 10, 0, -90, 200); g.addColorStop(0, alpha(pal.light, .7)); g.addColorStop(1, alpha(pal.light, 0)); c.fillStyle = g; c.beginPath(); c.arc(0, -90, 200, 0, 7); c.fill();
    cut(c, ell(c, 0, -100, 70, 80), '#FFF1B8'); cut(c, rr(c, -30, -30, 60, 40, 8), '#8A8F99', { edge: 4 }); },
  note(c, it, pal) { const w = it.w || 360, h = it.h || 240; c.save(); c.rotate(it.rot ?? -.04); cut(c, poly(c, [[-w / 2, -h], [w / 2, -h + 6], [w / 2 - 4, 0], [-w / 2 + 3, -4]]), '#F8F3E6', { hatch: false });
    c.strokeStyle = 'rgba(80,110,160,.25)'; c.lineWidth = 1.5; for (let y = -h + 50; y < -10; y += 34) { c.beginPath(); c.moveTo(-w / 2 + 20, y); c.lineTo(w / 2 - 20, y); c.stroke(); }
    c.font = `400 ${it.size || 40}px ${HAND}`; c.fillStyle = "#2A1E14"; c.textBaseline = 'alphabetic'; String(it.text || '').split('\n').forEach((ln, i) => c.fillText(ln, -w / 2 + 26, -h + 58 + i * 46)); c.restore(); },
  bubble(c, it, pal) { const w = it.w || 380, h = it.h || 150; cut(c, ell(c, 0, -h / 2, w / 2, h / 2), '#FFFDF6', { hatch: false }); [[-w * .32, 30, 22], [-w * .42, 66, 13]].forEach(([x, y, r]) => cut(c, ell(c, x, y, r, r), '#FFFDF6', { hatch: false, edge: 4 }));
    c.font = `400 ${it.size || 44}px ${HAND}`; c.fillStyle = "#2A1E14"; c.textAlign = 'center'; c.textBaseline = 'middle'; String(it.text || '').split('\n').forEach((ln, i, a) => c.fillText(ln, 0, -h / 2 + (i - (a.length - 1) / 2) * 48)); c.textAlign = 'left'; },
  caption(c, it, pal) { c.font = `400 ${it.size || 46}px ${HAND}`; const tw = c.measureText(it.text || '').width, w = tw + 70, h = (it.size || 46) * 1.7; const pts = [];
    for (let k = 0; k <= 12; k++) pts.push([k / 12 * w, (hash(k + 3) - .5) * 6]); for (let k = 12; k >= 0; k--) pts.push([k / 12 * w, h + (hash(k + 30) - .5) * 8]);
    c.save(); c.rotate(it.rot ?? -.03); cut(c, poly(c, pts), it.color || '#F6EBCF', { hatch: false, edge: 4 }); c.fillStyle = "#2A1E14"; c.textBaseline = 'middle'; c.fillText(it.text || '', 35, h / 2 + 2); c.restore(); },
  arrow(c, it, pal) { const L = it.len || 220; c.save(); c.rotate(it.rot || 0); c.strokeStyle = it.color || pal.accent; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(L * .5, -40, L, 0); c.stroke(); c.beginPath(); c.moveTo(L - 34, -24); c.lineTo(L, 0); c.lineTo(L - 30, 28); c.stroke(); c.restore(); }
};
function paperClock(c, x, y, r, t, pal) { cut(c, ell(c, x, y, r, r), '#F7EFD9', { hatch: false }); c.strokeStyle = pal.ink; c.lineWidth = 3; for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; c.beginPath(); c.moveTo(x + Math.sin(a) * r * .78, y - Math.cos(a) * r * .78); c.lineTo(x + Math.sin(a) * r * .9, y - Math.cos(a) * r * .9); c.stroke(); }
  const hand = (a, L, w) => { c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sin(a) * L, y - Math.cos(a) * L); c.stroke(); }; hand(t * .5, r * .5, 6); hand(t * 6, r * .75, 3.5); }
function drawStory(c, sc, t) {
  const pal = { ...(PAL[sc.palette || 'sepia'] || PAL.sepia), ...(sc.colors || {}) };
  const cam = sceneCam(sc, t, { x: W / 2, y: H / 2, z: 1 + .05 * clamp(t / (sc._dur || 10)) });
  if (!NOBG) { const bg = watercolor(sc, pal), px = (cam.x - W / 2) * .15, py = (cam.y - H / 2) * .15; c.drawImage(bg, -px - 40, -py - 40, W + 80, H + 80); }
  c.save(); applyCam(c, cam, t, sc);
  [...(sc.items || [])].map((it, i) => ({ ...it, _i: i })).sort((a, b) => (a.depth ?? .5) - (b.depth ?? .5)).forEach(it => {
    const ta = it.t ?? 0, p = lin(t, ta, .7); if (p <= 0) return; const oT = it.outAt ?? it.outT, out = oT != null ? eio(lin(t, oT, .5)) : 0; if (out >= 1) return;
    // posición: keyframes de movimiento (x, y en fracciones de pantalla)
    let x = it.x ?? .5, y = it.y ?? .8; (it.move || []).forEach(m => { const e = eio(lin(t, m.t ?? 0, m.d || 1.5)); x = lerp(x, m.x ?? x, e); y = lerp(y, m.y ?? y, e); });
    const d = it.depth ?? .5, par = (d - .5) * .25, X = x * W - (cam.x - W / 2) * par, Y = y * H - (cam.y - H / 2) * par;
    const e = eback(p), s = (it.s || 1) * U * (.85 + .15 * Math.min(e, 1));
    c.save(); c.globalAlpha = clamp(p * 2) * (1 - out); c.translate(X, Y + (1 - Math.min(e, 1)) * 120 * U + out * 80 * U); c.rotate((1 - Math.min(e, 1)) * .2 + Math.sin(t * 1.1 + it._i) * .006 + (it.rot0 || 0)); c.scale(s * (it.flip ? -1 : 1), s);
    if (it.kind === 'person') paperPerson(c, it, pal, t); else if (PROPS[it.kind]) PROPS[it.kind](c, it, pal, t);
    c.restore(); });
  c.restore();
}
DRAW.story = drawStory;
