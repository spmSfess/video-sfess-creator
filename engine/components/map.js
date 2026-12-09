/** @componente map
 *  @tipo escena
 *  @que Mapa vectorial del mundo estilo Mapbox (Natural Earth, proyección Natural Earth): océano, países con bordes finos, retícula tenue; cámara que vuela a un lugar (lon, lat, zoom); países resaltados que se pintan al nombrarse; marcadores con pulso y etiqueta; arcos animados entre dos puntos (rutas, envíos, latencia); leyenda opcional. Claro u oscuro según el look.
 *  @cuando Cuando el tema tiene geografía real: regiones de un servicio, dónde pasó algo, rutas, países con un dato. No lo fuerces si no hay lugares.
 *  @ejemplo {"type":"map","title":"Regiones de *AWS Amplify*","view":{"lon":-40,"lat":25,"zoom":1.3},"cam":[{"at":"Latinoamérica","lon":-75,"lat":10,"zoom":2.4}],"countries":[{"name":"Mexico","color":"coral","at":"Latinoamérica"}],"markers":[{"lon":-77.5,"lat":38.9,"label":"N. Virginia","at":"regiones"}],"arcs":[{"from":[-99.1,19.4],"to":[-77.5,38.9],"at":"cercana","label":"la más cercana"}]}
 */
