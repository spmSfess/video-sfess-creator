/* ---------- piezas del video de Faro ---------- */
const FULL = { x: 0, y: 0, w: W, h: H };
let SC = [];
function scene(i, o) { SC[i] = { i, ...o }; }
// tomas del juego: [toma, cuadro inicial]; se ajustan con eventos.json de cada toma
const SEG = window.SEG || {};
const seg = (k, d) => SEG[k] || d;
function foot(k, d, lt, x, y, w, h, o) { const [n, f0] = seg(k, d); clip(n, f0 + lt * 30, x, y, w, h, o); }

function wrapLines(s, maxW, f) { c.font = f; const out = []; let line = ''; for (const w of s.split(' ')) { const tryL = line ? line + ' ' + w : w; if (c.measureText(tryL).width > maxW && line) { out.push(line); line = w; } else line = tryL; } if (line) out.push(line); return out; }
// burbuja de chat: who 'yo' (derecha, clara) o 'claude' (izquierda, oscura)
function bubble(x, y, w, s, who, k, o = {}) {
  if (k <= 0) return 0; const f = F(o.size || 30, 500), lh = (o.size || 30) * 1.32, pad = 26;
  const lines = wrapLines(s, w - pad * 2, f); const bw = Math.min(w, Math.max(...lines.map(l => (c.font = f, c.measureText(l).width))) + pad * 2), bh = lines.length * lh + pad * 1.4 + (who === 'claude' ? 34 : 0);
  const bx = who === 'yo' ? x + w - bw : x; const kk = eback(clamp(k));
  c.save(); c.globalAlpha *= clamp(k * 2); c.translate(bx + (who === 'yo' ? bw : 0), y); c.scale(.9 + .1 * kk, .9 + .1 * kk); c.translate(-(bx + (who === 'yo' ? bw : 0)), -y + (1 - kk) * 20);
  c.save(); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 30; c.shadowOffsetY = 10; rr(bx, y, bw, bh, 26); c.fillStyle = who === 'yo' ? '#f4efe6' : '#1d2230'; c.fill(); c.restore();
  let ty = y + pad + lh * .72;
  if (who === 'claude') { c.beginPath(); c.arc(bx + pad + 9, y + pad + 6, 9, 0, 6.283); c.fillStyle = '#d97757'; c.fill(); txt('Claude', bx + pad + 26, y + pad + 13, { f: F(20, 700), col: '#d7dbe5' }); ty += 34; }
  lines.forEach((l, j) => txt(l, bx + pad, ty + j * lh, { f, col: who === 'yo' ? '#15171c' : '#eef1f6' }));
  c.restore(); return bh;
}
function capRect(x, y, w, h, src, o = {}) { // captura real con marco redondeado
  c.save(); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 50; c.shadowOffsetY = 18; rr(x, y, w, h, o.r ?? 18); c.fillStyle = '#0b0e14'; c.fill(); c.restore();
  c.save(); rr(x, y, w, h, o.r ?? 18); c.clip(); cover(img(src), x, y, w, h, o); c.restore();
}
function strikeX(x, y, s, k) { if (k <= 0) return; c.save(); c.strokeStyle = '#ff5370'; c.lineWidth = 9; c.lineCap = 'round'; const p = eo(k); c.beginPath(); c.moveTo(x - s, y - s); c.lineTo(x - s + 2 * s * clamp(p * 2), y - s + 2 * s * clamp(p * 2)); if (p > .5) { const q = (p - .5) * 2; c.moveTo(x + s, y - s); c.lineTo(x + s - 2 * s * q, y - s + 2 * s * q); } c.stroke(); c.restore(); }
function bigLine(s, y, k, o = {}) { if (k <= 0) return; c.save(); c.globalAlpha = clamp(k); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 30; txt(s, o.x ?? W / 2, y + (1 - eo(k)) * 26, { f: F(o.size || 86, 800), al: o.al || 'center', col: o.col || '#fff', ls: -2 }); c.restore(); }
function gameIcon(kind, x, y, s, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  if (kind === 'faro') { const g = c.createLinearGradient(0, 0, 0, -120); g.addColorStop(0, 'rgba(255,233,176,.9)'); g.addColorStop(1, 'rgba(255,233,176,0)'); c.fillStyle = g; c.beginPath(); const a = -1.9 + Math.sin(t * 1.3) * .5; c.moveTo(0, 0); c.arc(0, 0, 150, a - .22, a + .22); c.fill(); c.beginPath(); c.arc(0, 0, 22, 0, 6.283); c.fillStyle = '#f5f1e6'; c.fill(); c.strokeStyle = '#c8432b'; c.lineWidth = 8; c.beginPath(); c.arc(0, 0, 15, 0, 6.283); c.stroke(); c.beginPath(); c.arc(0, 0, 7, 0, 6.283); c.fillStyle = '#ffe9b0'; c.fill(); }
  else if (kind === 'honda') { c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 3; c.setLineDash([8, 8]); c.beginPath(); c.ellipse(0, -40, 110, 50, -.3, 0, 6.283); c.stroke(); c.setLineDash([]); c.beginPath(); c.arc(0, -40, 34, 0, 6.283); c.fillStyle = '#5b8def'; c.fill(); const a = t * 1.4; c.beginPath(); c.arc(Math.cos(a) * 110 * Math.cos(-.3) - Math.sin(a) * 50 * Math.sin(-.3), -40 + Math.cos(a) * 110 * Math.sin(-.3) + Math.sin(a) * 50 * Math.cos(-.3), 9, 0, 6.283); c.fillStyle = '#fff'; c.fill(); }
  else { const cols = ['#c8432b', '#f5f1e6']; for (let i = 0; i < 6; i++) { c.fillStyle = cols[i % 2]; c.beginPath(); c.moveTo(-90 + i * 30, -90); c.lineTo(-60 + i * 30, -90); c.lineTo(-60 + i * 30, -50); c.quadraticCurveTo(-75 + i * 30, -38, -90 + i * 30, -50); c.fill(); } c.fillStyle = '#8a5a2b'; c.fillRect(-90, -50, 6, 70); c.fillRect(84, -50, 6, 70); c.fillStyle = '#3a2c20'; c.fillRect(-80, -10, 160, 24); ['#e9b949', '#3ddc97', '#ff6a3d'].forEach((col, j) => { c.beginPath(); c.arc(-45 + j * 45, -18, 12, 0, 6.283); c.fillStyle = col; c.fill(); }); }
  c.restore();
}
function sizeBar(x, y, w, kb, max, col, label) { rr(x, y, w, 30, 15); c.fillStyle = 'rgba(255,255,255,.1)'; c.fill(); rr(x, y, w * kb / max, 30, 15); c.fillStyle = col; c.fill(); txt(label, x + w * kb / max + 18, y + 24, { f: F(28, 700, 'JB'), col }); }

