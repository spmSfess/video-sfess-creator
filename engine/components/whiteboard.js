/** @componente whiteboard
 *  @tipo escena
 *  @que Pizarra blanca realista (marco de aluminio, bandeja con plumones, brillo y restos de borrado). Escribe a mano letra por letra y dibuja flechas, líneas, círculos, cajas y subrayados con trazo de plumón; la cámara sigue la punta. Las formas pueden apuntar a un texto ya escrito: {"circle":"Ana"}.
 *  @cuando Videos educativos: explicar ideas, fórmulas, ejemplos paso a paso.
 *  @ejemplo {"type":"whiteboard","items":[{"write":"Patrón:","x":0.06,"y":0.08,"at":"escribes"},{"circle":"Ana","color":"rojo","at":"buscando"},{"arrow":[0.45,0.3,0.2,0.5],"color":"verde"}]}
 */
/* ---------- PIZARRA blanca (videos educativos) ----------
   Escribe a mano y dibuja con plumón al ritmo de la voz; la cámara sigue la punta del plumón (resorte).
   items: { write:"texto\nsegunda línea", x, y, size, color, at, cps }
          { arrow:[x1,y1,x2,y2] } { line:[x1,y1,x2,y2] } { circle:[cx,cy,rx,ry] } { box:[x,y,w,h] } { underline:[x1,y,x2] }
          (coordenadas 0–1 dentro de la pizarra; color: negro | azul | rojo | verde; "d" = duración del trazo) */
const MARKER = { negro: '#1F2328', azul: '#1F4FBF', rojo: '#C8322E', verde: '#1E7F4F' };
function wbRect() { const m = (VERT ? 40 : 70) * U; const bw = W - 2 * m, bh = VERT ? H * .62 : H - 2 * m - 40 * U; return { x: m, y: VERT ? H * .14 : m, w: bw, h: bh }; }
/* trazo "a mano": polilínea con temblor determinista */
function roughPts(kind, a, B, seed) {
  const P2 = (x, y) => [B.x + x * B.w, B.y + y * B.h], pts = [], j = (i, k) => (hash(seed * 31 + i * 7 + k) - .5) * 3.2 * U;
  if (kind === 'circle') { const [cx, cy, rx, ry] = a, n = 64; for (let i = 0; i <= n + 6; i++) { const th = -Math.PI * .6 + i / n * Math.PI * 2, r = 1 + Math.sin(i * .21 + seed) * .03; const p = P2(cx + Math.cos(th) * rx * r, cy + Math.sin(th) * ry * r); pts.push([p[0] + j(i, 1), p[1] + j(i, 2)]); } }
  else if (kind === 'box') { const [x, y, w, h] = a, c4 = [[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y + .01]]; for (let s = 0; s < 4; s++) for (let i = 0; i <= 16; i++) { const f = i / 16, p = P2(lerp(c4[s][0], c4[s + 1][0], f), lerp(c4[s][1], c4[s + 1][1], f)); pts.push([p[0] + j(s * 20 + i, 1), p[1] + j(s * 20 + i, 2)]); } }
  else { const [x1, y1, x2, y2] = kind === 'underline' ? [a[0], a[1], a[2], a[1]] : a, n = 24; for (let i = 0; i <= n; i++) { const f = i / n, p = P2(lerp(x1, x2, f), lerp(y1, y2, f)); const bow = Math.sin(f * Math.PI) * 4 * U * (hash(seed) - .5); pts.push([p[0] + j(i, 1) * .6, p[1] + j(i, 2) * .6 + bow]); } }
  return pts;
}
function polyLen(p) { let L = 0; for (let i = 1; i < p.length; i++) L += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return L; }
function drawPartial(c, p, f) { const L = polyLen(p) * f; let acc = 0, tip = p[0]; c.beginPath(); c.moveTo(...p[0]);
  for (let i = 1; i < p.length; i++) { const d = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (acc + d >= L) { const k = (L - acc) / d; tip = [lerp(p[i - 1][0], p[i][0], k), lerp(p[i - 1][1], p[i][1], k)]; c.lineTo(...tip); break; } c.lineTo(...p[i]); acc += d; tip = p[i]; }
  c.stroke(); return tip; }
