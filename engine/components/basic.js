/** @componente hook
 *  @tipo escena
 *  @que Portada. Con "visual" dibuja un objeto del tema (cualquier escena: iso con formas temáticas, story de recortes, globe, whiteboard) que entra subiendo; layout split (visual a la derecha), full (visual a pantalla completa y título abajo), center o top (visual arriba, título centrado). Sin visual: hoja de ingeniería con objeto de alambre (layout sheet). El titular usa la tipografía del look.
 *  @cuando Siempre al inicio (gancho). Cada video debe tener un visual distinto y relacionado con el tema; evita repetir la hoja de alambre. Portada estética: sin personas (salvo historias), "logo" oficial opcional arriba del título, fondo del look (degradado con halo, nunca colores al azar).
 *  @ejemplo {"p":0,"type":"hook","num":1,"kicker":"Fundamentos","title":"¿Qué es una *expresión regular*?","sub":"Explicado en un minuto","measure":"60 s","punch":["regular"]}  ·  con visual: {"type":"hook","layout":"split","kicker":"Claude","title":"¿Qué es una *skill*?","visual":{"type":"iso","blocks":[{"id":"d","shape":"doc","x":0,"y":0,"label":"SKILL.md"}]}}
 */
/** @componente section
 *  @tipo escena
 *  @que Capítulo o remate: número de sección en contorno, regla graduada que se traza y título.
 *  @cuando Para separar partes de un video largo o para la frase final antes del cierre.
 *  @ejemplo {"type":"section","num":2,"title":"Cómo *funciona*","sub":"Paso a paso"}
 */
/** @componente bullets
 *  @tipo escena
 *  @que Lista numerada estilo técnico (01, 02…) con líneas divisorias que se trazan; cada punto entra cuando la voz lo dice.
 *  @cuando Trucos, pasos, ventajas. Máx. 4 en horizontal, 3 en vertical.
 *  @ejemplo {"type":"bullets","title":"3 trucos","items":[{"text":"*-w* solo palabras completas","at":"palabras"}]}
 */
/** @componente stat
 *  @tipo escena
 *  @que Cifra grande que cuenta hacia arriba, con unidad, etiqueta y fuente.
 *  @cuando Un dato duro con fuente (benchmark, severidad, usuarios).
 *  @ejemplo {"type":"stat","value":"0.082","unit":"segundos","label":"Kernel de Linux completo","source":"README de ripgrep"}
 */
/** @componente news
 *  @tipo escena
 *  @que Titular de noticia: fuente, fecha, titular y estado técnico (VULNERABILIDAD, PARCHEADO, NUEVO).
 *  @cuando Videos de noticias del día.
 *  @ejemplo {"type":"news","source":"Google · Blog","date":"7 dic 2026","headline":"…","stamp":"Parcheado","stampColor":"verde"}
 */
/** @componente repo
 *  @tipo escena
 *  @que Tarjeta de repositorio dibujada: dueño/nombre, descripción, temas, lenguaje, estrellas y forks que cuentan.
 *  @cuando Presentar un repo cuando no hay captura o como resumen.
 *  @ejemplo {"type":"repo","repo":"BurntSushi/ripgrep","desc":"…","stars":50000,"lang":"Rust","langColor":"#DEA584","license":"MIT"}
 */
/** @componente compare
 *  @tipo escena
 *  @que Dos columnas A vs B (antes/después) con ítems que entran al ritmo de la voz.
 *  @cuando Comparaciones de herramientas o enfoques.
 *  @ejemplo {"type":"compare","title":"grep vs rg","left":{"title":"grep","items":["…"]},"right":{"title":"ripgrep","items":["…"]}}
 */
/** @componente flow
 *  @tipo escena
 *  @que Diagrama de nodos con flechas que se dibujan.
 *  @cuando Procesos lineales simples (si es arquitectura, mejor iso).
 *  @ejemplo {"type":"flow","title":"Del texto al resultado","nodes":[{"id":"a","label":"Texto","at":"texto"},{"id":"b","label":"Patrón","at":"patrón"}]}
 */
/** @componente image
 *  @tipo escena
 *  @que Imagen propia con movimiento Ken Burns y pie de foto.
 *  @cuando Solo imágenes que dio la persona o capturas propias.
 *  @ejemplo {"type":"image","img":"assets/foto.jpg","kb":[1,1.12],"caption":"…"}
 */
/** @componente techSheet
 *  @tipo ayuda
 *  @que Hoja técnica: marco fino, marcas de registro en esquinas y reglas graduadas con firma.
 *  @cuando La usan hook y section; úsala en escenas nuevas de estilo plano.
 *  @ejemplo techSheet(c, t, { sheet: "SFESS · 001" })
 */