const CHAP = [['La idea', 2, 3], ['Mecánicas', 4, 7], ['Cómo se ve', 8, 9], ['Construcción', 10, 12], ['En SFESS', 13, 13], ['A jugar', 14, 15]];
// hora real (México) de cada parte del proceso, del registro de ideas
const CLOCK = { 0: '10:57 a. m.', 1: '10:57 a. m.', 2: '2:40 a. m.', 3: '2:43 a. m.', 4: '2:50 a. m.', 5: '2:50 a. m.', 6: '2:52 a. m.', 7: '3:58 a. m.', 8: '3:00 a. m.', 9: '3:12 a. m.', 10: '4:15 a. m.', 11: '3:20 a. m.', 12: '4:25 a. m.', 13: '4:30 a. m.', 14: '10:57 a. m.', 15: '10:57 a. m.' };

function setup() {
  P = TL.paras; DUR = TL.dur; buildGroups();
  const S = i => P[i].s, E = i => P[i].e;

  // 0 · gancho: el juego a pantalla completa, a oscuras; un rayo lo muestra todo
  scene(0, { full: true, rect: () => FULL, chrome: null,
    content(x, y, w, h, lt, t) {
      const [n, f0] = seg('hook', ['n5', 300]); clip(n, f0 + lt * 30, x, y, w, h, { zoom: 1.08 + lt * .02, filter: 'brightness(.85)' });
      const g = c.createRadialGradient(W / 2, H / 2, 260, W / 2, H / 2, 1150); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.8)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    },
    over(t, lt) {
      const t2 = at('Solo', 0), out = 1 - lin(t, E(0) + .1, .3);
      bigLine('Los barcos de este juego', 470, eo(lin(t, S(0), .45)) * out * (t < t2 ? 1 : .35), { size: 84 });
      bigLine('están ciegos.', 568, eo(lin(t, at('ciegos', 0) - .2, .4)) * out * (t < t2 ? 1 : .35), { size: 84 });
      bigLine('Solo ven lo que toca tu luz.', 700, eo(lin(t, t2, .45)) * out, { size: 64, col: '#ffe9b0' });
    } });
  sfx(0, 'riser', 1); sfx(S(0) + .2, 'drone', 1);

  // 1 · corte con título FARO, la toma se encoge a una ventana de SFESS y entra el llamado a comentar
  const WIN1 = { x: 260, y: 120, w: 1400, h: 790 };
  scene(1, { rect: lt => lerpR(FULL, WIN1, eio(lin(lt, 1.9, .9))), chrome: lt => ({ title: 'SFESS · Faro · juego de luz en la tormenta', a: lin(lt, 2, .6), r: lerp(0, 22, lin(lt, 1.9, .9)) }),
    content(x, y, w, h, lt, t) { foot('title', ['n5', 420], lt, x, y, w, h); if (lt < 2.6) { c.fillStyle = `rgba(0,0,0,${.35 * (1 - lin(lt, 1.6, .8))})`; c.fillRect(x, y, w, h); } },
    over(t, lt) {
      if (lt < .25) { c.fillStyle = `rgba(255,240,200,${1 - lt / .25})`; c.fillRect(0, 0, W, H); }
      if (lt < 2.2) { const s = 'FARO', fade = 1 - lin(lt, 1.6, .45); c.save(); c.globalAlpha = fade; c.font = F(250, 800); const tw = c.measureText(s).width; let x = W / 2 - tw / 2 - 6;
        [...s].forEach((ch, j) => { const k = spring(lin(lt, .1 + j * .07, 1.2) * 1.8); const cw = c.measureText(ch).width; c.save(); c.translate(x + cw / 2, 570); c.scale(k, k); c.shadowColor = 'rgba(255,200,120,.45)'; c.shadowBlur = 60; txt(ch, 0, 0, { f: F(250, 800), al: 'center', col: '#fff4dc' }); c.restore(); x += cw; });
        const k2 = eo(lin(lt, .7, .5)); c.globalAlpha = fade * k2; txt('un juego de luz en la tormenta, hecho en la nube', W / 2, 670 + (1 - k2) * 14, { f: F(42, 600), al: 'center' }); c.restore(); }
      ctaCard(t, at('Comenta', 1), E(1) + .4, { x: 1290, y: 780, w: 560, s: 1 });
    } });
  sfx(S(1), 'impact', 1); sfx(S(1) + .02, 'burst', .8); sfx(S(1) + 1.9, 'swipe', .8); sfx(at('Comenta', 1), 'notify', .9);

  // 2 · la plática: pedí otro juego y Claude revisó el video de Terrón
  const R2 = { x: 120, y: 110, w: 900, h: 830 };
  const tDib = at('dibujadas', 2), tPoco = at('poco', 2), tCorria = at('corría', 2), tRazon = at('razón', 2), tRev = at('revisó', 2);
  scene(2, { rect: () => R2, chrome: () => ({ title: 'Claude Duet · videos' }),
    content(x, y, w, h, lt, t) {
      c.fillStyle = '#121620'; c.fillRect(x, y, w, h);
      let yy = y + 40;
      yy += bubble(x + 40, yy, w - 80, 'Otro video de hacer un juego, como el de Terrón pero mejor y más largo. ¿Qué le mejorarías?', 'yo', lin(t, S(2) + .2, .5)) + 26;
      const items = [['Nada recreado', tDib], ['Más juego en pantalla', tPoco], ['El juego corriendo dentro de SFESS', tCorria], ['Una sola nota', tRazon - .2], ['Más largo y con capítulos', tRazon + .2]];
      const kc = lin(t, tRev - .1, .5); if (kc > 0) { const bh = bubble(x + 40, yy, w - 120, 'Te propongo 5 mejoras al video:', 'claude', kc);
        items.forEach(([s, t0], j) => { const k = eo(lin(t, t0, .35)); if (k <= 0) return; c.save(); c.globalAlpha = k; check(x + 92, yy + bh + 40 + j * 62, 17, lin(t, t0 + .2, .3)); txt(s, x + 126, yy + bh + 51 + j * 62, { f: F(32, 600), col: '#eef1f6' }); c.restore(); }); }
    },
    over(t, lt) {
      const k = spring(lin(t, tRev - .3, 1) * 1.8); if (k <= 0) return;
      const fr = t < tPoco - .1 ? 'terron-25' : t < tCorria - .1 ? 'terron-60' : 'terron-124';
      const R = { x: 1080, y: 230, w: 740 * k, h: 470 * k }; R.x += 740 * (1 - k) / 2;
      win(R, { title: 'Video anterior · Terrón' }, (x, y, w, h) => cover(img(`/assets/${fr}.jpg`), x, y, w, h));
      [[tDib, 'Versiones dibujadas'], [tPoco, 'Poco juego en pantalla'], [tCorria, 'El final no corría de verdad']].forEach(([t0, s], j) => { const kk = eo(lin(t, t0, .4)); if (kk <= 0) return; c.save(); c.globalAlpha = kk; strikeX(1100, 770 + j * 64, 14, lin(t, t0, .4)); txt(s, 1136, 782 + j * 64, { f: F(34, 700), col: '#ffd6dc' }); c.restore(); });
    } });
  sfx(S(2) + .2, 'send', .7); sfx(tRev - .1, 'receive', .7); sfx(tRev - .3, 'open', .6); [tDib, tPoco, tCorria].forEach(x => sfx(x, 'error', .5));

  // 3 · tres ideas; elegí Faro y puse una condición
  const R3 = { x: 120, y: 110, w: 1680, h: 830 };
  const G3 = [['honda', 'Honda', 'Gravedad entre planetas', at('Honda', 3)], ['tianguis', 'Tianguis', 'Un puesto en un mercado', at('Tianguis', 3)], ['faro', 'Faro', 'Guías barcos con la luz', at('Faro', 3)]];
  const tElegi = at('Elegí', 3), tAdic = at('adictivo', 3), tApr = at('apruebo', 3);
  scene(3, { rect: () => R3, chrome: () => ({ title: 'Claude Duet · videos' }),
    content(x, y, w, h, lt, t) {
      c.fillStyle = '#121620'; c.fillRect(x, y, w, h);
      G3.forEach(([kind, name, desc, t0], j) => {
        const k = eback(lin(t, t0 - .15, .5)); if (k <= 0) return; const sel = kind === 'faro' && t > tElegi; const dim = t > tElegi && !sel ? .35 : 1;
        const cw = 440, ch = 400, cx = x + 90 + j * 500, cy = y + 70 + (sel ? -10 * eo(lin(t, tElegi, .4)) : 0);
        c.save(); c.globalAlpha = clamp(k) * dim; c.translate(cx + cw / 2, cy + ch / 2); c.scale(.85 + .15 * k, .85 + .15 * k); c.translate(-cw / 2, -ch / 2);
        rr(0, 0, cw, ch, 30); c.fillStyle = sel ? '#1f2a3d' : '#1a1f2c'; c.fill(); if (sel) { c.strokeStyle = '#ffe9b0'; c.lineWidth = 4; c.stroke(); }
        gameIcon(kind, cw / 2, 220, 1, t); txt(name, 40, 300, { f: F(54, 800), col: '#fff' }); txt(desc, 40, 348, { f: F(28, 500), col: '#a9b0c0' });
        c.restore();
      });
      bubble(x + w - 640, y + 520, 560, 'Faro', 'yo', lin(t, tElegi - .1, .4), { size: 34 });
      bubble(x + w - 1040, y + 620, 960, 'Que sea adictivo: muchas mecánicas, detalles y shaders. Primero definimos las mecánicas y yo las apruebo.', 'yo', lin(t, tAdic - .3, .5), { size: 30 });
      const kp = eback(lin(t, tApr - .1, .4)); if (kp > 0) { c.save(); c.globalAlpha = clamp(kp); pill('Tú apruebas antes de programar', x + 90, y + 720, { bg: '#34D399', col: '#06261b', f: F(30, 700) }); c.restore(); }
    } });
  G3.forEach(g => sfx(g[3] - .15, 'pop', .7)); sfx(tElegi - .1, 'select', .8); sfx(tAdic - .3, 'send', .6); sfx(tApr - .1, 'success', .6);

  // 4 · la regla de oro y el ciclo corto
  const R4 = { x: 610, y: 300, w: 700, h: 430 };
  const tRegla = at('regla', 4), tNoche = at('noche', 4), tAman = at('amanecer', 4), tNueva = at('nuevo', 4), tMas = at('más', 4);
  scene(4, { rect: () => R4, chrome: () => ({ title: 'Faro · amanecer' }),
    content(x, y, w, h, lt, t) { if (t < tAman - .2) foot('noche', ['n1', 60], t - S(4), x, y, w, h); else clip('dawn', 40 + (t - tAman) * 12, x, y, w, h); },
    over(t, lt) {
      bigLine('Lo que no iluminas, se lo lleva el mar.', 200, eo(lin(t, tRegla - .1, .5)) * (1 - lin(t, tNoche - .5, .4) * .5), { size: 62, col: '#ffe9b0' });
      const nodes = [[tNoche, 'Noche · 90 s', 360, 860], [tAman, 'Amanecer: 1 de 3 mejoras', 960, 900], [tNueva, 'La noche trae algo nuevo', 1560, 860]];
      nodes.forEach(([t0, s, cx, cy], j) => { const k = eback(lin(t, t0 - .1, .45)); if (k <= 0) return; c.save(); c.globalAlpha = clamp(k); pill(s, cx, cy, { al: 'center', bg: j === 1 ? '#ffe9b0' : 'rgba(255,255,255,.14)', col: j === 1 ? '#111' : '#fff', f: F(34, 700), h: 64 }); c.restore();
        if (j > 0) { const kk = lin(t, t0 - .3, .4); c.save(); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 4; c.setLineDash([12, 10]); c.lineDashOffset = -t * 40; c.beginPath(); const px = nodes[j - 1][2], py = nodes[j - 1][3]; c.moveTo(px + 160, py + 32); c.lineTo(lerp(px + 160, cx - 170, kk), lerp(py + 32, cy + 32, kk)); c.stroke(); c.restore(); } });
      const km = eback(lin(t, tMas - .6, .5)); if (km > 0) { c.save(); c.globalAlpha = clamp(km) * (1 - lin(t, E(4) + .1, .3)); c.translate(1560, 420); c.rotate(-.08); c.scale(km, km); pill('una más', 0, -40, { al: 'center', bg: '#ff6a3d', f: F(52, 800), h: 92, px: 40 }); c.restore(); }
    } });
  sfx(tRegla - .1, 'reveal', .7); [tNoche, tAman, tNueva].forEach(x => sfx(x - .1, 'pop', .6)); sfx(tAman, 'chime', .5); sfx(tMas - .6, 'star', .8);

  // 5 · cada mecánica obliga a decidir
  const R5 = { x: 110, y: 110, w: 820, h: 820 }, SIDE5 = { x: 990, y: 210, w: 820, h: 500 };
  const IT5 = [['enfoca', 'El haz se enfoca', '¿Precisión o alcance?', 'focus'], ['aceite', 'La lámpara gasta aceite', 'Lo recuperas iluminando barriles', 'aceite'], ['racha', 'Racha', 'Barcos seguidos multiplican puntos', 'racha'], ['bocina', 'Bocina', 'El barco perdido pide ayuda', 'bocina']];
  IT5.forEach(it => { it.t = at(it[0], 5); sfx(it.t, 'pop', .7); sfx(it.t + .4, 'check', .5); });
  scene(5, { rect: () => R5, chrome: () => ({ title: 'Faro · diseño.md' }),
    content(x, y, w, h, lt, t) {
      c.fillStyle = '#fbfaf7'; c.fillRect(x, y, w, h);
      const kq = eo(lin(t, S(5), .5)); c.save(); c.globalAlpha = kq; txt('Cada mecánica', x + 60, y + 100, { f: F(56, 800), col: '#121418', ls: -1.5 }); txt('te obliga a decidir', x + 60, y + 164, { f: F(56, 800), col: '#9aa0aa', ls: -1.5 }); c.restore();
      IT5.forEach((it, j) => { const k = eo(lin(t, it.t, .4)); if (k <= 0) return; const iy = y + 270 + j * 120; c.save(); c.globalAlpha = k; c.translate((1 - k) * 30, 0); check(x + 82, iy - 12, 19, lin(t, it.t + .4, .35)); txt(it[1], x + 124, iy, { f: F(38, 700), col: '#121418' }); txt(it[2], x + 124, iy + 42, { f: F(27, 500), col: '#6b717c' }); c.restore(); });
    },
    over(t, lt) {
      const k = spring(lin(t, IT5[0].t - .2, 1) * 1.8); if (k <= 0) return; let cur = IT5[0]; for (const it of IT5) if (t >= it.t) cur = it;
      const R = { x: SIDE5.x + SIDE5.w * (1 - k) / 2, y: SIDE5.y + SIDE5.h * (1 - k) / 2, w: SIDE5.w * k, h: SIDE5.h * k };
      win(R, { title: 'Faro · ' + cur[1] }, (x, y, w, h) => { foot(cur[3], ['n1', 0], t - cur.t, x, y, w, h); const kk = lin(t - cur.t, 0, .25); if (kk < 1) { c.fillStyle = `rgba(255,255,255,${(1 - kk) * .5})`; c.fillRect(x, y, w, h); } });
    } });
  sfx(IT5[0].t - .2, 'open', .6);

  // 6 · pedí munición: Claude la volvió bengalas con dos trampas
  const R6 = { x: 110, y: 110, w: 820, h: 820 }, SIDE6 = { x: 990, y: 180, w: 820, h: 560 };
  const tMun = at('munición', 6), tBeng = at('bengalas', 6), tSuelta = at('suelta', 6), tConf = at('confunden', 6), tChocar = at('chocar', 6);
  scene(6, { rect: () => R6, chrome: () => ({ title: 'Claude Duet · videos' }),
    content(x, y, w, h, lt, t) {
      c.fillStyle = '#121620'; c.fillRect(x, y, w, h); let yy = y + 40;
      yy += bubble(x + 40, yy, w - 80, 'Agrega una mecánica de compra, como munición: escasa y medio cara, para matar o ahuyentar un monstruo. Pero que al usarla no puedas alumbrar.', 'yo', lin(t, S(6), .5), { size: 28 }) + 26;
      const kc = lin(t, tBeng - .2, .5); if (kc > 0) { const bh = bubble(x + 40, yy, w - 120, 'Bengalas, con dos trampas:', 'claude', kc, { size: 30 });
        [['Al disparar sueltas la lámpara 2 s', tSuelta], ['Los barcos confunden la luz roja con el puerto', tConf]].forEach(([s, t0], j) => { const k = eo(lin(t, t0 - .1, .35)); if (k <= 0) return; c.save(); c.globalAlpha = k; const ls = wrapLines(s, w - 200, F(30, 600)); rr(x + 70, yy + bh + 24 + j * 130, w - 150, 110, 20); c.fillStyle = 'rgba(255,106,61,.16)'; c.fill(); ls.forEach((l, q) => txt(l, x + 100, yy + bh + 72 + j * 130 + q * 38, { f: F(30, 600), col: '#ffd2c2' })); c.restore(); }); }
    },
    over(t, lt) {
      const k = spring(lin(t, tBeng - .4, 1) * 1.8); if (k <= 0) return;
      const R = { x: SIDE6.x + SIDE6.w * (1 - k) / 2, y: SIDE6.y + SIDE6.h * (1 - k) / 2, w: SIDE6.w * k, h: SIDE6.h * k };
      const key = t < tConf - .2 ? 'soltar' : 'roja';
      win(R, { title: 'Faro · noche 4' }, (x, y, w, h) => foot(key, ['n4', 0], t - (key === 'soltar' ? tSuelta - .6 : tConf - .4), x, y, w, h, { zoom: 1.15 }));
      const kx = eo(lin(t, tChocar - .2, .4)); if (kx > 0) { c.save(); c.globalAlpha = kx; pill('Si disparas cerca de una roca, chocan', 1400, 800, { al: 'center', bg: '#ff6a3d', f: F(32, 700), h: 66 }); c.restore(); }
    } });
  sfx(S(6), 'send', .6); sfx(tBeng - .2, 'receive', .7); sfx(tSuelta - .1, 'whisper', .6); sfx(tConf - .1, 'warning', .5); sfx(tChocar - .2, 'error', .6);

  // 7 · La Sombra
  const R7 = { x: 260, y: 110, w: 1400, h: 790 };
  const tAturde = at('aturde', 7), tCae = at('cae', 7), tEnoj = at('enojada', 7);
  scene(7, { rect: () => R7, chrome: () => ({ title: 'Faro · La Sombra' }),
    content(x, y, w, h, lt, t) { foot('sombra', ['n5', 200], t - S(7), x, y, w, h, { zoom: 1.05 }); },
    over(t, lt) {
      bigLine('La Sombra odia la luz', 220, eo(lin(t, S(7), .5)) * (1 - lin(t, tAturde - .3, .3)), { size: 74 });
      [['1 bengala: la aturde', tAturde], ['2 en menos de 3 s: cae', tCae], ['Si no: vuelve más enojada', tEnoj]].forEach(([s, t0], j) => { const k = eback(lin(t, t0 - .2, .45)); if (k <= 0) return; c.save(); c.globalAlpha = clamp(k); pill(s, 330, 760 + j * 0, { bg: ['#d7b6ff', '#34D399', '#ff6a3d'][j], col: '#111', f: F(36, 800), h: 70 }); c.restore(); });
    } });
  sfx(S(7), 'collapse', .6); sfx(tAturde - .2, 'pop', .7); sfx(tCae - .2, 'success', .7); sfx(tEnoj - .2, 'warning', .6);

  // 8 · cómo se ve: el mar es un shader
  const R8 = { x: 90, y: 100, w: 1000, h: 860 }, SIDE8 = { x: 1130, y: 200, w: 700, h: 470 };
  const SH = ['// el mar: ruido fractal que se mueve con el viento', 'float N = fbm(p * 4. + WIND * T * .05);', 'float wave = sin((p.x*.55 + p.y)*36. + T*1.7 + N*7.);', 'float crest = pow(wave*.5+.5, 5.) * N2;', '', '// la luz, pixel por pixel', 'float cone(vec2 q, float a, float hf, float rc) {', '  float da = abs(angulo(q - L) - a);  // lejos del centro', '  float dl = length(q - L);           // lejos del faro', '  return smoothstep(hf, hf*.5, da) * exp(-dl / (rc*.5));', '}', '', '// la lluvia solo se ve dentro del haz', 'alpha = .04 + min(1., beamAt(gota)) * .75;'];
  const tShader = at('shader', 8), tRuido = at('ruido', 8), tLuz = at('luz', 8), tLluvia = at('lluvia', 8);
  scene(8, { rect: () => R8, chrome: () => ({ title: 'Faro.jsx — shader del mar' }),
    content(x, y, w, h, lt, t) {
      const show = t < tRuido ? 0 : t < tLuz - .2 ? 4 : t < tLluvia - .2 ? 11 : 14;
      editor(x, y, w, h, { side: 0, active: 'Faro.jsx', size: 24, lh: 42, lines: SH.map((s, i) => ({ s, a: i < show ? eo(lin(t, (i < 4 ? tRuido : i < 11 ? tLuz - .2 : tLluvia - .2) + (i % 7) * .08, .3)) : 0, hl: (i >= 6 && i <= 10 && t > tLuz && t < tLluvia) ? 1 : (i >= 12 && t > tLluvia) ? 1 : 0, hlc: 'rgba(255,233,176,.1)' })) });
    },
    over(t, lt) {
      const k = spring(lin(t, tShader - .3, 1) * 1.8); if (k <= 0) return;
      const R = { x: SIDE8.x + SIDE8.w * (1 - k) / 2, y: SIDE8.y + SIDE8.h * (1 - k) / 2, w: SIDE8.w * k, h: SIDE8.h * k };
      const st = t < tRuido - .1 ? ['v1', 'v1 · color plano'] : t < tLluvia - .3 ? ['v2', 'v2 · shader'] : ['rain', 'Noche 2 · lluvia en la luz'];
      win(R, { title: st[1] }, (x, y, w, h) => { if (st[0] === 'rain') foot('lluvia', ['n2', 30], t - tLluvia, x, y, w, h, { zoom: 1.25, fx: .45, fy: .4 }); else cover(img(`/assets/${st[0]}.png`), x, y, w, h); });
    } });
  sfx(tShader - .3, 'open', .6); typeSfx(tRuido, 120, 70); typeSfx(tLuz - .2, 200, 70); typeSfx(tLluvia - .2, 80, 70); sfx(tLluvia - .3, 'swipe', .6);

  // 9 · los barcos, modelados paso a paso (capturas reales de cada versión)
  const R9 = { x: 360, y: 110, w: 1200, h: 800 };
  const ST9 = [['triángulo', '1-triangulo-v1', 'v1 · un triángulo'], ['gota', '2-casco-v2', 'v2 · gota con cabina y farol'], ['borde', '3-pesquero-v3', 'v3 · borda clara: volumen'], ['flota', '4-flota-final', 'v6 · la flota']];
  ST9.forEach(s => { s.t = at(s[0], 9) - .2; sfx(s.t, 'swipe', .6); });
  scene(9, { rect: () => R9, chrome: () => ({ title: 'Taller · el barco' }),
    content(x, y, w, h, lt, t) {
      c.fillStyle = '#0b111c'; c.fillRect(x, y, w, h);
      let j = 0; for (let q = 0; q < ST9.length; q++) if (t >= ST9[q].t) j = q;
      const k = eo(lin(t, ST9[j].t, .5)), prev = ST9[Math.max(0, j - 1)];
      if (j > 0 && k < 1) { c.save(); c.globalAlpha = 1 - k; cover(img(`/assets/${prev[1]}.png`), x, y, w, h, { zoom: 1 + k * .2 }); c.restore(); }
      c.save(); c.globalAlpha = j === 0 ? eo(lin(t, S(9), .5)) : k; cover(img(`/assets/${ST9[j][1]}.png`), x, y, w, h, { zoom: 1.2 - .2 * k, fy: j === 3 ? .45 : .5 }); c.restore();
      c.save(); c.globalAlpha = j === 0 ? eo(lin(t, S(9), .5)) : k; pill(ST9[j][2], x + 40, y + h - 100, { bg: 'rgba(10,14,22,.85)', f: F(32, 700), h: 62 }); c.restore();
    } });

  // 10 · cómo se construyó: seis versiones reales
  const R10 = { x: 90, y: 100, w: 1740, h: 860 };
  const V10 = [['mecánica', 'v1', 'Mecánica, figuras planas', '6.5 KB', '2:55'], ['shader', 'v2', 'El mar en shader', '12.6 KB', '3:00'], ['completo', 'v3', 'Juego completo', '26.5 KB', '3:12'], ['tormenta', 'v4', 'La tormenta', '33.6 KB', '3:45'], ['bengalas', 'v5', 'Bengalas y monstruos', '42.3 KB', '3:58'], ['sonido', 'v6', 'Sonido sintetizado', '49.9 KB', '4:15']];
  V10.forEach(v => { v.t = at(v[0], 10) - .25; sfx(v.t, 'pop', .6); });
  scene(10, { rect: () => R10, chrome: () => ({ title: 'Faro · versiones' }),
    content(x, y, w, h, lt, t) {
      c.fillStyle = '#0d1117'; c.fillRect(x, y, w, h);
      V10.forEach((v, j) => { const k = eback(lin(t, v.t, .5)); if (k <= 0) return; const cw = 520, ch = 330, cx = x + 50 + (j % 3) * 560, cy = y + 40 + Math.floor(j / 3) * 400;
        c.save(); c.globalAlpha = clamp(k); c.translate(cx + cw / 2, cy + ch / 2); c.scale(.8 + .2 * k, .8 + .2 * k); c.translate(-cw / 2, -ch / 2);
        capRect(0, 0, cw, ch * .88, `/assets/${v[1]}.png`, { zoom: 1 + (t - v.t) * .01 });
        txt(`${v[1]} · ${v[2]}`, 0, ch * .88 + 40, { f: F(30, 700) }); txt(`${v[3]} · ${v[4]} a. m.`, 0, ch * .88 + 76, { f: F(22, 500, 'JB'), col: '#8b93a7' });
        c.restore(); });
    } });

  // 11 · fallas reales: terminal con los números que salieron
  const R11 = { x: 110, y: 110, w: 1000, h: 820 }, SIDE11 = { x: 1160, y: 220, w: 660, h: 440 };
  const LOG = [
    ['$ node cap.mjs faro.html (3 minutos de piloto automático)', 'cmd', at('fallas', 11)],
    ['stats {"night":5,"saved":41,"lost":0}', 'ok', at('cuarenta', 11)],
    ['# a oscuras siguen encontrando el puerto solos', 'com', at('solos', 11)],
    ['$ node bal.mjs faro.html 600 1,2,3', 'cmd', at('ciegos', 11)],
    ['semilla 1 {"night":2,"saved":7,"lost":3,"state":"over"}', 'err', at('difícil', 11) - .4],
    ['semilla 2 {"night":3,"saved":19,"lost":3,"state":"over"}', 'err', at('difícil', 11) - .2],
    ['# piloto: proyecta 4 s de rumbo y viento', 'com', at('predecir', 11)],
    ['$ node bal.mjs faro.html 1200 1,2,3,4,5', 'cmd', at('balanceamos', 11) - .3],
    ['noches alcanzadas: 7 · 3 · 8 · 4 · 6', 'ok', at('balanceamos', 11) + .2]];
  const tCont = at('contenedores', 11), tEsp = at('espuma', 11);
  scene(11, { rect: () => R11, chrome: () => ({ title: 'Terminal · pruebas de Faro' }),
    content(x, y, w, h, lt, t) {
      c.fillStyle = '#0a0d13'; c.fillRect(x, y, w, h);
      LOG.forEach(([s, kind, t0], j) => { const k = lin(t, t0 - .1, .25); if (k <= 0) return; const col = kind === 'cmd' ? '#e6edf3' : kind === 'ok' ? '#34D399' : kind === 'err' ? '#ff8a9a' : '#6b7585';
        c.save(); c.globalAlpha = k; const shown = kind === 'cmd' ? typed(s, t0 - .1, t, 60) : s; let fs = 24; c.font = F(fs, 400, 'JB'); while (c.measureText(s).width > w - 80 && fs > 16) { fs--; c.font = F(fs, 400, 'JB'); } txt(shown, x + 40, y + 70 + j * 76, { f: F(fs, kind === 'ok' ? 700 : 400, 'JB'), col }); c.restore(); });
    },
    over(t, lt) {
      const k = spring(lin(t, tCont - .3, 1) * 1.8); if (k <= 0) return;
      const R = { x: SIDE11.x + SIDE11.w * (1 - k) / 2, y: SIDE11.y + SIDE11.h * (1 - k) / 2, w: SIDE11.w * k, h: SIDE11.h * k };
      win(R, { title: t < tEsp - .2 ? 'v4 · el carguero brillaba solo' : 'v4 · la espuma delataba las rocas' }, (x, y, w, h) => cover(img('/assets/v4.png'), x, y, w, h, t < tEsp - .2 ? { zoom: 3.2, fx: .86, fy: .2 } : { zoom: 1.6, fx: .6, fy: .4 }));
    } });
  LOG.forEach(l => { if (l[1] === 'cmd') typeSfx(l[2] - .1, l[0].length, 60); else sfx(l[2] - .1, l[1] === 'err' ? 'error' : 'tick', .4); }); sfx(tCont - .3, 'open', .6); sfx(tEsp - .2, 'swipe', .5);

  // 12 · la nota no cabía: 51 KB → 46 KB
  const R12 = { x: 360, y: 160, w: 1200, h: 700 };
  const tGrandes = at('grandes', 12), tComp = at('compactamos', 12), tUna = at('nota', 12, 0);
  scene(12, { rect: () => R12, chrome: () => ({ title: 'SFESS · create_component_note' }),
    content(x, y, w, h, lt, t) {
      c.fillStyle = '#0d1117'; c.fillRect(x, y, w, h);
      const ke = eback(lin(t, tGrandes - .4, .4)); if (ke > 0) { c.save(); c.globalAlpha = clamp(ke) * (1 - .6 * lin(t, tComp - .2, .4)); rr(x + 70, y + 60, w - 140, 120, 24); c.fillStyle = 'rgba(255,83,112,.16)'; c.fill(); txt('error: Los datos son demasiado grandes.', x + 110, y + 132, { f: F(38, 700, 'JB'), col: '#ff8a9a' }); c.restore(); }
      const kb = eo(lin(t, tGrandes, .6)); if (kb > 0) { c.save(); c.globalAlpha = kb; txt('Faro.jsx', x + 70, y + 280, { f: F(30, 600, 'JB'), col: '#a9b0c0' });
        const kk = eio(lin(t, tComp, 1.2)), kbv = lerp(51.1, 46.5, kk); sizeBar(x + 70, y + 310, 820, kbv, 60, kk > .99 ? '#34D399' : '#ff8a9a', kbv.toFixed(1) + ' KB'); c.restore(); }
      [['sin piloto automático ni simulación (eran de prueba)', tComp + .3], ['sin(), cos(), hypot() sin "Math."', tComp + .7], ['sangría de un espacio', tComp + 1.1]].forEach(([s, t0], j) => { const k = eo(lin(t, t0, .35)); if (k <= 0) return; c.save(); c.globalAlpha = k; check(x + 92, y + 430 + j * 62, 15, lin(t, t0 + .1, .3)); txt(s, x + 124, y + 442 + j * 62, { f: F(28, 500, 'JB'), col: '#d7dce5' }); c.restore(); });
    },
    over(t, lt) { const k = eback(lin(t, tUna - .2, .5)); if (k > 0) { c.save(); c.globalAlpha = clamp(k); pill('Una sola nota', W / 2, 880, { al: 'center', bg: '#34D399', col: '#06261b', f: F(40, 800), h: 76, px: 40 }); c.restore(); } } });
  sfx(tGrandes - .4, 'error', .8); sfx(tComp, 'collapse', .7); sfx(tComp + 1.2, 'success', .7); sfx(tUna - .2, 'pop', .7);

  // 13 · vive en una nota de SFESS y se juega con un dedo
  const R13 = { x: 260, y: 110, w: 1400, h: 790 };
  const CH13 = [['servidor', 'Sin servidor'], ['dominio', 'Sin dominio'], ['enlace', 'Se abre con un enlace'], ['dedo', 'Con un dedo, en el celular']];
  CH13.forEach(q => { q.t = at(q[0], 13) - .2; sfx(q.t, 'pop', .6); });
  scene(13, { rect: () => R13, chrome: () => ({ title: 'SFESS · Faro · juego de luz en la tormenta' }),
    content(x, y, w, h, lt, t) { cover(img('/assets/v6.png'), x, y, w, h, { filter: 'blur(14px) brightness(.5)', zoom: 1.1 }); const ph = h - 80, pw = ph * 390 / 844; const px = x + w - pw - 90, py = y + 40; c.save(); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 50; rr(px - 14, py - 14, pw + 28, ph + 28, 54); c.fillStyle = '#0a0a0a'; c.fill(); c.restore(); c.save(); rr(px, py, pw, ph, 42); c.clip(); cover(img('/assets/tel.png'), px, py, pw, ph); c.restore(); },
    over(t, lt) { CH13.forEach((q, j) => { const k = eback(lin(t, q.t, .45)); if (k <= 0) return; c.save(); c.globalAlpha = clamp(k); pill(q[1], 330, 260 + j * 110, { bg: j === 3 ? '#ffe9b0' : 'rgba(255,255,255,.16)', col: j === 3 ? '#111' : '#fff', f: F(40, 700), h: 80, px: 36 }); c.restore(); }); } });

  // 14 · esto es Faro: cortes al ritmo
  const R14 = { x: 120, y: 80, w: 1680, h: 920 };
  const CUT14 = [[S(14), 'title', ['n5', 0], 'Faro'], [at('Lluvia', 14) - .1, 'lluvia', ['n2', 60], 'Lluvia'], [at('niebla', 14) - .1, 'niebla', ['n4', 60], 'Niebla'], [at('rayos', 14) - .1, 'rayo', ['n5', 0], 'Rayos que apagan tu faro'], [at('remolinos', 14) - .1, 'remolino', ['n6', 60], 'Remolinos'], [at('rémoras', 14) - .1, 'remoras', ['n6', 200], 'Rémoras'], [at('Sombra', 14) - .5, 'sombra2', ['n5', 130], 'La Sombra']];
  scene(14, { rect: () => R14, chrome: () => ({ title: 'Faro' }),
    content(x, y, w, h, lt, t) { let cur = CUT14[0]; for (const q of CUT14) if (t >= q[0]) cur = q; foot(cur[1], cur[2], t - cur[0], x, y, w, h); const kk = lin(t, cur[0], .15); if (kk < 1) { c.fillStyle = `rgba(255,255,255,${(1 - kk) * .4})`; c.fillRect(x, y, w, h); } },
    over(t, lt) { let cur = CUT14[0]; for (const q of CUT14) if (t >= q[0]) cur = q; const k = eo(lin(t, cur[0], .3)); c.save(); c.globalAlpha = k; pill(cur[3], 180, 870, { bg: 'rgba(10,14,22,.8)', f: F(40, 800), h: 80, px: 34 }); c.restore(); } });
  CUT14.slice(1).forEach(q => sfx(q[0], 'swipe', .55));

  // 15 · cierre: pregunta, llamado y crédito, con el juego detrás
  scene(15, { rect: lt => lerpR(R14, FULL, eio(lin(lt, 0, .7))), chrome: lt => ({ title: 'Faro', a: 1 - lin(lt, 0, .5) }),
    content(x, y, w, h, lt, t) { foot('cierre', ['n5', 600], lt, x, y, w, h, { filter: `blur(${lerp(0, 10, lin(lt, 0, .8))}px) brightness(${lerp(1, .5, lin(lt, 0, .8))})` }); },
    over(t, lt) {
      const tc = at('Comenta', 15), kq = eo(lin(t, S(15), .5));
      bigLine('¿Qué mecánica le agregarías tú?', 330, kq, { size: 88 });
      ctaCard(t, tc - .2, DUR + 1, { x: W / 2 - 400, y: 430, w: 800, s: 1.35 });
      const ke = eo(lin(t, tc + .9, .6)); if (ke > 0) { c.save(); c.globalAlpha = ke; txt('Contenido de SFESS', W / 2, 800, { f: F(40, 700), al: 'center' }); txt('SPM · CPM', W / 2, 852, { f: F(24, 400, 'JB'), al: 'center', col: 'rgba(255,255,255,.7)', ls: 3 }); c.restore(); }
    } });
  sfx(S(15), 'pop', .6); sfx(at('Comenta', 15) - .2, 'notify', .9); sfx(at('Comenta', 15) + .9, 'chime', .6);

  SC.forEach((s, i) => { s.t0 = i === 0 ? 0 : P[i].s - .25; s.t1 = i < SC.length - 1 ? P[i + 1].s - .25 : DUR; });
  SC[1].t0 = P[1].s; SC[0].t1 = P[1].s;
  SFX.sort((a, b) => a.t - b.t);
}