/* proyección Natural Earth I (Šavrič et al.), en radianes -> unidades */
function natEarth(lon, lat) {
  const l = lon * Math.PI / 180, p = lat * Math.PI / 180, p2 = p * p, p4 = p2 * p2;
  return [l * (.8707 - .131979 * p2 + p4 * (-.013791 + p4 * (.003971 * p2 - .001529 * p4))), p * (1.007226 + p2 * (.015085 + p4 * (-.044475 + .028874 * p2 - .005916 * p4)))];
}
function mapCam(sc, t) {
  const v = sc.view || { lon: 0, lat: 15, zoom: 1 }, kf = [{ t: 0, d: .1, x: v.lon, y: v.lat, z: v.zoom || 1 }].concat((sc.cam || []).map(k => ({ t: k.t ?? 0, d: k.d || 1.6, x: k.lon ?? v.lon, y: k.lat ?? v.lat, z: k.zoom || v.zoom || 1 })));
  return camAt(kf, t, { x: v.lon, y: v.lat, z: v.zoom || 1 });
}
function drawMap(c, sc, t) {
  const dark = S.theme === 'oscuro' || sc.dark, ocean = sc.ocean || (dark ? '#0D1424' : '#DCE8F2'), land = sc.land || (dark ? '#1C2639' : '#F6F4EE'), border = dark ? 'rgba(255,255,255,.14)' : 'rgba(40,52,70,.22)';
  if (!NOBG) { c.fillStyle = ocean; c.fillRect(0, 0, W, H); }
  const k = mapCam(sc, t), S0 = W / 5.6 * k.z, [cx, cy] = natEarth(k.x, k.y);
  const PJ = (lon, lat) => { const [x, y] = natEarth(lon, lat); return [W / 2 + (x - cx) * S0, H * .54 - (y - cy) * S0]; };
  // retícula
  c.strokeStyle = dark ? 'rgba(255,255,255,.05)' : 'rgba(40,52,70,.07)'; c.lineWidth = 1;
  for (let lo = -180; lo <= 180; lo += 30) { c.beginPath(); for (let la = -85; la <= 85; la += 5) { const q = PJ(lo, la); la === -85 ? c.moveTo(...q) : c.lineTo(...q); } c.stroke(); }
  for (let la = -60; la <= 80; la += 20) { c.beginPath(); for (let lo = -180; lo <= 180; lo += 5) { const q = PJ(lo, la); lo === -180 ? c.moveTo(...q) : c.lineTo(...q); } c.stroke(); }
  // países
  const hi = {}; (sc.countries || []).forEach(o => { hi[o.name] = o; });
  WORLD.forEach(([name, polys]) => {
    const h = hi[name], p = h ? eo(lin(t, h.t ?? 0, .8)) : 0;
    c.beginPath(); polys.forEach(poly => poly.forEach(ring => { for (let i = 0; i < ring.length; i += 2) { const q = PJ(ring[i], ring[i + 1]); i ? c.lineTo(...q) : c.moveTo(...q); } c.closePath(); }));
    c.fillStyle = land; c.fill('evenodd');
    if (p > 0) { c.save(); c.globalAlpha = p * .85; c.fillStyle = COL(h.color || 'azul'); c.fill('evenodd'); c.restore(); }
    c.strokeStyle = border; c.lineWidth = 1; c.stroke();
  });
  // arcos animados
  (sc.arcs || []).forEach(a => {
    const p = eio(lin(t, a.t ?? 0, a.d || 1.4)); if (p <= 0) return; const A = PJ(...a.from), B = PJ(...a.to), mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2 - Math.hypot(B[0] - A[0], B[1] - A[1]) * .28;
    const col = COL(a.color || 'coral'); c.save(); c.strokeStyle = col; c.lineWidth = 3.5 * U; c.lineCap = 'round'; c.setLineDash([2, 10 * U]); c.lineDashOffset = -t * 40;
    c.beginPath(); for (let i = 0; i <= 40 * p; i++) { const u = i / 40, x = (1 - u) * (1 - u) * A[0] + 2 * (1 - u) * u * mx + u * u * B[0], y = (1 - u) * (1 - u) * A[1] + 2 * (1 - u) * u * my + u * u * B[1]; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); c.restore();
    if (a.label && p >= 1) pill(c, a.label, mx, my - 20 * U, t, (a.t ?? 0) + (a.d || 1.4), { align: 'center', color: a.color || 'coral', rule: 0, size: 18 * U });
  });
  // marcadores con pulso
  (sc.markers || []).forEach((m, i) => {
    const t0 = m.t ?? (.3 + i * .15); if (t <= t0) return; const p = eback(lin(t, t0, .5)); const [x, y] = PJ(m.lon, m.lat), col = COL(m.color || 'azul');
    const ph = (((t - t0) * .8) % 1 + 1) % 1; c.save(); c.strokeStyle = alpha(col, (1 - ph) * .6); c.lineWidth = 2 * U; c.beginPath(); c.arc(x, y, (8 + ph * 26) * U, 0, 7); c.stroke();
    c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(x, y, 9 * U * Math.min(p, 1.2), 0, 7); c.fill(); c.fillStyle = col; c.beginPath(); c.arc(x, y, 6 * U * Math.min(p, 1.2), 0, 7); c.fill(); c.restore();
    if (m.label && p > .6) { const lp = eo(lin(t, t0 + .2, .4)); c.save(); c.globalAlpha = lp; type(c, 700, (m.size || 20) * U, SANS); const tw = c.measureText(m.label).width, lx = x + 16 * U, ly = y - 12 * U;
      c.fillStyle = dark ? 'rgba(10,14,24,.78)' : 'rgba(255,255,255,.9)'; rrect(c, lx - 8 * U, ly - 16 * U, tw + 16 * U, 30 * U, 8 * U); c.fill(); c.fillStyle = dark ? '#F1F5F9' : P.ink; c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillText(m.label, lx, ly); c.restore(); }
  });
  if (sc.title) { const g = c.createLinearGradient(0, 0, 0, H * .22); g.addColorStop(0, alpha(ocean, .95)); g.addColorStop(1, alpha(ocean, 0)); c.fillStyle = g; c.fillRect(0, 0, W, H * .22);
    DARKBG = dark; richText(c, sc.title, (VERT ? 90 : 150) * U, VERT ? H * .12 : H * .13, t, { size: (VERT ? 58 : 54) * U, maxW: W * .7, t0: .05 }); DARKBG = false; }
  if (sc.legend) { DARKBG = dark; pill(c, sc.legend, W - 60 * U, H - 150 * U, t, .6, { align: 'right', size: 16 * U }); DARKBG = false; }
  type(c, 400, 12 * U, LABEL, .08); c.fillStyle = dark ? 'rgba(255,255,255,.35)' : 'rgba(40,52,70,.4)'; c.textAlign = 'right'; c.textBaseline = 'bottom'; c.fillText('NATURAL EARTH', W - 24 * U, H - 16 * U); c.letterSpacing = '0px';
}
DRAW.map = drawMap;
