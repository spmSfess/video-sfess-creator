/** @componente clocks
 *  @tipo escena
 *  @que Comparador de relojes: dos esferas técnicas lado a lado (p. ej. Tierra vs. satélite) con aguja que barre, contador digital de la diferencia acumulada (µs, ns…) y cuña que muestra el adelanto o atraso (exagerado para que se vea). Las fases cambian al ritmo de la voz: cada una tiene su valor final, su etiqueta y su color.
 *  @cuando Dilatación del tiempo, relojes desincronizados, latencias, cualquier "este tiempo vs. aquel tiempo".
 *  @ejemplo {"type":"clocks","title":"El tiempo *no* pasa igual","left":"Reloj en tierra","right":"Reloj en el satélite","unit":"µs","phases":[{"at":"especial","value":-7,"label":"Velocidad · relatividad especial","color":"coral"},{"at":"general","value":45,"label":"Gravedad · relatividad general","color":"verde"},{"at":"cuenta","value":38,"label":"Neto por día","color":"azul"}]}
 */
function dial(c, x, y, r, ang, ghost, col, label, t, ta) {
  const a = eo(lin(t, ta, .6)); if (a <= 0) return; c.save(); c.globalAlpha = a;
  c.fillStyle = S.theme === 'oscuro' ? '#121A30' : '#FFFFFF'; shadow(c, true, 40, 14, 'rgba(15,23,42,.14)'); c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); shadow(c, false);
  c.strokeStyle = alpha(P.ink, .7); c.lineWidth = 1.6 * U; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke();
  c.strokeStyle = alpha(P.ink, .25); c.beginPath(); c.arc(x, y, r * .78, 0, 7); c.stroke();
  for (let i = 0; i < 60; i++) { const th = i / 60 * Math.PI * 2, L = i % 5 ? .05 : .11; c.strokeStyle = alpha(P.ink, i % 5 ? .35 : .8); c.lineWidth = (i % 5 ? 1 : 2) * U;
    c.beginPath(); c.moveTo(x + Math.sin(th) * r * (.95 - L), y - Math.cos(th) * r * (.95 - L)); c.lineTo(x + Math.sin(th) * r * .95, y - Math.cos(th) * r * .95); c.stroke(); }
  if (ghost != null && Math.abs(ghost - ang) > .002) { // cuña: diferencia respecto al otro reloj
    c.fillStyle = alpha(col, .18); c.beginPath(); c.moveTo(x, y); c.arc(x, y, r * .82, ghost - Math.PI / 2, ang - Math.PI / 2, ang < ghost); c.closePath(); c.fill();
    c.strokeStyle = alpha(P.ink, .35); c.setLineDash([5 * U, 5 * U]); c.lineWidth = 1.5 * U; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sin(ghost) * r * .82, y - Math.cos(ghost) * r * .82); c.stroke(); c.setLineDash([]); }
  c.strokeStyle = ghost != null ? col : P.ink; c.lineWidth = 3.2 * U; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - Math.sin(ang) * r * .12, y + Math.cos(ang) * r * .12); c.lineTo(x + Math.sin(ang) * r * .82, y - Math.cos(ang) * r * .82); c.stroke();
  c.fillStyle = P.ink; c.beginPath(); c.arc(x, y, 6 * U, 0, 7); c.fill(); c.restore();
  pill(c, label, x, y + r + 34 * U, t, ta + .2, { align: 'center', rule: 0, size: 18 * U, color: 'ink' });
}
function drawClocks(c, sc, t) {
  const cam = sceneCam(sc, t, { x: W / 2, y: H / 2, z: 1 }); background(c, { ...sc, bg: sc.bg || '2d' }, t, cam); c.save(); applyCam(c, cam, t, sc);
  const ph = (sc.phases || []).map(p => ({ ...p, t: p.t ?? 0 })); let cur = null, prev = null; ph.forEach(p => { if (t >= p.t) { prev = cur; cur = p; } });
  const r = (VERT ? 200 : 175) * U, gap = VERT ? 0 : W * .17, lx = VERT ? W / 2 : W / 2 - gap, rx = VERT ? W / 2 : W / 2 + gap, ly = VERT ? H * .32 : H * .44, ry = VERT ? H * .62 : H * .44;
  // valor acumulado de la fase actual: crece de 0 al valor final como en un día acelerado
  const val = cur ? lerp(0, cur.value, eio(lin(t, cur.t + .3, cur.grow || 2.2))) : 0, col = cur ? COL(cur.color || 'azul') : P.azul;
  const base = t * (sc.speed ?? 1.2), ex = (sc.exaggerate ?? .012);  // la cuña se exagera para que se vea
  dial(c, lx, ly, r, base, null, P.ink, sc.left || 'Reloj A', t, .1);
  dial(c, rx, ry, r, base + val * ex, base, col, sc.right || 'Reloj B', t, .3);
  // contador y etiqueta de fase
  if (cur) { const cx = VERT ? W * .5 : W / 2, cy = VERT ? H * .47 : H * .745, q = eo(lin(t, cur.t, .4));
    c.save(); c.globalAlpha = q; type(c, 700, (VERT ? 92 : 104) * U, SANS); c.textAlign = 'center'; c.fillStyle = col;
    const s = (val >= 0 ? '+' : '−') + Math.abs(val).toFixed(sc.decimals ?? 0) + ' ' + (sc.unit || 'µs'); c.fillText(s, cx, cy + 30 * U); c.restore(); c.letterSpacing = '0px';
    pill(c, cur.label || '', cx, cy + 66 * U, t, cur.t + .1, { align: 'center', rule: 0, size: 18 * U, color: cur.color || 'azul' });
    if (!VERT) { const k = eio(lin(t, cur.t + .2, .6)); c.save(); c.strokeStyle = alpha(P.ink, .35); c.lineWidth = 1.2 * U; c.setLineDash([4 * U, 6 * U]); c.beginPath(); c.moveTo(lx + r + 20 * U, ly); c.lineTo(lerp(lx + r + 20 * U, rx - r - 20 * U, k), ly); c.stroke(); c.restore(); } }
  if (sc.footer) pill(c, sc.footer, W - 150 * U, H * .07, t, .8, { align: 'right', size: 15 * U, rule: 0 });
  c.restore();
  const x0 = (VERT ? 90 : 150) * U; if (sc.kicker) pill(c, sc.kicker, x0, H * .07, t, 0);
  if (sc.title && !VERT) richText(c, sc.title, x0, H * .15, t, { size: 46 * U, maxW: W * .34, t0: .05 });
}
DRAW.clocks = drawClocks;