function ctaCard(t, t0, t1, o) {
  const k = spring(lin(t, t0 - .05, 1) * 1.8), out = lin(t, t1 - .3, .3); if (k <= 0 || out >= 1) return;
  const s = o.s || 1, w = o.w, hgt = 150 * s; c.save(); c.globalAlpha = 1 - out; c.translate(o.x + w / 2, o.y + hgt / 2 + (1 - k) * 80); c.scale(.8 + .2 * k, .8 + .2 * k); c.translate(-w / 2, -hgt / 2);
  shadowBox(0, 0, w, hgt, 30 * s); rr(0, 0, w, hgt, 30 * s); c.fillStyle = '#ffffff'; c.fill();
  const ix = 38 * s, iy = 36 * s, is = 78 * s; rr(ix, iy, is, is * .78, 18 * s); c.fillStyle = '#ffb15c'; c.fill(); c.beginPath(); c.moveTo(ix + is * .22, iy + is * .74); c.lineTo(ix + is * .18, iy + is * 1.0); c.lineTo(ix + is * .48, iy + is * .74); c.fill();
  [0, 1, 2].forEach(j => { c.beginPath(); c.arc(ix + is * (.3 + j * .2), iy + is * .39, 5.5 * s, 0, 6.283); c.fillStyle = '#3a1d05'; c.fill(); });
  txt('Comenta FARO', 140 * s, 74 * s, { f: F(44 * s, 800), col: '#0d0f14', ls: -1 }); txt('y te digo cómo hacer el tuyo', 140 * s, 114 * s, { f: F(27 * s, 600), col: '#5b616d' });
  c.restore();
}
function topBar(t, a, i) {
  if (a <= 0) return; c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(8,9,14,.45)'; c.fillRect(0, 0, W, 38);
  txt('Faro', 28, 25, { f: F(18, 700) }); ['Archivo', 'Editar', 'Ver', 'Ventana'].forEach((s, j) => txt(s, 110 + j * 100, 25, { f: F(18, 500), col: 'rgba(255,255,255,.75)' }));
  txt('jue 24 dic  ' + (CLOCK[i] || ''), W - 28, 25, { f: F(18, 500), al: 'right', col: 'rgba(255,255,255,.8)' });
  // capítulos
  const cx0 = 620, cw = 680 / CHAP.length; CHAP.forEach(([n, a0, a1], j) => { const on = i >= a0 && i <= a1, done = i > a1; const pr = on ? clamp((t - P[a0].s) / (P[a1].e - P[a0].s)) : done ? 1 : 0;
    rr(cx0 + j * cw + 4, 14, cw - 8, 10, 5); c.fillStyle = 'rgba(255,255,255,.14)'; c.fill(); if (pr > 0) { rr(cx0 + j * cw + 4, 14, (cw - 8) * pr, 10, 5); c.fillStyle = on ? '#ffe9b0' : 'rgba(255,233,176,.55)'; c.fill(); }
    if (on) txt(n, cx0 + j * cw + cw / 2, 58, { f: F(17, 700), al: 'center', col: '#ffe9b0' }); });
  c.restore();
}

