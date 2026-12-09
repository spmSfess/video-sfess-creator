/** @componente iso
 *  @tipo escena
 *  @que Isométrico 3D: piezas con forma del tema ("shape": doc, docs, folder, server, database, phone, laptop, monitor, chat, person, window, gear, cloud, lock, car, box; sin shape = bloque) que suben al nombrarse, conexiones con datos que fluyen, anotaciones técnicas con línea guía y cámara que enfoca cada pieza. Fondo limpio (sin shader).
 *  @cuando Explicar cómo funciona algo por dentro: arquitectura, flujo de datos, pipelines. Elige en el plan una forma que se parezca a lo que se explica (un documento es "doc", no un cubo). Si falta una forma, agrégala a ISO_SHAPES con su tarjeta.
 *  @ejemplo {"type":"iso","title":"Las *3 piezas*","blocks":[{"id":"a","shape":"doc","x":0,"y":0,"w":1.4,"label":"SKILL.md"},{"id":"b","shape":"server","x":3,"y":0,"label":"API"}],"_":[{"label":"Recorrido","sub":"carpetas","at":"recorrido"}],"links":[{"from":"a","to":"b","label":"archivos"}],"focus":[{"at":"recorrido","id":"a"},{"at":"final","id":null}]}
 */
/* ---------- isométrico 3D: bloques (servicios, capas, piezas) con conexiones y datos que fluyen ---------- */
const ISO = { c: Math.cos(Math.PI / 6), s: Math.sin(Math.PI / 6) };
const isoP = (x, y, z) => [(x - y) * ISO.c, (x + y) * ISO.s - z];
function shade(h, k) { const [r, g, b] = rgb(h); const f = v => Math.round(clamp(k >= 0 ? v + (255 - v) * k : v * (1 + k), 0, 255)); return `rgb(${f(r)},${f(g)},${f(b)})`; }
const SHAPE_DEF = { car: [2.0, 1.2, .9], cloud: [1.8, 1.4, 1.2], lock: [1.1, .8, 1.5], doc: [1.1, 1, 1.5], docs: [1.1, 1, 1.5], folder: [1.4, 1, 1.1], server: [1.2, 1.2, 1.6], database: [1.2, 1.2, 1.3], phone: [.9, 1.6, .2], laptop: [1.6, 1.2, 1.1], monitor: [1.8, 1, 1.4], window: [1.6, .6, 1.2], chat: [1.4, .6, 1], person: [.8, .8, 1.6], gear: [1.4, 1.4, .3] };
function isoLayout(sc) {
  if (sc._iso) return sc._iso;
  const B = sc.blocks || []; B.forEach(b => { const D = SHAPE_DEF[b.shape]; if (D) { const k = (b.s || 1) * 1.8; if (b.w == null) b.w = D[0] * k; if (b.d == null) b.d = D[1] * k; if (b.h == null) b.h = D[2] * k; } }); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  B.forEach(b => { const w = b.w || 1, d = b.d || 1, h = b.h || 1, z = b.z || 0; [[0, 0], [w, 0], [0, d], [w, d]].forEach(([dx, dy]) => [z, z + h].forEach(zz => { const [px, py] = isoP(b.x + dx, b.y + dy, zz); x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py); })); });
  const S = Math.min(W * (VERT ? .78 : .56) / (x1 - x0 || 1), H * (VERT ? .42 : .5) / (y1 - y0 || 1)) * (sc.scale || 1);
  const ox = W / 2 - (x0 + x1) / 2 * S, oy = H * (VERT ? .5 : .56) - (y0 + y1) / 2 * S;
  return (sc._iso = { S, P: (x, y, z) => { const [px, py] = isoP(x, y, z); return [ox + px * S, oy + py * S]; } });
}

