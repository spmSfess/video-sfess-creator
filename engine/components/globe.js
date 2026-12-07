/** @componente globe
 *  @tipo escena
 *  @que Planeta de alambre (meridianos y paralelos) que gira, con planos orbitales y satélites en movimiento (se ocultan detrás del planeta), un receptor en la superficie, señales con pulsos que viajan del satélite al receptor, cota de altura, órbita elíptica opcional con perigeo/apogeo y cámara con keyframes. Estilo plano técnico.
 *  @cuando Todo lo de espacio y satélites: GPS, órbitas, comunicaciones, estaciones, señales que viajan.
 *  @ejemplo {"type":"globe","title":"Constelación *GPS*","orbits":{"planes":6,"perPlane":5,"incl":55,"ratio":4.17,"at":"satélites"},"receiver":{"lat":20,"lon":-20,"label":"Tú","at":0.3},"signals":{"n":4,"at":"escucha"},"altitude":{"label":"20 200 km","at":"altura"},"notes":[{"at":"centésimas","text":"t ≈ 0.067 s"}],"cam":[{"at":"receptor","x":0.45,"y":0.42,"z":1.6}]}
 */
/* proyección: esfera de radio 1; vista con inclinación vx (grados) */
function gView(p, rot, vx) { // p = [x,y,z] en marco del planeta (y = eje polar)
  const c = Math.cos(rot), s = Math.sin(rot); let x = p[0] * c + p[2] * s, z = -p[0] * s + p[2] * c, y = p[1];
  const a = vx * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a); const y2 = y * ca - z * sa, z2 = y * sa + z * ca; return [x, y2, z2];
}
function gLatLon(lat, lon) { const la = lat * Math.PI / 180, lo = lon * Math.PI / 180; return [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)]; }
/* punto de una órbita inercial: plano con inclinación incl y nodo node; u = ángulo en la órbita; e = excentricidad */
function gOrbit(r, incl, node, u, e = 0) {
  const rr = e ? r * (1 - e * e) / (1 + e * Math.cos(u)) : r, x0 = rr * Math.cos(u), z0 = rr * Math.sin(u);
  const i = incl * Math.PI / 180, y1 = z0 * Math.sin(i), z1 = z0 * Math.cos(i), n = node * Math.PI / 180;
  return [x0 * Math.cos(n) + z1 * Math.sin(n), y1, -x0 * Math.sin(n) + z1 * Math.cos(n)];
}
function satGlyph(c, x, y, s, col, a) { c.save(); c.globalAlpha = a; c.translate(x, y); c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 1.4 * U;
  c.fillRect(-4 * s, -4 * s, 8 * s, 8 * s); c.beginPath(); c.moveTo(-13 * s, 0); c.lineTo(-5 * s, 0); c.moveTo(5 * s, 0); c.lineTo(13 * s, 0); c.stroke();
  c.strokeRect(-13 * s, -3 * s, 6 * s, 6 * s); c.strokeRect(7 * s, -3 * s, 6 * s, 6 * s); c.restore(); }