function wbItems(sc) {
  if (sc._wb) return sc._wb; let tt = .3;
  return (sc._wb = (sc.items || []).map((it, i) => { const kind = ['write', 'arrow', 'line', 'circle', 'box', 'underline'].find(k => it[k] != null); const st = it.t ?? tt;
    const d = it.d ?? (kind === 'write' ? typeDur(it.write.replace(/\n/g, ' '), it.cps || 12) : kind === 'circle' ? .8 : kind === 'box' ? .9 : .5); tt = st + d + .25; return { ...it, kind, st, d, seed: i + 1 }; }));
}
/* forma apuntando a un TEXTO ya escrito: {"circle":"Ana"} / {"underline":"mundo"} / {"box":"[A-Z]+"} -> coordenadas calculadas */
function wbResolve(c, it, B, items) {
  if (it._res || typeof it[it.kind] !== 'string') return; const q = it[it.kind];
  for (const w of items) { if (w.kind !== 'write') continue; const size = (w.size || 64) * U; c.font = `400 ${size}px ${HAND}`;
    const lines = w.write.split('\n'); for (let k = 0; k < lines.length; k++) { const i = lines[k].indexOf(q); if (i < 0) continue;
      const x = B.x + w.x * B.w + c.measureText(lines[k].slice(0, i)).width, tw = c.measureText(q).width, base = B.y + w.y * B.h + k * size * 1.25 + size;
      const fx = v => (v - B.x) / B.w, fy = v => (v - B.y) / B.h, cy = base - size * .32;
      it[it.kind] = it.kind === 'circle' ? [fx(x + tw / 2), fy(cy), (tw / 2 + size * .35) / B.w, size * .62 / B.h]
        : it.kind === 'underline' ? [fx(x - size * .05), fy(base + size * .18), fx(x + tw + size * .05)]
        : [fx(x - size * .2), fy(base - size * .95), (tw + size * .4) / B.w, size * 1.25 / B.h];
      it._res = true; return; } }
  console.warn('pizarra: no encontré el texto', q);
}
/* estado de un elemento en el tiempo tt: devuelve la punta del plumón si se está dibujando */
function wbDraw(c, it, B, tt, draw) {
  if (it.kind !== 'write') wbResolve(c, it, B, B.items || []);
  const col = MARKER[it.color] || it.color || MARKER.negro; if (tt < it.st) return null; const p = clamp((tt - it.st) / it.d);
  if (it.kind === 'write') {
    const size = (it.size || 64) * U, lines = it.write.split('\n'), full = lines.join(' '), n = typedAt(full, tt - it.st, it.cps || 12); let left = n, tip = null;
    c.font = `400 ${size}px ${HAND}`; c.letterSpacing = '0px'; c.textBaseline = 'alphabetic'; c.fillStyle = col;
    lines.forEach((ln, k) => { const x = B.x + it.x * B.w, y = B.y + it.y * B.h + k * size * 1.25 + size; const m = Math.max(0, Math.min(ln.length, left)); left -= ln.length + 1;
      if (m <= 0) return; const part = ln.slice(0, m); if (draw) c.fillText(part, x, y); if (m < ln.length || (k === lines.length - 1 && p < 1)) tip = [x + c.measureText(part).width, y - size * .3 + Math.sin(tt * 30) * 2 * U]; });
    return p < 1 ? tip : null;
  }
  const pts = roughPts(it.kind === 'arrow' ? 'line' : it.kind, it[it.kind], B, it.seed);
  c.strokeStyle = col; c.lineWidth = (it.w || 6) * U; c.lineCap = 'round'; c.lineJoin = 'round';
  let tip; if (draw) tip = drawPartial(c, pts, eio(p)); else { const L = polyLen(pts) * eio(p); let acc = 0; tip = pts[0]; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (acc + d >= L) { tip = pts[i]; break; } acc += d; } }
  if (it.kind === 'arrow' && p >= 1 && draw) { const a = pts[pts.length - 3], b = pts[pts.length - 1], ang = Math.atan2(b[1] - a[1], b[0] - a[0]), hl = 26 * U;
    c.beginPath(); c.moveTo(b[0] - Math.cos(ang - .45) * hl, b[1] - Math.sin(ang - .45) * hl); c.lineTo(...b); c.lineTo(b[0] - Math.cos(ang + .45) * hl, b[1] - Math.sin(ang + .45) * hl); c.stroke(); }
  return p < 1 ? tip : null;
}
function drawWhiteboard(c, sc, t) {
  const B = wbRect(), items = wbItems(sc); B.items = items; const zt = sc.zoom || 1.45, ov = { x: W / 2, y: B.y + B.h / 2, z: 1 };
  const tipAt = tt => { for (const it of items) { if (tt >= it.st && tt <= it.st + it.d) { const tp = wbDraw(c, it, B, tt, false); if (tp) return tp; } } return null; };
  const cam = sc.follow === false ? ov : springCam(sc, 'wb', t, tt => { const tp = tipAt(tt); return tp ? { x: clamp(tp[0] + 60 * U, B.x + W / (2 * zt), B.x + B.w - W / (2 * zt)), y: tp[1], z: zt, w: 5 } : { ...ov, w: 3.5 }; });
  background(c, { ...sc, bg: 'plain' }, t, cam); c.save(); applyCam(c, cam, t, sc);
  // marco de aluminio + superficie + bandeja
  const f = 16 * U; shadow(c, true, 50, 18, 'rgba(15,23,42,.22)'); rrect(c, B.x - f, B.y - f, B.w + 2 * f, B.h + 2 * f, 10 * U); c.fillStyle = metal(c, B.x, B.y, B.w, B.h * .2, '#B8BEC7', '#EEF1F4'); c.fill(); shadow(c, false);
  const g = c.createLinearGradient(B.x, B.y, B.x + B.w, B.y + B.h); g.addColorStop(0, '#FFFFFF'); g.addColorStop(1, '#F3F5F8'); c.fillStyle = g; c.fillRect(B.x, B.y, B.w, B.h);
  // restos tenues de borrado (realismo)
  c.save(); c.globalAlpha = .045; c.strokeStyle = '#64748B'; c.lineWidth = 40 * U; c.lineCap = 'round';
  for (let i = 0; i < 4; i++) { const x = B.x + hash(i * 9 + 3) * B.w * .8, y = B.y + hash(i * 5 + 1) * B.h * .9; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + 120 * U, y - 30 * U, x + 220 * U, y + 30 * U, x + 340 * U, y); c.stroke(); } c.restore();
  const ty = B.y + B.h + f; c.fillStyle = metal(c, B.x, ty, B.w, 0, '#AEB5BF', '#E4E8EC'); c.fillRect(B.x + B.w * .25, ty, B.w * .5, 22 * U);
  Object.values(MARKER).forEach((mc, i) => { const mx = B.x + B.w * .3 + i * 120 * U; rrect(c, mx, ty - 6 * U, 96 * U, 16 * U, 8 * U); c.fillStyle = '#F1F3F6'; c.fill(); rrect(c, mx + 70 * U, ty - 7 * U, 30 * U, 18 * U, 8 * U); c.fillStyle = mc; c.fill(); });
  // contenido
  c.save(); c.beginPath(); c.rect(B.x, B.y, B.w, B.h); c.clip(); let tip = null, tipCol = MARKER.negro;
  items.forEach(it => { const tp = wbDraw(c, it, B, t, true); if (tp) { tip = tp; tipCol = MARKER[it.color] || it.color || MARKER.negro; } });
  // reflejo de luz en la superficie
  const rg = c.createLinearGradient(B.x, B.y, B.x + B.w * .6, B.y + B.h); rg.addColorStop(0, 'rgba(255,255,255,0)'); rg.addColorStop(.45, 'rgba(255,255,255,.35)'); rg.addColorStop(.55, 'rgba(255,255,255,0)'); c.fillStyle = rg; c.fillRect(B.x, B.y, B.w, B.h);
  c.restore();
  // plumón en la mano (solo mientras dibuja)
  if (tip) { c.save(); c.translate(tip[0], tip[1]); c.rotate(-.6); shadow(c, true, 14, 6, 'rgba(15,23,42,.3)');
    rrect(c, 4 * U, -9 * U, 150 * U, 18 * U, 8 * U); c.fillStyle = '#F4F6F8'; c.fill(); shadow(c, false); c.fillStyle = tipCol; rrect(c, 110 * U, -10 * U, 44 * U, 20 * U, 8 * U); c.fill();
    c.beginPath(); c.moveTo(0, 0); c.lineTo(6 * U, -6 * U); c.lineTo(6 * U, 6 * U); c.closePath(); c.fill(); c.restore(); }
  c.restore();
  if (sc.title) titleCard(c, sc, t);
}
DRAW.whiteboard = drawWhiteboard;