/* ---------- formas temáticas isométricas ---------- */
function isoQuad(c, pts, fill, stroke) { c.beginPath(); pts.forEach((r, j) => j ? c.lineTo(...r) : c.moveTo(...r)); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { if (S.art === 'acuarela') { c.strokeStyle = 'rgba(42,30,20,.75)'; c.lineWidth = 2.2; c.lineJoin = 'round'; } else { c.strokeStyle = stroke; c.lineWidth = 1.5; } c.stroke(); } }
/* caja en coords locales: o = {front, right, top} colores opcionales */
function isoBox(c, v, x, y, z, w, d, h, base, o = {}) {
  const st = o.stroke ?? shade(base, -.45);
  isoQuad(c, [v(x, y + d, z), v(x + w, y + d, z), v(x + w, y + d, z + h), v(x, y + d, z + h)], o.front || shade(base, -.18), st);
  isoQuad(c, [v(x + w, y, z), v(x + w, y + d, z), v(x + w, y + d, z + h), v(x + w, y, z + h)], o.right || shade(base, -.36), st);
  isoQuad(c, [v(x, y, z + h), v(x + w, y, z + h), v(x + w, y + d, z + h), v(x, y + d, z + h)], o.top || shade(base, .25), st);
}
/* cilindro de eje vertical */
function isoCyl(c, v, cx, cy, z, r, h, base) {
  const N = 40, pt = (a, zz) => v(cx + r * Math.cos(a), cy + r * Math.sin(a), zz), st = shade(base, -.45);
  c.beginPath(); for (let k = 0; k <= N; k++) { const a = -Math.PI / 4 + Math.PI * k / N; const q = pt(a, z); k ? c.lineTo(...q) : c.moveTo(...q); }
  for (let k = N; k >= 0; k--) { const q = pt(-Math.PI / 4 + Math.PI * k / N, z + h); c.lineTo(...q); } c.closePath();
  const a0 = pt(-Math.PI / 4, z), a1 = pt(3 * Math.PI / 4, z), g = c.createLinearGradient(a1[0], 0, a0[0], 0); g.addColorStop(0, shade(base, -.1)); g.addColorStop(1, shade(base, -.42)); c.fillStyle = g; c.fill(); c.strokeStyle = st; c.lineWidth = 1.5; c.stroke();
  c.beginPath(); for (let k = 0; k <= N; k++) { const q = pt(2 * Math.PI * k / N, z + h); k ? c.lineTo(...q) : c.moveTo(...q); } c.closePath(); c.fillStyle = shade(base, .25); c.fill(); c.stroke();
}
/* líneas de "texto" sobre la cara frontal (plano y = y+d) */
function isoLines(c, v, x, y, z, w, h, n, col, t0, t) {
  c.strokeStyle = col; c.lineWidth = 2.2 * U; c.lineCap = 'round';
  for (let k = 0; k < n; k++) { const zz = z + h * (.78 - k * (.62 / Math.max(1, n - 1))), len = (k % 3 === 2 ? .55 : .8) * eo(lin(t, t0 + k * .06, .4)); if (len <= 0) continue; c.beginPath(); c.moveTo(...v(x + w * .14, y, zz)); c.lineTo(...v(x + w * (.14 + .72 * len), y, zz)); c.stroke(); }
  c.lineCap = 'butt';
}
const PAPER = () => DARKBG || S.theme === 'oscuro' ? '#E8ECF4' : '#FFFFFF';
const ISO_SHAPES = {
  box: (c, v, w, d, z, h, base) => isoBox(c, v, 0, 0, z, w, d, h, base),
  doc: (c, v, w, d, z, h, base, t, b) => { // hoja de pie con esquina doblada y renglones
    const dd = .1, H = h, f = .22 * w, paper = PAPER(), y = d / 2 - dd / 2;
    isoQuad(c, [v(w, y, z), v(w, y + dd, z), v(w, y + dd, z + H - f), v(w, y, z + H - f)], shade(paper, -.2), shade(paper, -.45));
    isoQuad(c, [v(0, y, z + H), v(w - f, y, z + H), v(w - f, y + dd, z + H), v(0, y + dd, z + H)], shade(paper, -.05), shade(paper, -.45));
    isoQuad(c, [v(0, y + dd, z), v(w, y + dd, z), v(w, y + dd, z + H - f), v(w - f, y + dd, z + H), v(0, y + dd, z + H)], paper, shade(paper, -.45));
    isoQuad(c, [v(w - f, y + dd, z + H), v(w - f, y + dd, z + H - f), v(w, y + dd, z + H - f)], shade(paper, -.12), shade(paper, -.45));
    c.fillStyle = base; isoQuad(c, [v(w * .14, y + dd, z + H * .86), v(w * .5, y + dd, z + H * .86), v(w * .5, y + dd, z + H * .8), v(w * .14, y + dd, z + H * .8)], base);
    isoLines(c, v, 0, y + dd, z - H * .08, w, H * .86, b.lines || 6, alpha(DARKBG ? '#334155' : P.ink, .35), (b._t0 || 0) + .4, t);
  },
  docs: (c, v, w, d, z, h, base, t, b) => { [[-.3, -.25], [-.15, -.12], [0, 0]].forEach(([dx, dy], k) => { c.save(); if (k < 2) c.globalAlpha *= .9; ISO_SHAPES.doc(c, (x, y, zz) => v(x + dx, y + dy, zz), w, d, z, h, base, t, { ...b, lines: k === 2 ? b.lines : 0 }); c.restore(); }); },
  folder: (c, v, w, d, z, h, base) => { const H = h * .75; isoBox(c, v, 0, d * .35, z, w, .16, H, base); isoQuad(c, [v(.05, d * .35, z + H), v(w * .4, d * .35, z + H), v(w * .48, d * .35, z + H + .14), v(.05, d * .35, z + H + .14)], shade(base, -.1), shade(base, -.45));
    isoQuad(c, [v(w * .1, d * .35 - .02, z + H * .2), v(w * .9, d * .35 - .02, z + H * .2), v(w * .9, d * .35 - .02, z + H * .95), v(w * .1, d * .35 - .02, z + H * .95)], PAPER(), shade(base, -.45));
    isoBox(c, v, 0, d * .35 + .16, z, w, .08, H * .82, base, { front: shade(base, .05) }); },
  server: (c, v, w, d, z, h, base, t) => { const n = 3, g = .06, sh = (h - g * (n - 1)) / n; for (let k = 0; k < n; k++) { const zz = z + k * (sh + g); isoBox(c, v, 0, 0, zz, w, d, sh, base);
      c.strokeStyle = shade(base, -.55); c.lineWidth = 1.6 * U; for (let q = 0; q < 4; q++) { const x = w * (.12 + q * .07); c.beginPath(); c.moveTo(...v(x, d, zz + sh * .25)); c.lineTo(...v(x, d, zz + sh * .75)); c.stroke(); }
      c.fillStyle = k === (Math.floor(t * .8) % n) ? P.verde : shade(base, -.3); c.beginPath(); c.arc(...v(w * .85, d, zz + sh * .5), 4 * U, 0, 7); c.fill(); } },
  database: (c, v, w, d, z, h, base) => { const r = Math.min(w, d) / 2, n = 3, sh = h / n; for (let k = 0; k < n; k++) isoCyl(c, v, w / 2, d / 2, z + k * sh, r, sh * .9, base); },
  phone: (c, v, w, d, z, h, base) => { const H = .12; isoBox(c, v, 0, 0, z, w, d, H, '#1F2937'); isoQuad(c, [v(w * .07, d * .05, z + H), v(w * .93, d * .05, z + H), v(w * .93, d * .95, z + H), v(w * .07, d * .95, z + H)], base, null);
    c.fillStyle = shade(base, .35); [.2, .4, .6].forEach(q => isoQuad(c, [v(w * .18, d * q, z + H), v(w * .82, d * q, z + H), v(w * .82, d * (q + .12), z + H), v(w * .18, d * (q + .12), z + H)], shade(base, .4))); },
  laptop: (c, v, w, d, z, h, base) => { isoBox(c, v, 0, 0, z, w, d, .1, '#CBD5E1'); isoQuad(c, [v(w * .1, d * .55, z + .1), v(w * .9, d * .55, z + .1), v(w * .9, d * .9, z + .1), v(w * .1, d * .9, z + .1)], '#94A3B8');
    isoBox(c, v, 0, 0, z + .1, w, .08, h * .8, '#334155'); isoQuad(c, [v(w * .06, .08, z + .1 + h * .06), v(w * .94, .08, z + .1 + h * .06), v(w * .94, .08, z + .1 + h * .75), v(w * .06, .08, z + .1 + h * .75)], base); },
  monitor: (c, v, w, d, z, h, base) => { isoBox(c, v, w * .35, d * .3, z, w * .3, d * .4, .06, '#94A3B8'); isoBox(c, v, w * .46, d * .45, z + .06, w * .08, .08, h * .3, '#94A3B8');
    isoBox(c, v, 0, d * .4, z + h * .3, w, .1, h * .7, '#1F2937'); isoQuad(c, [v(w * .05, d * .4 + .1, z + h * .34), v(w * .95, d * .4 + .1, z + h * .34), v(w * .95, d * .4 + .1, z + h * .96), v(w * .05, d * .4 + .1, z + h * .96)], base); },
  window: (c, v, w, d, z, h, base, t, b) => { const y = d / 2; isoBox(c, v, 0, y, z, w, .08, h, PAPER(), { front: PAPER() }); isoQuad(c, [v(0, y + .08, z + h * .86), v(w, y + .08, z + h * .86), v(w, y + .08, z + h), v(0, y + .08, z + h)], base);
    isoLines(c, v, 0, y + .08, z, w, h * .78, b.lines || 4, alpha(P.ink, .3), (b._t0 || 0) + .4, t); },
  chat: (c, v, w, d, z, h, base) => { const y = d / 2, zb = z + h * .25; isoBox(c, v, 0, y, zb, w, .1, h * .75, base); isoQuad(c, [v(w * .2, y + .1, zb), v(w * .42, y + .1, zb), v(w * .15, y + .1, z)], shade(base, -.18), shade(base, -.45));
    c.fillStyle = PAPER(); [.3, .5, .7].forEach(q => { c.beginPath(); c.arc(...v(w * q, y + .1, zb + h * .37), 5 * U, 0, 7); c.fill(); }); },
  person: (c, v, w, d, z, h, base) => { const r = Math.min(w, d) * .28; isoCyl(c, v, w / 2, d / 2, z, r, h * .62, base); const hd = v(w / 2, d / 2, z + h * .62 + r * .9), R = isoLayoutS * r * .95;
    const g = c.createRadialGradient(hd[0] - R * .3, hd[1] - R * .3, R * .1, hd[0], hd[1], R); g.addColorStop(0, '#F3D7C2'); g.addColorStop(1, '#C99B7E'); c.fillStyle = g; c.beginPath(); c.arc(hd[0], hd[1], R, 0, 7); c.fill(); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 1.5; c.stroke(); },
  car: (c, v, w, d, z, h, base, t, b) => { // coche RC: llantas, chasis, cabina y luces (vibra un poco si "moving")
    const bz = z + (b.moving ? Math.sin(t * 22) * .015 : 0), tw = w * .2, td = d * .16, th = h * .42;
    [[w * .08, -td * .2], [w * .72, -td * .2], [w * .08, d - td * .8], [w * .72, d - td * .8]].forEach(([x, y], i) => { if (i >= 2) return; isoBox(c, v, x, y, z, tw, td, th, '#1C1E22'); });
    isoBox(c, v, 0, d * .08, bz + th * .5, w, d * .84, h * .3, base);
    isoBox(c, v, w * .28, d * .22, bz + th * .5 + h * .3, w * .42, d * .56, h * .26, shade(base, .12), { top: shade('#9FD6FF', .1), front: shade('#7FB9E6', -.1), right: shade('#5D93C2', -.1) });
    [[w * .08, d - td * .8], [w * .72, d - td * .8]].forEach(([x, y]) => isoBox(c, v, x, y, z, tw, td, th, '#1C1E22'));
    c.fillStyle = '#FFE9A3'; [.18, .82].forEach(q => { const p = v(w, d * .08 + d * .84 * q, bz + th * .5 + h * .17); c.beginPath(); c.arc(p[0], p[1], Math.max(3, isoLayoutS * .05), 0, 7); c.fill(); }); },
  cloud: (c, v, w, d, z, h, base, t) => { // nube: cilindros esponjosos sobre una base, flotando
    const fz = z + h * .25 + Math.sin(t * 1.4) * .06, r = Math.min(w, d);
    [[.3, .55, .26, .5], [.62, .5, .3, .62], [.45, .3, .24, .42], [.8, .62, .2, .38]].forEach(([x, y, rr, hh]) => isoCyl(c, v, w * x, d * y, fz, r * rr, h * hh * .55, base)); },
  lock: (c, v, w, d, z, h, base, t) => { // candado: cuerpo + arco + ojo de llave (autenticación)
    const y = d / 2 - .1, H = h * .62, bw = w * .8, x0 = w * .1;
    c.save(); c.strokeStyle = shade('#9AA4B2', -.2); c.lineWidth = Math.max(6, isoLayoutS * .14); c.lineCap = 'round'; c.beginPath();
    for (let k = 0; k <= 24; k++) { const a = Math.PI * k / 24, q = v(w / 2 + Math.cos(a) * bw * .3, y + .1, z + H + Math.sin(a) * h * .32 - .02); k ? c.lineTo(...q) : c.moveTo(...q); } c.stroke(); c.restore();
    isoBox(c, v, x0, y, z, bw, .26, H, base);
    const k1 = v(w / 2, y + .26, z + H * .62), k2 = v(w / 2, y + .26, z + H * .3); c.fillStyle = shade(base, -.6); c.beginPath(); c.arc(k1[0], k1[1], Math.max(4, isoLayoutS * .07), 0, 7); c.fill();
    c.lineWidth = Math.max(4, isoLayoutS * .05); c.strokeStyle = shade(base, -.6); c.beginPath(); c.moveTo(...k1); c.lineTo(...k2); c.stroke(); },
  gear: (c, v, w, d, z, h, base, t) => { const r = Math.min(w, d) / 2, H = .22, rot = t * .6; isoCyl(c, v, w / 2, d / 2, z, r * .82, H, base);
    for (let k = 0; k < 8; k++) { const a = rot + k * Math.PI / 4; c.save(); const cx = w / 2 + Math.cos(a) * r * .9, cy = d / 2 + Math.sin(a) * r * .9, s = r * .14; isoBox(c, v, cx - s, cy - s, z, 2 * s, 2 * s, H, base); c.restore(); }
    isoCyl(c, v, w / 2, d / 2, z + .01, r * .28, H + .02, shade(base, -.3)); }
};
let isoLayoutS = 1;
function drawIso(c, sc, t) {
  const L = isoLayout(sc); isoLayoutS = L.S; const B = sc.blocks || [], byId = {}; B.forEach((b, i) => { b._i = i; byId[b.id ?? i] = b; });
  const ta = b => b.t ?? (.3 + b._i * .35);
  const topC = b => { const w = b.w || 1, d = b.d || 1; return L.P(b.x + w / 2, b.y + d / 2, (b.z || 0) + (b.h || 1)); };
  const kfs = (sc.focus || []).map(f => { const b = f.id != null ? byId[f.id] : null; const p = b ? topC(b) : [W / 2, H / 2]; return { t: f.t ?? 0, d: f.d || 1, x: p[0], y: b ? p[1] + 60 * U : H / 2, z: f.z || (b ? 1.4 : 1) }; });
  const cam = camAt(kfs, t, { x: W / 2, y: H / 2, z: 1 + .03 * clamp(t / sc._dur) });
  background(c, { ...sc, bg: sc.bg || 'plain' }, t, cam); c.save(); applyCam(c, cam, t, sc);
  // piso isométrico
  const g = sc.grid || 10; c.strokeStyle = alpha(P.azul, S.theme === 'oscuro' ? .16 : .1); c.lineWidth = 1.2; c.beginPath();
  for (let k = -2; k <= g; k++) { let a = L.P(k, -2, 0), b = L.P(k, g, 0); c.moveTo(...a); c.lineTo(...b); a = L.P(-2, k, 0); b = L.P(g, k, 0); c.moveTo(...a); c.lineTo(...b); }
  c.stroke();
  // conexiones sobre el piso con paquetes de datos
  const linkLabels = [];
  (sc.links || []).forEach((l, i) => {
    const A = byId[l.from], Bb = byId[l.to]; if (!A || !Bb) return; const st = l.t ?? Math.max(ta(A), ta(Bb)) + .3, p = eio(lin(t, st, .7)); if (p <= 0) return;
    const a = L.P(A.x + (A.w || 1) / 2, A.y + (A.d || 1) / 2, 0), b = L.P(Bb.x + (Bb.w || 1) / 2, Bb.y + (Bb.d || 1) / 2, 0);
    const e = [lerp(a[0], b[0], p), lerp(a[1], b[1], p)], col = COL(l.color || 'azul');
    c.strokeStyle = col; c.lineWidth = 5 * U; c.setLineDash([16 * U, 12 * U]); c.lineDashOffset = -t * 60; c.beginPath(); c.moveTo(...a); c.lineTo(...e); c.stroke(); c.setLineDash([]);
    if (p >= 1) for (let k = 0; k < (l.packets ?? 2); k++) { const q = ((t - st) * (l.speed || .6) + k / (l.packets ?? 2)) % 1, px = lerp(a[0], b[0], q), py = lerp(a[1], b[1], q);
      c.fillStyle = col; shadow(c, true, 14, 0, alpha(col === P.ambarT ? P.ambar : col, .8)); c.beginPath(); c.arc(px, py, 9 * U, 0, 7); c.fill(); shadow(c, false); }
    if (l.label && p >= 1) linkLabels.push([l.label, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 20 * U, st + .5, l.color || 'azul']);
  });
  // bloques, del fondo al frente
  [...B].sort((m, n) => (m.x + m.y + (m.z || 0)) - (n.x + n.y + (n.z || 0))).forEach(b => {
    const p = lin(t, ta(b), .6); if (p <= 0) return;
    const w = b.w || 1, d = b.d || 1, z = (b.z || 0) + (1 - eo(p)) * 2.5, h = (b.h || 1) * eback(p), col = b.color ? COL(b.color) : [P.azul, P.violeta, P.verde, P.ambar, P.coral][b._i % 5];
    const base = col.startsWith('#') ? col : P.azul, foc = (sc.focus || []).some(f => f.id === (b.id ?? b._i) && t >= (f.t ?? 0) && t < (f.t ?? 0) + (f.hold || 2.5));
    const v = (x, y, zz) => L.P(b.x + x, b.y + y, zz);
    c.save(); c.globalAlpha = clamp(p * 2);
    shadow(c, true, 40, 18, 'rgba(15,23,42,.22)');
    if (b.shape && ISO_SHAPES[b.shape]) { b._t0 = ta(b); shadow(c, false); { const q = v(w / 2, d / 2, 0), R = Math.max(w, d) * L.S * .55; const g = c.createRadialGradient(q[0], q[1], 0, q[0], q[1], R); g.addColorStop(0, 'rgba(15,23,42,.18)'); g.addColorStop(1, 'rgba(15,23,42,0)'); c.save(); c.translate(q[0], q[1]); c.scale(1, .55); c.translate(-q[0], -q[1]); c.fillStyle = g; c.beginPath(); c.arc(q[0], q[1], R, 0, 7); c.fill(); c.restore(); } const sv = (x, y, zz) => v(x, y, zz); ISO_SHAPES[b.shape](c, sv, w, d, z, h, base, t, b); shadow(c, false); }
    else { // bloque: cara izquierda (frente-izq), derecha y techo
    const faces = [[[0, d, z], [w, d, z], [w, d, z + h], [0, d, z + h], -.18], [[w, 0, z], [w, d, z], [w, d, z + h], [w, 0, z + h], -.36], [[0, 0, z + h], [w, 0, z + h], [w, d, z + h], [0, d, z + h], .25]];
    faces.forEach(([a1, a2, a3, a4, k], fi) => { c.beginPath(); [a1, a2, a3, a4].forEach((q, j) => { const r = v(...q); j ? c.lineTo(...r) : c.moveTo(...r); }); c.closePath(); c.fillStyle = shade(base, k); c.fill(); if (fi === 0) shadow(c, false); c.strokeStyle = shade(base, -.45); c.lineWidth = 1.5; c.stroke(); }); }
    if (foc && !b.shape) { c.strokeStyle = P.ambar; c.lineWidth = 5 * U; c.beginPath(); [[0, 0], [w, 0], [w, d], [0, d]].forEach(([x, y], j) => { const r = v(x, y, z + h); j ? c.lineTo(...r) : c.moveTo(...r); }); c.closePath(); c.stroke(); }
    if (b.icon) { const r = v(w / 2, d / 2, z + h); c.font = font(800, (b.iconSize || 44) * U); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = shade(base, -.5); c.save(); c.translate(...r); c.scale(1, .58); c.rotate(Math.PI / 4); c.rotate(-Math.PI / 4); c.fillText(b.icon, 0, 0); c.restore(); }
    c.restore();
    if (b.label) { const r = v(w / 2, d / 2, z + h); const lp = eio(lin(t, ta(b) + .3, .5)); if (lp > 0) {
      // anotación técnica: línea guía vertical desde el techo del bloque + texto mono arriba (sin pastilla)
      const top = r[1] - (b.lead || 90) * U, col = foc ? P.azul : (DARKBG ? '#E2E8F0' : P.ink);
      c.save(); c.strokeStyle = col; c.lineWidth = 1.4 * U; c.beginPath(); c.moveTo(r[0], r[1]); c.lineTo(r[0], lerp(r[1], top, lp)); c.lineTo(r[0] + 18 * U * lp, lerp(r[1], top, lp)); c.stroke();
      c.fillStyle = col; c.beginPath(); c.arc(r[0], r[1], 3 * U, 0, 7); c.fill();
      if (lp > .7) { const q = eo((lp - .7) / .3); type(c, 700, (b.size || 26) * U, SANS); c.globalAlpha = q; c.textBaseline = 'middle'; c.fillText(b.label, r[0] + 26 * U, top);
        if (b.sub) { type(c, 400, 16 * U, LABEL, .1); c.fillStyle = DARKBG ? '#94A3B8' : P.sub; c.fillText(b.sub.toUpperCase(), r[0] + 26 * U, top + 28 * U); } }
      c.restore(); c.letterSpacing = '0px'; } }
  });
  linkLabels.forEach(([tx, x, y, t0, col]) => pill(c, tx, x, y, t, t0, { align: 'center', color: col, size: 17 * U, rule: 0 }));
  c.restore();
  if (sc.title && !NOBG && S.art !== 'acuarela') { const g = c.createLinearGradient(0, 0, 0, H * .26), b0 = DARKBG ? '#0B1020' : P.bg0; g.addColorStop(0, alpha(b0, .96)); g.addColorStop(.7, alpha(b0, .85)); g.addColorStop(1, alpha(b0, 0)); c.fillStyle = g; c.fillRect(0, 0, W, H * .26); }
  if (sc.title) { const x0 = (VERT ? 90 : 150) * U; if (sc.kicker) pill(c, sc.kicker, x0, (VERT ? H * .08 : H * .07), t, 0); richText(c, sc.title, x0, VERT ? H * .14 : H * .15, t, { size: (VERT ? 60 : 56) * U, maxW: W * .7, t0: .05 }); }
}
DRAW.iso = drawIso;
