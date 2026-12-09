/** @componente circuit
 *  @tipo escena
 *  @que Diagrama de conexiones con piezas REALES (Raspberry Pi, servo, motor, LiPo, regulador, driver… de Fritzing) sobre plano azul con cuadrícula. Cables curvos del color correcto con conectores en las puntas que se tienden al nombrarse; corriente que fluye por el cable ("flow"); pico de corriente como rayo eléctrico ("spike"); etiquetas de voltaje con línea guía ("labels"); círculos a mano para señalar ("marks"); brillo en el contorno de una pieza ("glow"); cámara que se acerca a una pieza o a un pin. Piezas que no existan en la librería: "kind":"box" (módulo realista con nombre y pines propios).
 *  @cuando Electrónica, robótica, IoT, Raspberry Pi o Arduino: cómo se conecta todo, de dónde sale cada voltaje, qué pasa cuando algo falla. Baja piezas con scripts/pieza.py.
 *  @ejemplo {"type":"circuit","title":"La *alimentación*","parts":[{"id":"bat","pieza":"lipo","x":0.25,"y":0.3,"w":0.18,"at":"batería"},{"id":"reg","pieza":"regulador-lm2596","x":0.5,"y":0.45,"w":0.2,"at":"regulador"},{"id":"pi","pieza":"raspberry-pi-zero","x":0.75,"y":0.7,"w":0.32,"at":"Raspberry"},{"id":"esc","kind":"box","name":"ESC 25A","color":"#D6264A","x":0.2,"y":0.72,"w":0.16,"h":0.12,"pins":{"BAT+":[0.1,0.2],"BAT-":[0.1,0.4],"SIG":[0.95,0.5]},"at":"variador"}],"wires":[{"from":"bat:+","to":"reg:IN+","color":"red","at":"regulador","flow":{"at":"corriente"}},{"from":"reg:OUT+","to":"pi:5V","color":"red","at":"cinco"},{"from":"reg:OUT-","to":"pi:GND","color":"black","at":"cinco"}],"labels":[{"at":"tres","to":"pi:3V3","text":"3,3 V"}],"marks":[{"at":"problema","on":"esc","color":"#FF2D78"}],"spikes":[{"at":"golpe","wire":0,"d":2}],"cam":[{"at":"Raspberry","focus":"pi","z":1.5},{"at":"todo","focus":null}]}
 */