/** @componente dimension
 *  @tipo ayuda
 *  @que Cota de ingeniería: línea con flechas y valor en mono que se traza.
 *  @cuando Para medir o anotar algo (ancho de un título, una distancia, un tiempo).
 *  @ejemplo dimension(c, x0, x1, y, "0.082 s", t, t0)
 */
/** @componente wireHero
 *  @tipo ayuda
 *  @que Poliedro de alambre girando con ejes punteados y cota de diámetro.
 *  @cuando Elemento visual técnico para portadas.
 *  @ejemplo wireHero(c, cx, cy, r, t, t0, indice)
 */
/** @componente stamp
 *  @tipo ayuda
 *  @que Estado técnico: marco rectangular que se traza + texto mono (sustituye al sello rotado).
 *  @cuando Marcar un estado: PARCHEADO, NUEVO, CONFIRMADO.
 *  @ejemplo stamp(c, "Parcheado", x, y, t, t0, "verde")
 */
/* ---------- componentes 2D ---------- */
function sceneCam(sc, t, def) { const kfs = (sc.cam || []).map(k => ({ t: k.t, d: k.d || .9, x: k.x != null ? k.x * W : def.x, y: k.y != null ? k.y * H : def.y, z: k.z || def.z })); return camAt(kfs, t, def); }
/* hoja técnica: marco fino, marcas de registro en esquinas y reglas con graduación (estilo plano de ingeniería) */
function techSheet(c, t, o = {}) {
  const m = (VERT ? 40 : 48) * U, ink = alpha(DARKBG ? '#FFFFFF' : P.ink, .32), a = eo(lin(t, 0, .8));
  c.save(); c.strokeStyle = ink; c.fillStyle = ink; c.lineWidth = 1; c.globalAlpha = a;
  c.strokeRect(m + .5, m + .5, W - 2 * m, H - 2 * m);
  [[m, m], [W - m, m], [m, H - m], [W - m, H - m]].forEach(([x, y]) => { c.beginPath(); c.moveTo(x - 14 * U, y); c.lineTo(x + 14 * U, y); c.moveTo(x, y - 14 * U); c.lineTo(x, y + 14 * U); c.stroke(); });
  type(c, 400, 12 * U, LABEL, .08); c.textBaseline = 'top';
  for (let x = m, k = 0; x < W - m; x += 20 * U, k++) { const L = k % 10 === 0 ? 12 : k % 5 === 0 ? 8 : 4; c.beginPath(); c.moveTo(x + .5, m); c.lineTo(x + .5, m + L * U); c.stroke(); if (k % 10 === 0 && k) c.fillText(String(k * 2), x + 3 * U, m + 4 * U); }
  for (let y = m, k = 0; y < H - m; y += 20 * U, k++) { const L = k % 10 === 0 ? 12 : k % 5 === 0 ? 8 : 4; c.beginPath(); c.moveTo(m, y + .5); c.lineTo(m + L * U, y + .5); c.stroke(); }
  if (o.sheet) { type(c, 500, 14 * U, LABEL, .12); c.textAlign = 'right'; c.textBaseline = 'alphabetic'; c.fillText(o.sheet.toUpperCase(), W - m - 16 * U, H - m - 14 * U); c.textAlign = 'left'; }
  c.restore(); c.letterSpacing = '0px';
}
/* cota: línea con extremos y valor en mono, se traza de izquierda a derecha */
function dimension(c, x0, x1, y, label, t, t0) {
  const p = eio(lin(t, t0, .8)); if (p <= 0) return; const ink = DARKBG ? '#CBD5E1' : P.sub, xe = lerp(x0, x1, p);
  c.save(); c.strokeStyle = ink; c.fillStyle = ink; c.lineWidth = 1.2 * U;
  c.beginPath(); c.moveTo(x0, y - 12 * U); c.lineTo(x0, y + 12 * U); c.moveTo(x0, y); c.lineTo(xe, y); if (p >= 1) { c.moveTo(x1, y - 12 * U); c.lineTo(x1, y + 12 * U); } c.stroke();
  [[x0, 1], [xe, -1]].forEach(([x, d]) => { c.beginPath(); c.moveTo(x, y); c.lineTo(x + d * 12 * U, y - 5 * U); c.lineTo(x + d * 12 * U, y + 5 * U); c.closePath(); c.fill(); });
  if (label && p > .6) { type(c, 500, 18 * U, LABEL, .1); const tw = c.measureText(label).width, cx = (x0 + x1) / 2; c.globalAlpha = eo((p - .6) / .4);
    c.fillStyle = DARKBG ? '#0B1020' : P.bg0; c.fillRect(cx - tw / 2 - 10 * U, y - 12 * U, tw + 20 * U, 24 * U); c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(label, cx, y + 1); }
  c.restore(); c.letterSpacing = '0px';
}
/* objeto de alambre acotado (poliedro girando + ejes + cota de diámetro) */
function wireHero(c, cx, cy, r, t, t0, k = 0) {
  const a = eo(lin(t, t0, 1)); if (a <= 0) return; const P3 = POLY[k % 3], ax = t * .32 + 1, bx = t * .21 + .4;
  const pr = P3.v.map(([x, y, z]) => { let x1 = x * Math.cos(ax) - z * Math.sin(ax), z1 = x * Math.sin(ax) + z * Math.cos(ax); let y1 = y * Math.cos(bx) - z1 * Math.sin(bx), z2 = y * Math.sin(bx) + z1 * Math.cos(bx); const s = 4 / (4 + z2); return [cx + x1 * r * s * .55, cy + y1 * r * s * .55, z2]; });
  c.save(); c.globalAlpha = a; c.lineWidth = 1.6 * U;
  P3.e.forEach(([m, n]) => { const z = (pr[m][2] + pr[n][2]) / 2; c.strokeStyle = alpha(DARKBG ? '#C7D2FE' : P.ink, z < 0 ? .75 : .22); c.beginPath(); c.moveTo(pr[m][0], pr[m][1]); c.lineTo(pr[n][0], pr[n][1]); c.stroke(); });
  c.setLineDash([6 * U, 6 * U]); c.strokeStyle = alpha(P.azul, .6); c.lineWidth = 1 * U;
  c.beginPath(); c.moveTo(cx - r * 1.05, cy); c.lineTo(cx + r * 1.05, cy); c.moveTo(cx, cy - r * 1.05); c.lineTo(cx, cy + r * 1.05); c.stroke(); c.setLineDash([]);
  c.beginPath(); c.arc(cx, cy, r * .78, 0, 7); c.strokeStyle = alpha(P.azul, .35); c.stroke(); c.restore();
  dimension(c, cx - r * .78, cx + r * .78, cy + r * 1.02, 'Ø ' + Math.round(r * 2 / U), t, t0 + .6);
}
/* visual temático de la portada: cualquier escena (iso, story, globe, whiteboard…) dibujada sin fondo en un lienzo aparte */
const _visC = {};
function hookVisual(sc, t) {
  const v = sc.visual; if (!v || !DRAW[v.type]) return null;
  const k = 'v' + sc.idx; if (!_visC[k]) { const cv = document.createElement('canvas'); cv.width = W; cv.height = H; _visC[k] = { cv, sc: { ...v, idx: 900 + sc.idx } }; }
  const o = _visC[k], g = o.cv.getContext('2d'); o.sc._lt = t; o.sc._dur = sc._dur; o.sc.start = sc.start; o.sc.end = sc.end;
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); const nb = NOBG; NOBG = v.type !== 'story'; g.save(); DRAW[v.type](g, o.sc, t); g.restore(); NOBG = nb;
  return o.cv;
}
function drawHook(c, sc, t) {
  const cam = sceneCam(sc, t, { x: W / 2, y: H / 2, z: 1 + .025 * clamp(t / sc._dur) });
  const lay = sc.layout || (sc.visual ? (VERT ? 'top' : 'split') : 'sheet'), vis = hookVisual(sc, t);
  background(c, { ...sc, bg: sc.bg || (S.look && S.look !== 'ingenieria' ? 'plain' : '2d') }, t, cam);
  // visual temático: entra subiendo y se queda flotando
  if (vis) { const e = eo(lin(t, sc.visualAt ?? 0, 1.1)), dy = (1 - e) * 60 * U; c.save(); c.globalAlpha = e;
    if (lay === 'full') c.drawImage(vis, 0, dy);
    else if (lay === 'top') c.drawImage(vis, 0, 0, W, H, 0, -H * .2 + dy, W, H);
    else if (lay === 'center') c.drawImage(vis, W * .18, -H * .06 + dy, W * .64, H * .64);
    else c.drawImage(vis, W * .24, dy);
    c.restore();
    if (lay === 'full') { const g = c.createLinearGradient(0, H * .45, 0, H); const b = DARKBG ? '#0B1020' : P.bg0; g.addColorStop(0, alpha(b, 0)); g.addColorStop(1, alpha(b, .92)); c.fillStyle = g; c.fillRect(0, H * .45, W, H * .55); } }
  c.save(); applyCam(c, cam, t, sc);
  const center = lay === 'center' || lay === 'top';
  const x0 = center ? W / 2 : (VERT ? 90 : 150) * U;
  let y = lay === 'full' ? H * .6 : lay === 'center' ? H * .56 : lay === 'top' ? H * .58 : H * .3;
  if (!vis && sc.hero !== false) wireHero(c, VERT ? W * .72 : W * .79, VERT ? H * .17 : H * .47, (VERT ? 170 : 250) * U, t, .2, sc.idx || 0);
  // logo oficial arriba del título (p. ej. {"logo":{"img":"icons/aws-logo.svg","h":70}})
  if (sc.logo && IMG[sc.logo.img]) { const im = IMG[sc.logo.img], lh = (sc.logo.h || 64) * U, lw = lh * im.width / im.height, e = eo(lin(t, sc.logo.t ?? .05, .6));
    const ly = center ? H * .07 : y - lh - 24 * U; c.save(); c.globalAlpha = e; c.drawImage(im, center ? x0 - lw / 2 : x0, ly + (1 - e) * 20 * U, lw, lh); c.restore(); if (!center) y += 10 * U; }
  const idx = String(sc.num ?? 1).padStart(3, '0');
  if (sc.kicker) y += pill(c, (lay === 'sheet' ? `${idx}  /  ${sc.kicker}` : sc.kicker), x0, y, t, sc.kickerAt ?? .05, { color: sc.kickerColor, rule: 48, align: center ? 'center' : 'left' }) + 40 * U;
  if (sc.big) { const p = eo(lin(t, sc.bigAt ?? .2, .6)); c.save(); c.globalAlpha = p; type(c, LOOK.dw || 700, (VERT ? 220 : 240) * U, DISPLAY); c.fillStyle = COL(sc.bigColor || 'azul'); c.textAlign = center ? 'center' : 'left'; c.fillText(sc.big, x0, y + 200 * U + (1 - p) * 30 * U); c.restore(); y += 240 * U; }
  const size = (sc.size || (VERT ? 100 : center ? 96 : 104)) * U, maxW = center ? W * (VERT ? .86 : .7) : VERT ? W * .82 : lay === 'split' ? W * .48 : W * .56;
  const ttl = LOOK.upper ? (sc.title || '').toUpperCase() : (sc.title || '');
  const h = richText(c, ttl, x0, y + size * .85, t, { size, maxW, t0: sc.titleAt ?? .15, step: .07, lh: 1.04, align: center ? 'center' : 'left' });
  if (lay === 'sheet') { L0 = layoutRich(c, ttl, size, LOOK.dw || 700, maxW); const tw = Math.max(...L0.lines.map(l => l.reduce((a, w) => a + w.wd, 0) + L0.sp * (l.length - 1))); dimension(c, x0, x0 + tw, y + h + 24 * U, sc.measure || '', t, (sc.titleAt ?? .15) + .6); }
  if (sc.sub) richText(c, sc.sub, x0, y + h + (lay === 'sheet' ? 110 : 64) * U, t, { size: (VERT ? 42 : 38) * U, weight: 400, color: P.sub, maxW: center ? W * .7 : VERT ? W * .8 : W * .46, t0: sc.subAt ?? .9, step: .04, align: center ? 'center' : 'left' });
  c.restore(); if (lay === 'sheet') techSheet(c, t, { sheet: `SFESS · ${idx}` });
}
let L0;
function drawSection(c, sc, t) {
  const cam = sceneCam(sc, t, { x: W / 2, y: H / 2, z: 1 }); background(c, { ...sc, bg: sc.bg || '2d' }, t, cam); c.save(); applyCam(c, cam, t, sc);
  const x0 = (VERT ? 90 : 150) * U, cy = H * (VERT ? .42 : .46);
  if (sc.num != null) { const p = eo(lin(t, .05, .7)); type(c, 400, (VERT ? 200 : 220) * U, LABEL, -.04); c.save(); c.lineWidth = 1.6 * U; c.strokeStyle = alpha(DARKBG ? '#FFFFFF' : P.ink, .5 * p); c.strokeText(String(sc.num).padStart(2, '0'), x0 - 8 * U, cy - 70 * U + (1 - p) * 20 * U); c.restore(); c.letterSpacing = '0px'; }
  // regla con graduación que se traza
  const rp = eio(lin(t, .15, .9)), rw = (W - 2 * x0) * rp; c.save(); c.strokeStyle = alpha(DARKBG ? '#FFFFFF' : P.ink, .4); c.lineWidth = 1.2 * U; c.beginPath(); c.moveTo(x0, cy - 30 * U); c.lineTo(x0 + rw, cy - 30 * U);
  for (let x = 0; x < rw; x += 24 * U) { const k = Math.round(x / (24 * U)); c.moveTo(x0 + x, cy - 30 * U); c.lineTo(x0 + x, cy - 30 * U - (k % 5 ? 6 : 14) * U); } c.stroke(); c.restore();
  const th = richText(c, sc.title || '', x0, cy + 70 * U, t, { size: (VERT ? 84 : 88) * U, maxW: W - 2 * x0, t0: .3, lh: 1.05 });
  if (sc.sub) richText(c, sc.sub, x0, cy + 70 * U + th + 20 * U, t, { size: 36 * U, weight: 400, color: P.sub, maxW: W * .7, t0: .75, step: .04 });
  c.restore(); techSheet(c, t, { sheet: 'SFESS · ' + String(sc.num ?? '').padStart(2, '0') });
}
function card(c, x, y, w, h, o = {}) { shadow(c, true, o.blur || 34, 12); rrect(c, x, y, w, h, o.r || 24 * U); c.fillStyle = o.bg || P.card; c.fill(); shadow(c, false); if (o.stroke) { c.strokeStyle = o.stroke; c.lineWidth = 2; c.stroke(); } }
function drawBullets(c, sc, t) {
  const cam = sceneCam(sc, t, { x: W / 2, y: H / 2, z: 1 }); background(c, { ...sc, bg: sc.bg || '2d' }, t, cam); c.save(); applyCam(c, cam, t, sc);
  const x0 = (VERT ? 90 : 150) * U, w = W - 2 * x0; let y = VERT ? H * .2 : H * .17;
  if (sc.kicker) y += pill(c, sc.kicker, x0, y, t, .05) + 24 * U;
  y += richText(c, sc.title || '', x0, y + 70 * U, t, { size: (VERT ? 72 : 72) * U, maxW: w, t0: .1, lh: 1.05 }) + 60 * U;
  (sc.items || []).forEach((it, i) => {
    const o = typeof it === 'string' ? { text: it } : it; const ta = o.t ?? (.8 + i * .9), ih = (VERT ? 150 : 112) * U;
    const p = eio(lin(t, ta - .15, .6)); c.save(); c.strokeStyle = alpha(DARKBG ? '#FFFFFF' : P.ink, .18); c.lineWidth = 1; c.beginPath(); c.moveTo(x0, y + .5); c.lineTo(x0 + w * p, y + .5); c.stroke(); c.restore();
    if (t >= ta) { const q = eo(lin(t, ta, .5)); c.save(); c.globalAlpha = q; type(c, 500, 26 * U, LABEL, .08); c.fillStyle = COL(o.color || 'azul'); c.fillText((o.icon || String(i + 1)).padStart(2, '0'), x0, y + ih / 2 + 22 * U - (1 - q) * 10 * U); c.restore(); c.letterSpacing = '0px'; }
    richText(c, o.text, x0 + 110 * U, y + ih / 2 + 16 * U, t, { size: (VERT ? 44 : 44) * U, weight: 400, maxW: w - 130 * U, t0: ta + .08, step: .035 });
    y += ih;
  });
  c.restore();
}
function drawStat(c, sc, t) {
  const cam = sceneCam(sc, t, { x: W / 2, y: H / 2, z: 1 }); background(c, sc, t, cam); c.save(); applyCam(c, cam, t, sc);
  const cx = W / 2, cy = H * (VERT ? .42 : .44), m = String(sc.value).match(/^([^\d-]*)(-?[\d.,]+)(.*)$/);
  let txt = String(sc.value);
  if (m) { const num = parseFloat(m[2].replace(/,/g, '')), dec = (m[2].split('.')[1] || '').length, p = eo(lin(t, sc.countAt ?? .3, sc.countDur || 1.4)); let v = (num * p).toFixed(dec); if (m[2].includes(',')) v = Number(v).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }); txt = m[1] + v + m[3]; }
  const p = eo(lin(t, (sc.countAt ?? .3) - .15, .5)); c.save(); c.globalAlpha = clamp(p); c.translate(cx, cy + (1 - p) * 30 * U);
  c.font = font(800, (sc.size || (VERT ? 200 : 240)) * U); c.textAlign = 'center'; c.fillStyle = COL(sc.color || 'azul'); c.fillText(txt, 0, 0);
  if (sc.unit) { c.font = font(800, 56 * U); c.fillStyle = P.sub; c.fillText(sc.unit, 0, 80 * U); } c.restore();
  if (sc.label) richText(c, sc.label, cx, cy + (sc.unit ? 210 : 140) * U, t, { size: (VERT ? 56 : 54) * U, align: 'center', maxW: W * .8, t0: sc.labelAt ?? .8 });
  if (sc.source) { c.font = font(600, 24 * U); c.fillStyle = alpha(P.sub, eo(lin(t, 1.2, .5))); c.textAlign = 'center'; c.fillText('Fuente: ' + sc.source, cx, H * (VERT ? .7 : .88)); }
  c.restore();
}
/* estado técnico (en lugar del sello rotado): marco rectangular fino + texto mono que se revela */
function stamp(c, text, x, y, t, t0, color, size = 30) {
  const p = lin(t, t0, .6); if (p <= 0) return; const col = COL(color); type(c, 700, size * U, LABEL, .16); const txt = text.toUpperCase(), tw = c.measureText(txt).width, w = tw + 44 * U, h = size * U * 2;
  c.save(); c.strokeStyle = col; c.lineWidth = 2 * U; const per = 2 * (w + h), e = eio(p); c.setLineDash([per * e, per]); c.strokeRect(x - w / 2, y - h / 2, w, h); c.setLineDash([]);
  c.fillStyle = alpha(col, .08 * e); c.fillRect(x - w / 2, y - h / 2, w, h);
  c.beginPath(); c.rect(x - w / 2, y - h / 2, w * eo((p - .3) / .7), h); c.clip(); c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, x + 4 * U, y + 1); c.restore(); c.letterSpacing = '0px';
}
function drawNews(c, sc, t) {
  const cam = sceneCam(sc, t, { x: W / 2, y: H / 2, z: 1 + .03 * clamp(t / sc._dur) }); background(c, sc, t, cam); c.save(); applyCam(c, cam, t, sc);
  const w = VERT ? W * .88 : W * .7, x = (W - w) / 2, h = VERT ? H * .42 : H * .56, y = VERT ? H * .22 : H * .2;
  const p = eo(lin(t, 0, .55)); c.save(); c.globalAlpha = p; c.translate(0, (1 - p) * 60); card(c, x, y, w, h, { blur: 50 });
  c.fillStyle = COL(sc.color || 'azul'); c.fillRect(x, y + 40 * U, 8 * U, 70 * U);
  c.font = font(800, 30 * U); c.fillStyle = COL(sc.color || 'azul'); c.fillText(sc.source || '', x + 50 * U, y + 86 * U);
  c.font = font(600, 26 * U); c.fillStyle = P.sub; c.textAlign = 'right'; c.fillText(sc.date || '', x + w - 50 * U, y + 86 * U); c.textAlign = 'left'; c.restore();
  richText(c, sc.headline || '', x + 50 * U, y + 200 * U, t, { size: (VERT ? 60 : 62) * U, maxW: w - 100 * U, t0: .4, step: .06 });
  if (sc.stamp) stamp(c, sc.stamp, x + w - (VERT ? 200 : 230) * U, y + h - 30 * U, t, sc.stampAt ?? 1.6, sc.stampColor || 'coral');
  (sc.facts || []).forEach((f, i) => { pill(c, f, x + 50 * U + 0, y + h + 40 * U + i * 70 * U, t, (f.t ?? 2) + i * .4, { color: 'ink', size: 26 * U }); });
  c.restore();
}
function drawRepo(c, sc, t) {
  const cam = sceneCam(sc, t, { x: W / 2, y: H / 2, z: 1 }); background(c, sc, t, cam); c.save(); applyCam(c, cam, t, sc);
  const w = VERT ? W * .9 : W * .62, x = (W - w) / 2, h = VERT ? H * .44 : H * .62, y = (H - h) / 2 - (VERT ? H * .06 : 0);
  const p = eback(lin(t, 0, .6)); c.save(); c.globalAlpha = clamp(p); c.translate(W / 2, y + h / 2); c.scale(.85 + .15 * p, .85 + .15 * p); c.translate(-W / 2, -(y + h / 2));
  card(c, x, y, w, h, { blur: 50, stroke: P.line });
  const [own, name] = String(sc.repo || 'owner/repo').split('/');
  if (sc.avatar && img(sc.avatar)) { c.save(); c.beginPath(); c.arc(x + 90 * U, y + 100 * U, 42 * U, 0, 7); c.clip(); c.drawImage(img(sc.avatar), x + 48 * U, y + 58 * U, 84 * U, 84 * U); c.restore(); }
  else { c.fillStyle = alpha(P.violeta, .15); c.beginPath(); c.arc(x + 90 * U, y + 100 * U, 42 * U, 0, 7); c.fill(); c.fillStyle = P.violeta; c.font = font(800, 40 * U); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(own[0].toUpperCase(), x + 90 * U, y + 102 * U); c.textAlign = 'left'; c.textBaseline = 'alphabetic'; }
  c.font = font(600, 34 * U); c.fillStyle = P.sub; c.fillText(own + ' /', x + 150 * U, y + 92 * U); const ow = c.measureText(own + ' / ').width;
  c.font = font(800, 46 * U); c.fillStyle = P.azul; c.fillText(name || '', x + 150 * U + ow, y + 94 * U);
  c.font = font(400, 32 * U); c.fillStyle = P.ink;
  const L = layoutRich(c, sc.desc || '', 32 * U, 400, w - 120 * U); L.lines.slice(0, 3).forEach((ln, i) => c.fillText(ln.map(o => o.w).join(' '), x + 60 * U, y + 190 * U + i * 46 * U));
  let ty = y + 190 * U + Math.min(3, L.lines.length) * 46 * U + 20 * U, tx = x + 60 * U;
  (sc.topics || []).forEach((tp, i) => { c.font = font(600, 24 * U); const tw = c.measureText(tp).width + 32 * U; if (tx + tw > x + w - 40 * U) { tx = x + 60 * U; ty += 52 * U; } const a = eo(lin(t, .6 + i * .08, .3)); c.globalAlpha = a; c.fillStyle = P.azul; c.textBaseline = 'middle'; c.fillText(tp, tx + 16 * U, ty + 21 * U); c.textBaseline = 'alphabetic'; c.globalAlpha = 1; tx += tw + 12 * U; });
  // fila de métricas
  const my = y + h - 70 * U; c.strokeStyle = P.line; c.lineWidth = 2; c.beginPath(); c.moveTo(x + 40 * U, my - 50 * U); c.lineTo(x + w - 40 * U, my - 50 * U); c.stroke();
  const cnt = (v, ta) => { const n = Number(v) || 0, q = eo(lin(t, ta, 1.4)), r = Math.round(n * q); return r >= 1000 ? (r / 1000).toFixed(r >= 10000 ? 0 : 1) + 'k' : String(r); };
  const items = [];
  if (sc.lang) items.push(['dot', sc.lang, sc.langColor || '#3178C6']);
  if (sc.stars != null) items.push(['★', cnt(sc.stars, .8), P.ambarT]);
  if (sc.forks != null) items.push(['⑂', cnt(sc.forks, 1), P.sub]);
  if (sc.license) items.push(['§', sc.license, P.sub]);
  let ix = x + 60 * U; items.forEach(([ic, v, col]) => { c.font = font(800, 32 * U); c.textBaseline = 'middle';
    if (ic === 'dot') { c.fillStyle = col; c.beginPath(); c.arc(ix + 12 * U, my, 12 * U, 0, 7); c.fill(); ix += 34 * U; c.fillStyle = P.ink; } else { c.fillStyle = col; c.fillText(ic, ix, my); ix += 40 * U; c.fillStyle = P.ink; }
    c.fillText(v, ix, my); ix += c.measureText(v).width + 56 * U; c.textBaseline = 'alphabetic'; });
  c.restore(); c.restore();
}
function drawCompare(c, sc, t) {
  const cam = sceneCam(sc, t, { x: W / 2, y: H / 2, z: 1 }); background(c, sc, t, cam); c.save(); applyCam(c, cam, t, sc);
  if (sc.title) richText(c, sc.title, W / 2, (VERT ? H * .14 : H * .15), t, { size: 64 * U, align: 'center', maxW: W * .85, t0: .05 });
  const cols = [sc.left || {}, sc.right || {}], gap = 40 * U;
  const cw = VERT ? W * .86 : (W * .8 - gap) / 2, chh = VERT ? H * .3 : H * .6;
  cols.forEach((col, k) => {
    const x = VERT ? (W - cw) / 2 : W * .1 + k * (cw + gap), y = VERT ? H * .22 + k * (chh + gap) : H * .24, ta = col.t ?? (.3 + k * .5);
    const p = eback(lin(t, ta, .5)); if (p <= 0) return; c.save(); c.globalAlpha = clamp(p * 1.4); c.translate(0, (1 - p) * 50);
    const acc = COL(col.color || (k ? 'verde' : 'coral')); card(c, x, y, cw, chh, { blur: 30 }); c.fillStyle = acc; rrect(c, x, y, cw, 12 * U, 6 * U); c.fill();
    c.font = font(800, 44 * U); c.fillStyle = acc; c.fillText(col.title || '', x + 40 * U, y + 84 * U); c.restore();
    (col.items || []).forEach((it, i) => { const o = typeof it === 'string' ? { text: it } : it; const ti = o.t ?? (ta + .5 + i * .45); const q = eback(lin(t, ti, .4)); if (q <= 0) return;
      const iy = y + 150 * U + i * (VERT ? 62 : 74) * U; c.save(); c.globalAlpha = clamp(q); c.font = font(800, 34 * U); c.fillStyle = acc; c.fillText(o.icon || (k ? '✓' : '✗'), x + 40 * U, iy + 12 * U); c.restore();
      richText(c, o.text, x + 90 * U, iy + 12 * U, t, { size: 34 * U, weight: 600, maxW: cw - 120 * U, t0: ti, step: .03 }); });
  });
  c.restore();
}
function drawFlow(c, sc, t) {
  const cam = sceneCam(sc, t, { x: W / 2, y: H / 2, z: 1 }); background(c, sc, t, cam); c.save(); applyCam(c, cam, t, sc);
  if (sc.title) richText(c, sc.title, W / 2, VERT ? H * .14 : H * .14, t, { size: 62 * U, align: 'center', maxW: W * .85, t0: .05 });
  const N = sc.nodes || [], pos = {}, nw = (sc.nodeW || (VERT ? 560 : 360)) * U, nh = (sc.nodeH || 120) * U;
  N.forEach((n, i) => { const x = (n.x ?? (VERT ? .5 : (i + .5) / N.length)) * W, y = (n.y ?? (VERT ? .25 + i * .6 / Math.max(1, N.length - 1) : .55)) * H; pos[n.id ?? i] = { x, y, ta: n.t ?? (.4 + i * .8), n }; });
  (sc.edges || N.slice(1).map((n, i) => [N[i].id ?? i, n.id ?? i + 1])).forEach(([a, b]) => {
    const A = pos[a], B = pos[b]; if (!A || !B) return; const p = eio(lin(t, Math.max(A.ta, B.ta) - .2, .6)); if (p <= 0) return;
    const dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, off = Math.abs(ux) > Math.abs(uy) ? nw / 2 + 14 * U : nh / 2 + 14 * U;
    const sx = A.x + ux * off, sy = A.y + uy * off, ex = B.x - ux * off, ey = B.y - uy * off, mx = lerp(sx, ex, p), my = lerp(sy, ey, p);
    c.strokeStyle = alpha(P.ink, .55); c.lineWidth = 4 * U; c.setLineDash([12 * U, 10 * U]); c.lineDashOffset = -t * 40; c.beginPath(); c.moveTo(sx, sy); c.lineTo(mx, my); c.stroke(); c.setLineDash([]);
    if (p > .95) { c.fillStyle = alpha(P.ink, .7); c.beginPath(); c.moveTo(ex, ey); c.lineTo(ex - ux * 22 * U - uy * 12 * U, ey - uy * 22 * U + ux * 12 * U); c.lineTo(ex - ux * 22 * U + uy * 12 * U, ey - uy * 22 * U - ux * 12 * U); c.fill(); }
  });
  Object.values(pos).forEach(({ x, y, ta, n }, i) => { const p = eback(lin(t, ta, .5)); if (p <= 0) return; c.save(); c.globalAlpha = clamp(p * 1.4); c.translate(x, y); c.scale(.6 + .4 * p, .6 + .4 * p);
    const col = COL(n.color || ['azul', 'violeta', 'ambar', 'verde'][i % 4]); card(c, -nw / 2, -nh / 2, nw, nh, { blur: 26 }); c.fillStyle = col; rrect(c, -nw / 2, -nh / 2, 10 * U, nh, 5 * U); c.fill();
    c.font = font(800, (n.size || 38) * U); c.fillStyle = P.ink; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n.label, 0, n.sub ? -14 * U : 2); if (n.sub) { c.font = font(600, 24 * U); c.fillStyle = P.sub; c.fillText(n.sub, 0, 26 * U); } c.restore(); });
  c.restore();
}
function drawImage(c, sc, t) {
  const kb = sc.kb || [1, 1.12], cam = { x: W / 2 + (sc.panX || 0) * W * clamp(t / sc._dur), y: H / 2, z: lerp(kb[0], kb[1], eio(clamp(t / sc._dur))) };
  background(c, sc, t, cam); c.save(); applyCam(c, cam, t, sc); const im = img(sc.img);
  if (im) { const fw = VERT ? W * .9 : W * .8, fh = Math.min(H * .78, fw * im.height / im.width), fx = (W - fw) / 2, fy = (H - fh) / 2 - (sc.caption ? 30 * U : 0); const p = eo(lin(t, 0, .6));
    c.save(); c.globalAlpha = p; card(c, fx, fy, fw, fh, { blur: 50 }); rrect(c, fx, fy, fw, fh, 24 * U); c.clip(); const s = Math.max(fw / im.width, fh / im.height); c.drawImage(im, fx + (fw - im.width * s) / 2, fy + (fh - im.height * s) / 2, im.width * s, im.height * s); c.restore();
    if (sc.caption) { c.font = font(600, 28 * U); c.fillStyle = P.sub; c.textAlign = 'center'; c.fillText(sc.caption, W / 2, fy + fh + 50 * U); } }
  c.restore();
}
Object.assign(DRAW, { hook: drawHook, section: drawSection, bullets: drawBullets, stat: drawStat, news: drawNews, repo: drawRepo, compare: drawCompare, flow: drawFlow, image: drawImage });
