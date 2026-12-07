/** @componente iso
 *  @tipo escena
 *  @que Isométrico 3D: bloques (servicios, capas, módulos) que suben al nombrarse, conexiones con datos que fluyen, anotaciones técnicas con línea guía y cámara que enfoca cada pieza. Fondo limpio (sin shader).
 *  @cuando Explicar cómo funciona algo por dentro: arquitectura, flujo de datos, pipelines.
 *  @ejemplo {"type":"iso","title":"Las *3 piezas*","blocks":[{"id":"a","x":0,"y":0,"w":2,"d":2,"h":1.2,"label":"Recorrido","sub":"carpetas","at":"recorrido"}],"links":[{"from":"a","to":"b","label":"archivos"}],"focus":[{"at":"recorrido","id":"a"},{"at":"final","id":null}]}
 */
/* ---------- isométrico 3D: bloques (servicios, capas, piezas) con conexiones y datos que fluyen ---------- */
const ISO = { c: Math.cos(Math.PI / 6), s: Math.sin(Math.PI / 6) };
const isoP = (x, y, z) => [(x - y) * ISO.c, (x + y) * ISO.s - z];
function shade(h, k) { const [r, g, b] = rgb(h); const f = v => Math.round(clamp(k >= 0 ? v + (255 - v) * k : v * (1 + k), 0, 255)); return `rgb(${f(r)},${f(g)},${f(b)})`; }
function isoLayout(sc) {
  if (sc._iso) return sc._iso;
  const B = sc.blocks || []; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  B.forEach(b => { const w = b.w || 1, d = b.d || 1, h = b.h || 1, z = b.z || 0; [[0, 0], [w, 0], [0, d], [w, d]].forEach(([dx, dy]) => [z, z + h].forEach(zz => { const [px, py] = isoP(b.x + dx, b.y + dy, zz); x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py); })); });
  const S = Math.min(W * (VERT ? .78 : .56) / (x1 - x0 || 1), H * (VERT ? .42 : .5) / (y1 - y0 || 1)) * (sc.scale || 1);
  const ox = W / 2 - (x0 + x1) / 2 * S, oy = H * (VERT ? .5 : .56) - (y0 + y1) / 2 * S;
  return (sc._iso = { S, P: (x, y, z) => { const [px, py] = isoP(x, y, z); return [ox + px * S, oy + py * S]; } });
}
function drawIso(c, sc, t) {
  const L = isoLayout(sc), B = sc.blocks || [], byId = {}; B.forEach((b, i) => { b._i = i; byId[b.id ?? i] = b; });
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
    // cara izquierda (frente-izq), derecha y techo
    const faces = [[[0, d, z], [w, d, z], [w, d, z + h], [0, d, z + h], -.18], [[w, 0, z], [w, d, z], [w, d, z + h], [w, 0, z + h], -.36], [[0, 0, z + h], [w, 0, z + h], [w, d, z + h], [0, d, z + h], .25]];
    faces.forEach(([a1, a2, a3, a4, k], fi) => { c.beginPath(); [a1, a2, a3, a4].forEach((q, j) => { const r = v(...q); j ? c.lineTo(...r) : c.moveTo(...r); }); c.closePath(); c.fillStyle = shade(base, k); c.fill(); if (fi === 0) shadow(c, false); c.strokeStyle = shade(base, -.45); c.lineWidth = 1.5; c.stroke(); });
    if (foc) { c.strokeStyle = P.ambar; c.lineWidth = 5 * U; c.beginPath(); [[0, 0], [w, 0], [w, d], [0, d]].forEach(([x, y], j) => { const r = v(x, y, z + h); j ? c.lineTo(...r) : c.moveTo(...r); }); c.closePath(); c.stroke(); }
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
  if (sc.title) { const x0 = (VERT ? 90 : 150) * U; if (sc.kicker) pill(c, sc.kicker, x0, (VERT ? H * .08 : H * .07), t, 0); richText(c, sc.title, x0, VERT ? H * .14 : H * .15, t, { size: (VERT ? 60 : 56) * U, maxW: W * .7, t0: .05 }); }
}
DRAW.iso = drawIso;
