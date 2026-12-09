/** @componente chart
 *  @tipo escena
 *  @que Gráfica animada estilo Recharts: barras redondeadas que crecen, líneas suaves que se trazan con puntos, o áreas con degradado; ejes y guías finas, valores sobre cada dato, una barra o punto resaltado con globo de dato, y fuente abajo. Cada dato puede entrar cuando la voz lo dice.
 *  @cuando Comparar cifras (precios, planes, crecimiento, encuestas) o mostrar una tendencia en el tiempo. Datos siempre reales y con "source".
 *  @ejemplo {"type":"chart","kind":"bar","title":"Precio por *mes*","unit":"USD","data":[{"label":"Básico","value":0,"at":"cero"},{"label":"Pro","value":20,"at":"veinte"},{"label":"Pro Plus","value":45,"at":"cuarenta"}],"highlight":{"index":0,"at":"gratis","note":"$0, sin límite de tiempo"},"source":"aws.amazon.com/amplify/pricing"}
 */
function drawChart(c, sc, t) {
  background(c, { ...sc, bg: sc.bg || 'plain' }, t, null);
  const dark = S.theme === 'oscuro', ink = dark ? '#F1F5F9' : P.ink, sub = dark ? '#94A3B8' : P.sub, grid = dark ? 'rgba(255,255,255,.08)' : 'rgba(15,23,42,.08)';
  const x0 = (VERT ? 90 : 200) * U, x1 = W - (VERT ? 90 : 200) * U, y0 = VERT ? H * .3 : H * .3, y1 = VERT ? H * .72 : H * .8;
  if (sc.title) richText(c, sc.title, VERT ? 90 * U : 150 * U, VERT ? H * .14 : H * .15, t, { size: (VERT ? 60 : 56) * U, maxW: W * .8, t0: .05 });
  const D = sc.data || [], n = D.length || 1, max = sc.max ?? Math.max(1, ...D.map(d => d.value)) * 1.15;
  const ta = (d, i) => d.t ?? (.4 + i * .3), Y = v => y1 - (y1 - y0) * (v / max);
  // guías y eje
  type(c, 500, 16 * U, LABEL, .06); c.fillStyle = sub; c.textAlign = 'right'; c.textBaseline = 'middle';
  const raw = max / 1.15 / 4, mag = Math.pow(10, Math.floor(Math.log10(raw || 1))), step = [1, 2, 2.5, 5, 10].map(m => m * mag).find(q => q >= raw) || raw;
  for (let k = 0; k * step <= max; k++) { const v = k * step, y = Y(v), a = eo(lin(t, .2 + k * .05, .5)); c.globalAlpha = a; c.strokeStyle = grid; c.lineWidth = 1; c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke();
    c.fillText((sc.prefix || '') + (+v.toFixed(2)) + (sc.suffix || ''), x0 - 14 * U, y); }
  c.globalAlpha = 1; c.letterSpacing = '0px';
  const bw = (x1 - x0) / n, hl = sc.highlight, hp = hl ? eo(lin(t, hl.t ?? 2, .5)) : 0;
  const pts = D.map((d, i) => { const p = eo(lin(t, ta(d, i), .9)); return { x: x0 + bw * (i + .5), y: Y(d.value * p), p, d, i }; });
  if ((sc.kind || 'bar') === 'bar') {
    pts.forEach(({ x, y, p, d, i }) => { if (p <= 0) return; const w = Math.min(bw * .56, 150 * U), col = COL(d.color || sc.color || 'azul'), isH = hl && hl.index === i;
      c.save(); c.globalAlpha = hl && !isH ? 1 - hp * .55 : 1; const g = c.createLinearGradient(0, y, 0, y1); g.addColorStop(0, col); g.addColorStop(1, alpha(col, .7)); c.fillStyle = g;
      const h = Math.max(4 * U, y1 - y); rrect(c, x - w / 2, y1 - h, w, h, Math.min(14 * U, w / 2)); c.fill(); c.restore(); });
  } else {
    const col = COL(sc.color || 'azul'), vis = pts.filter(q => q.p > 0); if (vis.length) {
      const path = () => { c.beginPath(); vis.forEach((q, j) => { if (!j) { c.moveTo(q.x, q.y); return; } const a = vis[j - 1], mx = (a.x + q.x) / 2; c.bezierCurveTo(mx, a.y, mx, q.y, q.x, q.y); }); };
      if (sc.kind === 'area') { path(); c.lineTo(vis[vis.length - 1].x, y1); c.lineTo(vis[0].x, y1); c.closePath(); const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, alpha(col, .35)); g.addColorStop(1, alpha(col, 0)); c.fillStyle = g; c.fill(); }
      path(); c.strokeStyle = col; c.lineWidth = 5 * U; c.lineJoin = 'round'; c.stroke();
      vis.forEach(q => { c.fillStyle = dark ? '#0B1020' : '#FFFFFF'; c.beginPath(); c.arc(q.x, q.y, 9 * U, 0, 7); c.fill(); c.strokeStyle = col; c.lineWidth = 4 * U; c.stroke(); }); }
  }
  // etiquetas y valores
  pts.forEach(({ x, y, p, d }) => { if (p <= 0) return; type(c, 600, 22 * U, SANS); c.fillStyle = sub; c.textAlign = 'center'; c.textBaseline = 'top'; c.fillText(d.label, x, y1 + 16 * U);
    type(c, 800, 30 * U, SANS); c.fillStyle = ink; c.textBaseline = 'bottom'; c.globalAlpha = eo((p - .5) * 2); c.fillText((sc.prefix || '') + (d.display ?? d.value) + (sc.suffix || ''), x, y - 12 * U); c.globalAlpha = 1; });
  // globo de dato resaltado
  if (hl && hp > 0 && pts[hl.index]) { const q = pts[hl.index]; type(c, 700, 24 * U, SANS); const tw = c.measureText(hl.note || '').width, bx = Math.min(W - tw - 80 * U, q.x + 40 * U), by = q.y - 90 * U;
    c.save(); c.globalAlpha = hp; shadow(c, true, 30, 10); rrect(c, bx, by, tw + 40 * U, 56 * U, 14 * U); c.fillStyle = dark ? '#F8FAFC' : '#0F172A'; c.fill(); shadow(c, false);
    c.fillStyle = dark ? '#0F172A' : '#FFFFFF'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(hl.note || '', bx + 20 * U, by + 29 * U); c.restore(); }
  if (sc.source) { type(c, 500, 15 * U, LABEL, .12); c.fillStyle = sub; c.textAlign = 'right'; c.textBaseline = 'alphabetic'; c.fillText(('Fuente · ' + sc.source).toUpperCase(), x1, y1 + 80 * U); c.letterSpacing = '0px'; }
}
DRAW.chart = drawChart;