function drawGlobe(c, sc, t) {
  const R = (sc.radius || (VERT ? 150 : 135)) * U, cx = W * (sc.cx ?? .5), cy = H * (sc.cy ?? .52), vx = sc.tilt ?? 22, rot = t * (sc.spin ?? .03) + (sc.rot0 || 0);
  const cam = sceneCam(sc, t, { x: W / 2, y: H / 2, z: 1 });
  background(c, { ...sc, bg: sc.bg || '2d' }, t, cam); c.save(); applyCam(c, cam, t, sc);
  const ink = P.ink, P2 = p => [cx + p[0] * R, cy - p[1] * R, p[2]];
  const O = sc.orbits || {}, oa = O.t ?? .2, op = eio(lin(t, oa, 1.2)), ratio = O.ratio || 4.17, orbitT = t * (O.speed ?? .05);
  const planes = O.planes || 0, per = O.perPlane || 4, incl = O.incl ?? 55;
  const front = [], back = [];
  // planos orbitales
  for (let k = 0; k < planes; k++) {
    const node = k * 360 / planes, pts = []; for (let i = 0; i <= 96; i++) pts.push(P2(gView(gOrbit(ratio, incl, node, i / 96 * Math.PI * 2), 0, vx)));
    const draw = (sel, al) => { c.strokeStyle = alpha(ink, al * op); c.lineWidth = 1.1 * U; c.beginPath(); let on = false;
      pts.forEach((q, i) => { const vis = sel(q); if (vis && on) c.lineTo(q[0], q[1]); else if (vis) { c.moveTo(q[0], q[1]); on = true; } else on = false; }); c.stroke(); };
    back.push(() => { c.setLineDash([4 * U, 6 * U]); draw(q => q[2] < 0, .22); c.setLineDash([]); });
    front.push(() => draw(q => q[2] >= 0, .38));
    for (let j = 0; j < per; j++) { const u = j / per * Math.PI * 2 + k * .5 + orbitT, q = P2(gView(gOrbit(ratio, incl, node, u), 0, vx));
      const hidden = q[2] < 0 && Math.hypot(q[0] - cx, q[1] - cy) < R; const sa = eo(lin(t, oa + .3 + (k * per + j) * .03, .4));
      const fn = () => { if (!hidden && sa > 0) satGlyph(c, q[0], q[1], 1.1 * U, q[2] < 0 ? alpha(ink, .45) : ink, sa); };
      (q[2] < 0 ? back : front).push(fn); }
  }
  // órbita elíptica destacada (efecto de excentricidad)
  const E = sc.ellipse; let ellSat = null;
  if (E) { const ep = eio(lin(t, E.t ?? 0, 1)), e = E.e ?? .35, pts = []; for (let i = 0; i <= 120; i++) pts.push(P2(gView(gOrbit(E.ratio || 3.2, E.incl ?? 20, E.node ?? 40, i / 120 * Math.PI * 2, e), 0, vx)));
    front.push(() => { c.strokeStyle = alpha(P.azul, .85 * ep); c.lineWidth = 2.2 * U; c.beginPath(); pts.slice(0, Math.max(2, Math.round(pts.length * ep))).forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.stroke(); });
    const u = t * (E.speed ?? .5); ellSat = P2(gView(gOrbit(E.ratio || 3.2, E.incl ?? 20, E.node ?? 40, u, e), 0, vx));
    front.push(() => { if (ep >= 1) satGlyph(c, ellSat[0], ellSat[1], 1.4 * U, P.azul, 1);
      const peri = pts[0], apo = pts[60]; if (ep >= 1) { pill(c, E.periLabel || 'Perigeo · más rápido', peri[0] + 20 * U, peri[1] - 10 * U, t, (E.t ?? 0) + 1, { size: 16 * U, rule: 20 }); pill(c, E.apoLabel || 'Apogeo · más lento', apo[0] + 20 * U, apo[1] - 10 * U, t, (E.t ?? 0) + 1.3, { size: 16 * U, rule: 20 }); } }); }
  back.forEach(f => f());
  // planeta: disco con sombreado suave y retícula
  const ga = eo(lin(t, 0, .8)), g = c.createRadialGradient(cx - R * .35, cy - R * .35, R * .1, cx, cy, R);
  g.addColorStop(0, S.theme === 'oscuro' ? '#1E2A4A' : '#F8FAFF'); g.addColorStop(1, S.theme === 'oscuro' ? '#0E1630' : '#DCE4F5');
  c.save(); c.globalAlpha = ga; shadow(c, true, 50, 16, 'rgba(15,23,42,.16)'); c.beginPath(); c.arc(cx, cy, R, 0, 7); c.fillStyle = g; c.fill(); shadow(c, false);
  c.lineWidth = 1 * U; const grid = (pts) => { c.beginPath(); let on = false; pts.forEach(q => { if (q[2] >= 0) { on ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); on = true; } else on = false; }); c.stroke(); };
  c.strokeStyle = alpha(ink, .28);
  for (let lo = 0; lo < 180; lo += 20) { const pts = []; for (let la = -90; la <= 270; la += 6) { const L2 = la > 90 ? 180 - la : la, L3 = la > 90 ? lo + 180 : lo; pts.push(P2(gView(gLatLon(L2, L3), rot, vx))); } grid(pts); }
  for (let la = -60; la <= 60; la += 20) { const pts = []; for (let lo = 0; lo <= 360; lo += 6) pts.push(P2(gView(gLatLon(la, lo), rot, vx))); c.strokeStyle = alpha(ink, la === 0 ? .45 : .22); grid(pts); }
  c.strokeStyle = alpha(ink, .55); c.lineWidth = 1.4 * U; c.beginPath(); c.arc(cx, cy, R, 0, 7); c.stroke(); c.restore();
  // receptor en la superficie
  const RC = sc.receiver; let rp = null;
  if (RC) { rp = P2(gView(gLatLon(RC.lat ?? 20, RC.lon ?? -20), rot, vx)); const ra = eo(lin(t, RC.t ?? .3, .5));
    if (rp[2] >= 0 && ra > 0) { c.save(); c.globalAlpha = ra; c.strokeStyle = P.coral; c.fillStyle = P.coral; c.lineWidth = 2 * U;
      c.beginPath(); c.arc(rp[0], rp[1], 9 * U, 0, 7); c.stroke(); c.beginPath(); c.arc(rp[0], rp[1], 3.5 * U, 0, 7); c.fill();
      c.beginPath(); c.moveTo(rp[0] - 18 * U, rp[1]); c.lineTo(rp[0] - 11 * U, rp[1]); c.moveTo(rp[0] + 11 * U, rp[1]); c.lineTo(rp[0] + 18 * U, rp[1]); c.moveTo(rp[0], rp[1] - 18 * U); c.lineTo(rp[0], rp[1] - 11 * U); c.stroke(); c.restore();
      if (RC.label) pill(c, RC.label, rp[0] + 26 * U, rp[1] + 14 * U, t, (RC.t ?? .3) + .2, { size: 18 * U, rule: 16, color: 'coral' }); } }
  front.forEach(f => f());
  // señales: del satélite visible más cercano al receptor, con pulsos que viajan
  const SG = sc.signals; if (SG && rp && planes) { const sa = lin(t, SG.t ?? 1, .6);
    if (sa > 0) { const sats = []; for (let k = 0; k < planes; k++) for (let j = 0; j < per; j++) { const u = j / per * Math.PI * 2 + k * .5 + orbitT, q = P2(gView(gOrbit(ratio, incl, k * 360 / planes, u), 0, vx)); if (q[2] > -.3) sats.push(q); }
      sats.sort((a, b) => Math.hypot(a[0] - rp[0], a[1] - rp[1]) - Math.hypot(b[0] - rp[0], b[1] - rp[1]));
      sats.slice(0, SG.n || 4).forEach((q, i) => { const a = eo(sa * 1.5 - i * .2); if (a <= 0) return; c.save(); c.globalAlpha = a; c.strokeStyle = alpha(P.azul, .7); c.lineWidth = 1.4 * U; c.setLineDash([6 * U, 6 * U]);
        c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(rp[0], rp[1]); c.stroke(); c.setLineDash([]);
        for (let k = 0; k < 3; k++) { const f = ((t * .6 + k / 3 + i * .17) % 1); c.fillStyle = P.azul; c.beginPath(); c.arc(lerp(q[0], rp[0], f), lerp(q[1], rp[1], f), 3.2 * U, 0, 7); c.fill(); }
        c.restore(); }); } }
  // cota de altura (superficie -> órbita)
  const AL = sc.altitude; if (AL) { const y0 = cy - R, y1 = cy - R * ratio * Math.cos(vx * Math.PI / 180) * .98, x = cx + R * (AL.dx ?? 1.25); const p = eio(lin(t, AL.t ?? 1, .8));
    if (p > 0) { c.save(); c.strokeStyle = P.sub; c.fillStyle = P.sub; c.lineWidth = 1.2 * U; const ye = lerp(y0, y1, p);
      c.beginPath(); c.moveTo(x - 12 * U, y0); c.lineTo(x + 12 * U, y0); c.moveTo(x, y0); c.lineTo(x, ye); if (p >= 1) { c.moveTo(x - 12 * U, y1); c.lineTo(x + 12 * U, y1); } c.stroke(); c.restore();
      if (p >= 1) pill(c, AL.label || '', x + 20 * U, (y0 + y1) / 2 - 10 * U, t, (AL.t ?? 1) + .8, { size: 20 * U, rule: 0, color: 'ink' }); } }
  c.restore();
  // título y notas fijas (fuera de cámara)
  const x0 = (VERT ? 90 : 150) * U; if (sc.kicker) pill(c, sc.kicker, x0, H * .07, t, 0);
  if (sc.title) richText(c, sc.title, x0, H * .15, t, { size: (VERT ? 60 : 54) * U, maxW: W * .5, t0: .05 });
  (sc.notes || []).forEach((n, i) => { const nt = n.t ?? 1; if (t < nt) return; const ny = H * (VERT ? .8 : .7) - i * 64 * U;
    pill(c, n.label || 'Dato', x0, ny - 40 * U, t, nt, { size: 15 * U, rule: 24 }); richText(c, n.text, x0, ny + 10 * U, t, { size: 36 * U, weight: 700, maxW: W * .32, t0: nt + .15, step: .04 }); });
}
DRAW.globe = drawGlobe;
