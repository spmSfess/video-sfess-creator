/** @componente bento
 *  @tipo escena
 *  @que Rejilla de tarjetas estilo "bento" de producto moderno: fondo blanco, tarjetas color hueso con esquinas muy redondeadas, titular en dos tonos (lo fuerte en negro y el resto en gris), botón de flecha y una mini interfaz dentro de cada tarjeta: list (filas con estados de color), chat (pregunta y respuesta con fuente), bars (barras con la última en menta), plan (precio con barra de progreso), calendar (semana con días ocupados), browser (página con esqueleto y botón), phone (pantalla de pago), checks (permisos con palomita o candado), steps (pasos numerados), stat (cifra grande), icon (logo oficial). Las tarjetas suben una a una al nombrarse y la cámara puede enfocar una.
 *  @cuando Para el PLAN y las EXPLICACIONES generales del video: "qué vamos a construir", "qué incluye", "cómo funciona en resumen", beneficios, partes de un sistema. No para los componentes técnicos (código, terminal, circuitos).
 *  @ejemplo {"type":"bento","cards":[{"head":"Vende en línea,","rest":"un mismo inventario.","w":2,"mock":{"kind":"browser","url":"tunegocio.com"},"at":"vende"},{"head":"Cobra cada mes","rest":"sin perseguir a nadie.","mock":{"kind":"plan","name":"Plan Pro","price":"$1,490","period":"mensual","progress":0.72},"at":"cobra"},{"head":"Tu operación","rest":"en un solo sistema.","mock":{"kind":"list","cols":["Movimiento","Estado"],"rows":[["Pedido #2081","Surtido","verde"],["Pedido #2082","En ruta","azul"]]},"at":"operación"}],"focus":[{"at":"cobra","card":1}]}
 */
const BT = { bg: '#FFFFFF', card: '#F4F2EE', panel: '#FFFFFF', ink: '#141414', mute: '#8C8A86', line: '#ECE9E3', mint: '#3DDC97', tan: '#C9B48A', tanL: '#F1E8DC',
  pill: { verde: ['#C9F2DC', '#17603F'], azul: ['#DCEBFF', '#1E4E9C'], naranja: ['#FFE3C4', '#8A4A0F'], morado: ['#ECE3FF', '#5B3BA6'], gris: ['#EEECE8', '#5E5C58'] } };
function btText(c, txt, x, y, size, w, col, weight = 500) { // texto con salto de línea; devuelve alto
  type(c, weight, size, SANS); c.fillStyle = col; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  const words = String(txt).split(' '); let line = '', yy = y, n = 0;
  words.forEach(wd => { const tst = line ? line + ' ' + wd : wd; if (c.measureText(tst).width > w && line) { c.fillText(line, x, yy); yy += size * 1.2; line = wd; n++; } else line = tst; });
  if (line) { c.fillText(line, x, yy); n++; } return n * size * 1.2;
}
function btHead(c, head, rest, x, y, size, w) { // titular en dos tonos con salto de línea compartido
  type(c, 600, size, SANS); const toks = [...String(head || '').split(' ').filter(Boolean).map(s => [s, BT.ink]), ...String(rest || '').split(' ').filter(Boolean).map(s => [s, BT.mute])];
  let cx = x, cy = y; const sp = c.measureText(' ').width;
  toks.forEach(([s, col]) => { const tw = c.measureText(s).width; if (cx + tw > x + w && cx > x) { cx = x; cy += size * 1.18; } c.fillStyle = col; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText(s, cx, cy); cx += tw + sp; });
  return cy - y + size * 1.18;
}
function btPanel(c, x, y, w, h, r = 18) { c.save(); c.shadowColor = 'rgba(20,18,14,.06)'; c.shadowBlur = 18 * U; c.shadowOffsetY = 4 * U; rrect(c, x, y, w, h, r * U); c.fillStyle = BT.panel; c.fill(); c.restore(); }
function btPill(c, txt, xr, cy, kind) { const [bg, fg] = BT.pill[kind] || BT.pill.gris; type(c, 600, 15 * U, SANS); const tw = c.measureText(txt).width, w = tw + 22 * U, h = 26 * U;
  rrect(c, xr - w, cy - h / 2, w, h, h / 2); c.fillStyle = bg; c.fill(); c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, xr - w / 2, cy + 1); }