/* ---------- cuadro ---------- */
function sceneAt(t) { for (const s of SC) if (t >= s.t0 && t < s.t1) return s; return SC[SC.length - 1]; }
function drawFrame(t) {
  const s = sceneAt(t), lt = t - s.t0;
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.filter = 'none';
  const deskA = s.i === 0 ? 0 : s.i === 1 ? lin(lt, 1.9, .6) : 1;
  if (deskA > 0) bg(t, .5, .35); else { c.fillStyle = '#000'; c.fillRect(0, 0, W, H); }
  topBar(t, deskA * (s.i === 15 ? 1 - lin(lt, 0, .6) : 1), s.i);
  const prev = SC[s.i - 1]; const mk = (s.i >= 2 && prev) ? eio(lin(lt, 0, .7)) : 1;
  let R = s.rect(lt); if (mk < 1) R = lerpR(prev.rect(prev.t1 - prev.t0), R, mk);
  const ch = s.chrome ? s.chrome(lt) : null;
  const drawContent = (sc, ltc, alpha) => { c.save(); c.globalAlpha = alpha; if (sc.chrome) inWindow(R, (x, y, w, h) => sc.content(x, y, w, h, ltc, t), { r: (ch && ch.r) ?? 22 }); else sc.content(R.x, R.y, R.w, R.h, ltc, t); c.restore(); };
  if (R.w > 2 && R.h > 2) {
    if (ch && (ch.a ?? 1) > 0) windowChrome(R, ch);
    const kc = mk < 1 ? lin(lt, .05, .4) : 1;
    if (kc < 1 && prev) { drawContent(prev, prev.t1 - prev.t0, 1); drawContent(s, lt, kc); } else drawContent(s, lt, 1);
  }
  if (s.over) s.over(t, lt);
  if (prev && prev.over && lt < .4 && s.i >= 2) { c.save(); c.globalAlpha = 1 - eo(lin(lt, 0, .4)); prev.over(t, t - prev.t0); c.restore(); }
  captions(t, { skip: [0, 15] });
  grainOver(t, .8);
}
window.RENDER = async t => { drawFrame(t); for (let k = 0; k < 4 && NEED.size; k++) { await loadNeeded(); drawFrame(t); } return true; };
window.READY = (async () => {
  const fonts = [['ID', 'InterDisplay-Medium.otf', 500], ['ID', 'InterDisplay-SemiBold.otf', 600], ['ID', 'InterDisplay-Bold.otf', 700], ['ID', 'InterDisplay-ExtraBold.otf', 800], ['JB', 'JetBrainsMono-Regular.ttf', 400], ['JB', 'JetBrainsMono-Bold.ttf', 700]];
  await Promise.all(fonts.map(async ([fam, f, wt]) => { const ff = new FontFace(fam, `url(fonts/${f})`, { weight: String(wt) }); await ff.load(); document.fonts.add(ff); }));
  TL = await (await fetch('timeline.json')).json();
  try { Object.assign(SEG, await (await fetch('seg.json')).json()); } catch (e) { }
  setup();
  for (const src of ['1-triangulo-v1', '2-casco-v2', '3-pesquero-v3', '4-flota-final', 'v1', 'v2', 'v3', 'v4', 'v5', 'v6', 'tel']) img(`/assets/${src}.png`);
  await loadNeeded();
  return { dur: DUR, sfx: SFX.length };
})();