const WIRE = { red: '#E0283C', black: '#1B1D22', white: '#F2F2F2', yellow: '#F2C230', orange: '#F08A24', green: '#2FA84F', blue: '#2F6FE0', brown: '#7A4A2A', purple: '#8E5BD8', gray: '#8A9099' };
function cParts(sc) {
  const M = {}; (sc.parts || []).forEach((p, i) => {
    const w = (p.w || .2) * W, asp = p.kind === 'box' ? (p.w * W) / ((p.h || .12) * H) : (p.aspect || 1.5), h = p.kind === 'box' ? (p.h || .12) * H : w / asp;
    M[p.id] = { ...p, i, cx: (p.x ?? .5) * W, cy: (p.y ?? .5) * H, pw: w, ph: h, rot: (p.rot || 0) * Math.PI / 180 };
  }); return M;
}
function cPin(M, ref) { // "id:pin" ya resuelto por build.py a {part, px, py}
  if (!ref) return null; const p = M[ref.part]; if (!p) return null;
  const lx = (ref.px - .5) * p.pw, ly = (ref.py - .5) * p.ph, c = Math.cos(p.rot), s = Math.sin(p.rot);
  return [p.cx + lx * c - ly * s, p.cy + lx * s + ly * c];
}
function wirePath(A, B, w) { // curva natural con caída, o pasando por "via"
  const pts = [A, ...(w.via || []).map(v => [v[0] * W, v[1] * H]), B], out = [];
  for (let k = 0; k < pts.length - 1; k++) { const [x0, y0] = pts[k], [x1, y1] = pts[k + 1], d = Math.hypot(x1 - x0, y1 - y0), sag = (w.sag ?? .18) * d;
    for (let i = 0; i <= 24; i++) { const u = i / 24, mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + sag; out.push([(1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * mx + u * u * x1, (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * my + u * u * y1]); } }
  return out;
}
function strokePts(c, pts, upto) { const n = Math.max(1, Math.floor((pts.length - 1) * upto)); c.beginPath(); c.moveTo(...pts[0]); for (let i = 1; i <= n; i++) c.lineTo(...pts[i]); }
function drawBox(c, p, t) { // módulo genérico realista: carcasa, disipador, etiqueta, borde
  const w = p.pw, h = p.ph, col = p.color || '#C8203F';
  shadow(c, true, 30, 12, 'rgba(0,0,0,.45)'); rrect(c, -w / 2, -h / 2, w, h, 10 * U); const g = c.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, shade(col, .18)); g.addColorStop(1, shade(col, -.25)); c.fillStyle = g; c.fill(); shadow(c, false);
  c.strokeStyle = shade(col, -.45); c.lineWidth = 2; c.stroke();
  c.fillStyle = shade(col, -.12); for (let k = 0; k < 6; k++) { rrect(c, -w / 2 + w * .08 + k * w * .11, -h / 2 + h * .1, w * .07, h * .5, 4 * U); c.fill(); }
  c.fillStyle = 'rgba(255,255,255,.18)'; rrect(c, -w / 2 + 4 * U, -h / 2 + 4 * U, w - 8 * U, h * .14, 6 * U); c.fill();
  type(c, 800, Math.min(h * .22, 30 * U), SANS); c.fillStyle = '#FFFFFF'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(p.name || '', 0, h * .3, w * .9);
}
function drawCircuit(c, sc, t) {
  const M = cParts(sc), dark = sc.light ? false : true;
  // plano azul con cuadrícula
  if (!NOBG) { const g = c.createRadialGradient(W * .5, H * .45, 0, W * .5, H * .5, W * .75); g.addColorStop(0, sc.bg1 || '#173E86'); g.addColorStop(1, sc.bg2 || '#0A1D45'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
  // cámara
  const kf = (sc.cam || []).map(k => { const p = k.focus ? (k.focus.includes && k.focus.includes(':') ? null : M[k.focus]) : null, pin = k.focusPin ? cPin(M, k.focusPin) : null;
    return { t: k.t ?? 0, d: k.d || 1.2, x: pin ? pin[0] : p ? p.cx : W / 2, y: pin ? pin[1] : p ? p.cy : H / 2, z: k.z || (p || pin ? 1.5 : 1) }; });
  const cam = camAt(kf, t, { x: W / 2, y: H / 2, z: 1 + .03 * clamp(t / (sc._dur || 10)) });
  c.save(); applyCam(c, cam, t, sc);
  c.strokeStyle = 'rgba(140,190,255,.10)'; c.lineWidth = 1; const st = 40 * U;
  for (let x = -W; x < 2 * W; x += st) { c.beginPath(); c.moveTo(x, -H); c.lineTo(x, 2 * H); c.stroke(); } for (let y = -H; y < 2 * H; y += st) { c.beginPath(); c.moveTo(-W, y); c.lineTo(2 * W, y); c.stroke(); }
  // piezas
  Object.values(M).sort((a, b) => (a.z || 0) - (b.z || 0)).forEach(p => {
    const a = eo(lin(t, p.t ?? (.2 + p.i * .25), .6)); if (a <= 0) return;
    c.save(); c.globalAlpha = a; c.translate(p.cx, p.cy + (1 - a) * 30 * U); c.rotate(p.rot);
    const gl = p.glow ? eo(lin(t, p.glow.t ?? 0, .5)) * (1 - (p.glow.d ? eio(lin(t, (p.glow.t ?? 0) + p.glow.d, .5)) : 0)) : 0;
    if (gl > 0) { c.save(); c.shadowColor = p.glow.color || '#7FF6FF'; c.shadowBlur = 40 * U * gl; c.fillStyle = 'rgba(0,0,0,0)'; c.strokeStyle = alpha(p.glow.color || '#7FF6FF', .9 * gl); c.lineWidth = 6 * U; rrect(c, -p.pw / 2 - 6 * U, -p.ph / 2 - 6 * U, p.pw + 12 * U, p.ph + 12 * U, 14 * U); c.stroke(); c.restore(); }
    if (p.kind === 'box') drawBox(c, p, t);
    else if (IMG[p.img]) { shadow(c, true, 34, 14, 'rgba(0,0,0,.5)'); c.drawImage(IMG[p.img], -p.pw / 2, -p.ph / 2, p.pw, p.ph); shadow(c, false); }
    c.restore();
    if (p.label && a > .5) { DARKBG = true; pill(c, p.label, p.cx, p.cy + p.ph / 2 + 18 * U, t, (p.t ?? 0) + .4, { align: 'center', size: 16 * U, color: '#BFD7FF', rule: 0 }); DARKBG = false; }
  });
  // cables
  const WP = (sc.wires || []).map((w, i) => { const A = cPin(M, w._from), B = cPin(M, w._to); return A && B ? { w, i, pts: wirePath(A, B, w) } : null; });
  WP.forEach(o => { if (!o) return; const { w, pts } = o, p = eio(lin(t, w.t ?? (1 + o.i * .3), w.d || .9)); if (p <= 0) return;
    const col = WIRE[w.color] || w.color || WIRE.red, lw = (w.thick || 7) * U;
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    strokePts(c, pts, p); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = lw + 4 * U; c.stroke();
    strokePts(c, pts, p); c.strokeStyle = col; c.lineWidth = lw; c.stroke();
    strokePts(c, pts, p); c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = lw * .3; c.translate(-lw * .15, -lw * .15); c.stroke(); c.restore();
    // conectores (cabezas dupont) en las puntas
    [[pts[0], pts[1]], p >= 1 ? [pts[pts.length - 1], pts[pts.length - 2]] : null].forEach(e => { if (!e) return; const [q, r] = e, ang = Math.atan2(q[1] - r[1], q[0] - r[0]);
      c.save(); c.translate(...q); c.rotate(ang); rrect(c, -22 * U, -7 * U, 22 * U, 14 * U, 3 * U); c.fillStyle = '#16181D'; c.fill(); c.fillStyle = '#C9CED6'; c.fillRect(-3 * U, -3 * U, 5 * U, 6 * U); c.restore(); });
    // corriente que fluye
    const fl = w.flow; if (fl && p >= 1 && t >= (fl.t ?? 0)) { const fp = eo(lin(t, fl.t ?? 0, .4)), sp = fl.speed || 1; c.save(); c.globalAlpha = fp;
      for (let k = 0; k < 3; k++) { const u = ((t - (fl.t ?? 0)) * .45 * sp + k / 3) % 1, idx = Math.floor(u * (pts.length - 1)), q = pts[idx];
        const g = c.createRadialGradient(q[0], q[1], 0, q[0], q[1], 22 * U); g.addColorStop(0, alpha(fl.color || '#FFF7A8', .95)); g.addColorStop(1, alpha(fl.color || '#FFF7A8', 0)); c.fillStyle = g; c.beginPath(); c.arc(q[0], q[1], 22 * U, 0, 7); c.fill(); }
      c.restore(); }
  });
  // picos de corriente: el cable se vuelve un rayo brillante
  (sc.spikes || []).forEach(s => { const o = WP[s.wire]; if (!o) return; const t0 = s.t ?? 0, d = s.d || 1.5; if (t < t0 || t > t0 + d) return;
    const e = Math.sin(Math.PI * clamp((t - t0) / d)), jit = 16 * U * e, seed = Math.floor(t * 24);
    c.save(); c.lineCap = 'round'; c.shadowColor = '#9FF4FF'; c.shadowBlur = 40 * U * e;
    [[10, 'rgba(160,240,255,.55)'], [4, '#FFFFFF']].forEach(([lw, col]) => { c.beginPath(); o.pts.forEach((q, i) => { const n = (hash(i * 13.1 + seed) - .5) * jit * (i % 2 ? 1 : -1); i ? c.lineTo(q[0] + n, q[1] - n) : c.moveTo(q[0], q[1]); }); c.strokeStyle = col; c.lineWidth = lw * U; c.stroke(); });
    c.restore(); });
  // círculos a mano
  (sc.marks || []).forEach(m => { const p = eio(lin(t, m.t ?? 0, .8)); if (p <= 0) return; const P = m.on && m.on.includes && !m.on.includes(':') ? M[m.on] : null, pin = m._on ? cPin(M, m._on) : null;
    const cx = pin ? pin[0] : P ? P.cx : W / 2, cy = pin ? pin[1] : P ? P.cy : H / 2, rx = pin ? 40 * U : P ? P.pw * .62 : 100 * U, ry = pin ? 30 * U : P ? P.ph * .72 : 70 * U;
    c.save(); c.strokeStyle = m.color || '#FF2D78'; c.lineWidth = 6 * U; c.lineCap = 'round'; c.shadowColor = alpha(m.color || '#FF2D78', .6); c.shadowBlur = 12 * U; c.beginPath();
    for (let i = 0; i <= 64 * p * 1.08; i++) { const a = -2.2 + i / 64 * Math.PI * 2, wob = 1 + Math.sin(i * .7 + (m.seed || 1)) * .025 + (i / 64) * .05; c[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * rx * wob, cy + Math.sin(a) * ry * wob); }
    c.stroke(); c.restore(); });
  // etiquetas con línea guía (p. ej. "3,3 V")
  (sc.labels || []).forEach(l => { const p = eo(lin(t, l.t ?? 0, .6)); if (p <= 0) return; const P0 = l._to ? cPin(M, l._to) : M[l.to] ? [M[l.to].cx, M[l.to].cy - M[l.to].ph / 2] : null; if (!P0) return;
    const ex = P0[0] + (l.dx ?? 120) * U, ey = P0[1] + (l.dy ?? -110) * U, len = (l.len ?? 160) * U;
    c.save(); c.strokeStyle = '#FFFFFF'; c.lineWidth = 3 * U; c.beginPath(); c.moveTo(...P0); c.lineTo(lerp(P0[0], ex, Math.min(1, p * 1.5)), lerp(P0[1], ey, Math.min(1, p * 1.5))); if (p > .66) c.lineTo(ex + len * (p - .66) / .34, ey); c.stroke();
    if (p > .7) { type(c, 800, (l.size || 52) * U, '"BigSh", "Fred", sans-serif'); c.fillStyle = '#FFFFFF'; c.globalAlpha = eo((p - .7) / .3); c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 10; c.fillText(l.text || '', ex + 10 * U, ey - 12 * U); }
    c.restore(); });
  c.restore();
  if (sc.title) { DARKBG = true; richText(c, sc.title, (VERT ? 90 : 120) * U, VERT ? H * .1 : H * .11, t, { size: (VERT ? 54 : 50) * U, maxW: W * .6, t0: .05 }); DARKBG = false; }
  if ((sc.parts || []).some(p => p.pieza)) { type(c, 400, 12 * U, LABEL, .08); c.fillStyle = 'rgba(255,255,255,.4)'; c.textAlign = 'right'; c.textBaseline = 'bottom'; c.fillText('PIEZAS: FRITZING (CC BY-SA)', W - 24 * U, H - 16 * U); c.letterSpacing = '0px'; }
}
DRAW.circuit = drawCircuit;