const BTMOCK = {
  list(c, m, x, y, w, h, t, t0) { btPanel(c, x, y, w, h); const rh = Math.min(42 * U, (h - 40 * U) / Math.max(1, (m.rows || []).length));
    type(c, 500, 14 * U, SANS); c.fillStyle = BT.mute; c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillText((m.cols || [])[0] || '', x + 18 * U, y + 20 * U); c.textAlign = 'right'; c.fillText((m.cols || [])[1] || '', x + w - 18 * U, y + 20 * U);
    (m.rows || []).forEach((r, i) => { const p = eo(lin(t, t0 + .15 + i * .12, .4)); if (p <= 0) return; const ry = y + 40 * U + i * rh; c.save(); c.globalAlpha = p;
      if (i % 2 === 0) { c.fillStyle = '#FAF9F6'; c.fillRect(x + 1, ry, w - 2, rh); } type(c, 500, 17 * U, SANS); c.fillStyle = BT.ink; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(r[0], x + 18 * U + (1 - p) * 14 * U, ry + rh / 2);
      if (r[1]) btPill(c, r[1], x + w - 16 * U, ry + rh / 2, r[2]); c.restore(); }); },
  chat(c, m, x, y, w, h, t, t0) { const p1 = eo(lin(t, t0 + .2, .4)), p2 = eo(lin(t, t0 + .7, .45));
    if (p1 > 0) { type(c, 600, 17 * U, SANS); const tw = Math.min(c.measureText(m.ask || '').width, w * .8), bw = tw + 30 * U; c.save(); c.globalAlpha = p1; rrect(c, x + w - bw, y + (1 - p1) * 10 * U, bw, 44 * U, 14 * U); c.fillStyle = '#111111'; c.fill();
      c.fillStyle = '#FFFFFF'; c.textAlign = 'right'; c.textBaseline = 'middle'; c.fillText(m.ask || '', x + w - 15 * U, y + 22 * U, w * .8); c.restore(); }
    if (p2 > 0) { const bw = w * .82, by = y + 60 * U; type(c, 500, 16 * U, SANS); const nl = Math.ceil(c.measureText(m.answer || '').width / (bw - 32 * U)) + (m.source ? 1 : 0), ph = Math.min(h - 64 * U, 36 * U + nl * 20 * U); c.save(); c.globalAlpha = p2; btPanel(c, x, by + (1 - p2) * 10 * U, bw, ph, 14);
      const hh = btText(c, m.answer || '', x + 16 * U, by + 30 * U, 16 * U, bw - 32 * U, BT.ink, 500); if (m.source) { type(c, 500, 13 * U, SANS); c.fillStyle = '#9BB8A9'; c.textAlign = 'left'; c.fillText('Fuente: ' + m.source, x + 16 * U, by + 34 * U + hh); } c.restore(); } },
  bars(c, m, x, y, w, h, t, t0) { btPanel(c, x, y, w, h); type(c, 500, 14 * U, SANS); c.fillStyle = BT.mute; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(m.label || '', x + 16 * U, y + 22 * U);
    const v = m.values || [3, 4, 3.6, 5, 5.5, 6.4, 6, 7.6, 8.2, 9.6], n = v.length, mx = Math.max(...v), bw = (w - 32 * U) / n;
    v.forEach((q, i) => { const p = eo(lin(t, t0 + .2 + i * .05, .5)), bh = (h - 60 * U) * q / mx * p; c.fillStyle = i === n - 1 ? BT.mint : '#DAD6CF'; c.fillRect(x + 16 * U + i * bw + bw * .12, y + h - 14 * U - bh, bw * .76, bh); }); },
  plan(c, m, x, y, w, h, t, t0) { const fh = h; h = Math.min(h, 120 * U); btPanel(c, x, y, w, h); if (fh - h > 120 * U) BTMOCK.bars(c, { label: m.barsLabel || 'Ingresos recurrentes · ejemplo', values: m.values }, x, y + h + 16 * U, w, fh - h - 16 * U, t, t0 + .3); type(c, 600, 15 * U, SANS); c.fillStyle = BT.ink; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(m.name || '', x + 18 * U, y + 26 * U);
    type(c, 500, 14 * U, SANS); c.fillStyle = BT.mute; c.textAlign = 'right'; c.fillText(m.period || '', x + w - 18 * U, y + 26 * U);
    type(c, 600, 32 * U, SANS); c.fillStyle = BT.ink; c.textAlign = 'left'; c.fillText(m.price || '', x + 18 * U, y + 62 * U);
    const p = eo(lin(t, t0 + .3, 1)), by = y + h - 24 * U; rrect(c, x + 18 * U, by, w - 36 * U, 8 * U, 4 * U); c.fillStyle = '#ECEAE6'; c.fill(); rrect(c, x + 18 * U, by, (w - 36 * U) * (m.progress ?? .7) * p, 8 * U, 4 * U); c.fillStyle = BT.mint; c.fill(); },
  calendar(c, m, x, y, w, h, t, t0) { btPanel(c, x, y, w, h); const d = ['L', 'M', 'M', 'J', 'V', 'S', 'D'], cw = (w - 28 * U) / 7, rows = 3, ch = (h - 50 * U) / rows, on = m.busy || [[0, 2], [0, 3], [1, 1], [1, 2], [1, 3], [2, 1], [2, 3]];
    type(c, 500, 13 * U, SANS); c.fillStyle = BT.mute; c.textAlign = 'center'; c.textBaseline = 'middle'; d.forEach((q, i) => c.fillText(q, x + 14 * U + cw * (i + .5), y + 20 * U));
    for (let r = 0; r < rows; r++) for (let k = 0; k < 7; k++) { const busy = on.findIndex(([a, b]) => a === r && b === k), p = busy >= 0 ? eo(lin(t, t0 + .2 + busy * .1, .35)) : 0;
      rrect(c, x + 14 * U + cw * k + 3 * U, y + 36 * U + ch * r + 3 * U, cw - 6 * U, ch - 6 * U, 8 * U); c.fillStyle = '#F1EFEB'; c.fill(); if (p > 0) { c.save(); c.globalAlpha = p; c.fillStyle = BT.tan; c.fill(); c.restore(); } } },
  browser(c, m, x, y, w, h, t, t0) { btPanel(c, x, y, w, h); rrect(c, x + 12 * U, y + 10 * U, w - 24 * U, 22 * U, 11 * U); c.fillStyle = '#F4F2EE'; c.fill(); type(c, 500, 12 * U, SANS); c.fillStyle = BT.mute; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(m.url || 'tunegocio.com', x + w / 2, y + 21 * U);
    const p = eo(lin(t, t0 + .2, .6)), lx = x + 22 * U, lw = w * .5; [[.9, 16], [.62, 16]].forEach(([f, hh], i) => { rrect(c, lx, y + 56 * U + i * 34 * U, lw * f * p, hh * U, 8 * U); c.fillStyle = '#111111'; c.fill(); });
    rrect(c, lx, y + 128 * U, lw * .74 * p, 8 * U, 4 * U); c.fillStyle = '#DAD6CF'; c.fill(); rrect(c, lx, y + 156 * U, 120 * U * p, 32 * U, 8 * U); c.fillStyle = BT.mint; c.fill();
    rrect(c, x + w * .62, y + 54 * U, w * .33, h - 76 * U, 10 * U); c.fillStyle = BT.tanL; c.fill(); },
  phone(c, m, x, y, w, h, t, t0) { const ph = h, pw = ph * .5, px = x + (w - pw) / 2; c.save(); c.shadowColor = 'rgba(0,0,0,.18)'; c.shadowBlur = 20 * U; rrect(c, px, y, pw, ph, 26 * U); c.fillStyle = '#111111'; c.fill(); c.restore();
    rrect(c, px + 6 * U, y + 6 * U, pw - 12 * U, ph - 12 * U, 21 * U); c.fillStyle = '#FFFFFF'; c.fill(); rrect(c, px + pw / 2 - 26 * U, y + 14 * U, 52 * U, 12 * U, 6 * U); c.fillStyle = '#111111'; c.fill();
    type(c, 500, 11 * U, SANS); c.fillStyle = BT.mute; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(m.merchant || 'Pagar', px + pw / 2, y + 46 * U);
    type(c, 600, 22 * U, SANS); c.fillStyle = BT.ink; c.fillText(m.total || '$0.00', px + pw / 2, y + 74 * U);
    (m.items || []).forEach((it, i) => { const p = eo(lin(t, t0 + .2 + i * .12, .4)); c.globalAlpha = p; type(c, 500, 11 * U, SANS); c.fillStyle = BT.ink; c.textAlign = 'left'; c.fillText(it[0], px + 16 * U, y + 104 * U + i * 20 * U); c.textAlign = 'right'; c.fillText(it[1], px + pw - 16 * U, y + 104 * U + i * 20 * U); c.globalAlpha = 1; });
    rrect(c, px + 14 * U, y + ph - 56 * U, pw - 28 * U, 30 * U, 8 * U); c.fillStyle = '#111111'; c.fill(); type(c, 600, 12 * U, SANS); c.fillStyle = '#FFFFFF'; c.textAlign = 'center'; c.fillText(m.button || 'Pagar', px + pw / 2, y + ph - 41 * U); },
  checks(c, m, x, y, w, h, t, t0) { (m.items || []).forEach((it, i) => { const p = eo(lin(t, t0 + .2 + i * .15, .4)); if (p <= 0) return; const ry = y + i * 46 * U; c.save(); c.globalAlpha = p; btPanel(c, x, ry, w, 38 * U, 12);
      type(c, 500, 16 * U, SANS); c.fillStyle = BT.ink; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(it[0], x + 14 * U, ry + 19 * U); const ok = it[1] !== false, cx = x + w - 24 * U, cy = ry + 19 * U;
      c.strokeStyle = ok ? BT.mint : '#F08A4B'; c.lineWidth = 2.4 * U; c.lineCap = 'round'; c.beginPath();
      if (ok) { c.moveTo(cx - 7 * U, cy); c.lineTo(cx - 2 * U, cy + 5 * U); c.lineTo(cx + 7 * U, cy - 5 * U); } else { rrect(c, cx - 7 * U, cy - 2 * U, 14 * U, 11 * U, 2 * U); c.moveTo(cx - 4 * U, cy - 2 * U); c.arc(cx, cy - 3 * U, 4 * U, Math.PI, 0); } c.stroke(); c.restore(); });
    if (m.footer) { type(c, 500, 13 * U, SANS); c.fillStyle = BT.mute; c.textAlign = 'left'; c.fillText(m.footer, x, y + (m.items || []).length * 46 * U + 18 * U); } },
  steps(c, m, x, y, w, h, t, t0) { (m.items || []).forEach((it, i) => { const p = eo(lin(t, t0 + .2 + i * .15, .4)); if (p <= 0) return; const ry = y + i * 52 * U; c.save(); c.globalAlpha = p;
      c.fillStyle = BT.mint; c.beginPath(); c.arc(x + 18 * U, ry + 18 * U, 16 * U, 0, 7); c.fill(); type(c, 700, 16 * U, SANS); c.fillStyle = '#0E3B27'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(i + 1), x + 18 * U, ry + 19 * U);
      type(c, 500, 18 * U, SANS); c.fillStyle = BT.ink; c.textAlign = 'left'; c.fillText(it, x + 46 * U, ry + 19 * U, w - 50 * U); c.restore(); }); },
  stat(c, m, x, y, w, h, t, t0) { const p = eo(lin(t, t0 + .2, .5)); c.save(); c.globalAlpha = p; type(c, 700, Math.min(h * .55, 96 * U), SANS); c.fillStyle = m.color || BT.ink; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText(m.value || '', x, y + Math.min(h * .55, 96 * U));
    if (m.label) btText(c, m.label, x, y + Math.min(h * .55, 96 * U) + 30 * U, 16 * U, w, BT.mute); c.restore(); },
  icon(c, m, x, y, w, h, t, t0) { const im = IMG[m.img]; if (!im) return; const p = eo(lin(t, t0 + .2, .5)), s = Math.min(w / im.width, h / im.height) * (m.scale || .6); c.save(); c.globalAlpha = p; c.drawImage(im, x + w / 2 - im.width * s / 2, y + h / 2 - im.height * s / 2 + (1 - p) * 10 * U, im.width * s, im.height * s); c.restore(); }
};
/* layout de rejilla: cada tarjeta ocupa w columnas y h filas; se acomodan en orden */
function bentoLayout(sc) {
  const cols = sc.cols || (VERT ? 2 : 3), cards = sc.cards || [], occ = [], pos = [];
  cards.forEach(cd => { const cw = Math.min(cd.w || 1, cols), ch = cd.h || 1; for (let r = 0; ; r++) { let done = false;
      for (let k = 0; k + cw <= cols; k++) { let free = true; for (let a = 0; a < ch; a++) for (let b = 0; b < cw; b++) if ((occ[r + a] || [])[k + b]) free = false;
        if (free) { for (let a = 0; a < ch; a++) { occ[r + a] = occ[r + a] || []; for (let b = 0; b < cw; b++) occ[r + a][k + b] = 1; } pos.push([k, r, cw, ch]); done = true; break; } }
      if (done) break; } });
  return { cols, rows: Math.max(1, occ.length), pos };
}
function drawBentoCards(c, sc, t, cards) {
  const L = bentoLayout({ ...sc, cards }), m = (VERT ? 50 : 70) * U, top = sc.title ? (VERT ? 260 : 190) * U : m, gap = 18 * U;
  const cw = (W - 2 * m - gap * (L.cols - 1)) / L.cols; let rh = (H - top - m - 70 * U - gap * (L.rows - 1)) / L.rows, top2 = top;
  if (sc.rowH) { rh = Math.min(rh, sc.rowH * H); top2 = top + ((H - top - m - 70 * U) - (rh * L.rows + gap * (L.rows - 1))) / 2; }
  const R = L.pos.map(([k, r, w, h]) => [m + k * (cw + gap), top2 + r * (rh + gap), w * cw + (w - 1) * gap, h * rh + (h - 1) * gap]);
  // cámara a la tarjeta enfocada
  const kf = (sc.focus || []).map(f => { const r = f.card != null && R[f.card]; return { t: f.t ?? 0, d: f.d || 1, x: r ? r[0] + r[2] / 2 : W / 2, y: r ? r[1] + r[3] / 2 : H / 2, z: r ? (f.z || Math.min(1.3, .75 * Math.min(W / r[2], H / r[3]))) : 1 }; });
  const cam = camAt(kf, t, { x: W / 2, y: H / 2, z: 1 }); c.save(); applyCam(c, cam, t, sc);
  const act = (sc.focus || []).filter(f => t >= (f.t ?? 0)).slice(-1)[0];
  cards.forEach((cd, i) => {
    const [x, y, w, h] = R[i], t0 = cd.t ?? (.2 + i * .25), p = eo(lin(t, t0, .6)); if (p <= 0) return;
    const dim = act && act.card != null && act.card !== i ? .55 : 1;
    c.save(); c.globalAlpha = p * dim; c.translate(0, (1 - p) * 36 * U);
    rrect(c, x, y, w, h, 28 * U); c.fillStyle = BT.card; c.fill();
    const pad = 26 * U, hs = (cd.size || (VERT ? 30 : 26)) * U;
    const hh = btHead(c, cd.head, cd.rest, x + pad, y + pad + hs * .9, hs, w - pad * 2 - 56 * U);
    if (cd.arrow !== false) { const bx = x + w - pad - 40 * U, by = y + pad - 4 * U; btPanel(c, bx, by, 40 * U, 40 * U, 12); c.strokeStyle = BT.ink; c.lineWidth = 2 * U; c.lineCap = 'round';
      c.beginPath(); c.moveTo(bx + 15 * U, by + 25 * U); c.lineTo(bx + 25 * U, by + 15 * U); c.moveTo(bx + 17 * U, by + 15 * U); c.lineTo(bx + 25 * U, by + 15 * U); c.lineTo(bx + 25 * U, by + 23 * U); c.stroke(); }
    const mk = cd.mock, my = y + pad + hh + 22 * U, mh = y + h - pad - my;
    if (cd.tease) { c.save(); c.filter = 'blur(6px)'; btPanel(c, x + pad, my, w - 2 * pad, mh); c.restore(); type(c, 600, 18 * U, SANS); c.fillStyle = BT.mute; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(cd.teaseText || 'Al final del video', x + w / 2, my + mh / 2); }
    else if (mk && BTMOCK[mk.kind] && mh > 30 * U) BTMOCK[mk.kind](c, mk, x + pad, my, w - 2 * pad, mh, t, t0);
    c.restore();
  });
  c.restore();
}
function drawBento(c, sc, t) {
  if (!NOBG) { c.fillStyle = sc.bgColor || BT.bg; c.fillRect(0, 0, W, H); }
  if (sc.title) { type(c, 600, (VERT ? 56 : 48) * U, SANS); btHead(c, sc.title, sc.titleRest || '', (VERT ? 50 : 70) * U, (VERT ? 170 : 110) * U, (VERT ? 56 : 48) * U, W * .8); }
  drawBentoCards(c, sc, t, sc.cards || []);
}
DRAW.bento = drawBento;
/* "En este video" con el mismo estilo: cada paso es una tarjeta */
function drawRoadmapBento(c, sc, t) {
  const steps = sc.steps || [], cards = steps.map((s, i) => ({ head: `${i + 1}.`, rest: '', t: s.t, tease: s.tease, teaseText: 'Al final del video',
    mock: s.mock || (s.img ? { kind: 'icon', img: s.img } : { kind: 'stat', value: String(s.title || '').replace(/[*~^]/g, ''), label: s.sub || '', color: BT.ink }), arrow: !s.tease }));
  cards.forEach((cd, i) => { const s = steps[i], tt = String(s.title || '').replace(/[*~^]/g, ''); cd.head = s.tease ? `${i + 1}.` : `${i + 1}. ${tt}`; cd.rest = s.tease ? 'lo que nadie te dice' : (s.sub || ''); if (!s.mock && !s.img) cd.mock = { kind: 'stat', value: String(i + 1).padStart(2, '0'), color: BT.mint }; });
  drawBento(c, { ...sc, cards, title: String(sc.title || 'En este video').replace(/[*~^]/g, ''), titleRest: sc.titleRest || 'lo que vas a ver', cols: sc.cols || Math.min(steps.length, VERT ? 2 : 4), rowH: sc.rowH || (VERT ? .26 : .36), focus: sc.focusSteps ? steps.map((s, i) => ({ t: s.t, card: i })) : sc.focus }, t);
}
