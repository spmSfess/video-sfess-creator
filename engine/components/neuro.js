/** @componente neuro
 *  @tipo escena
 *  @que Escenas de neurociencia e IA hechas de puntos, siempre en movimiento: cerebro 3D de nube de puntos (se arma desde partículas, gira, la cámara entra en él, regiones que se iluminan, resonador alrededor, chorro de puntos que forma la imagen que "ve"), corte de resonancia (fMRI) que late, mosaico de cortes que se multiplica, tira de película abstracta, señales tapadas que el modelo adivina, pares cerebro↔escena, codificadores a vector, transformer que alinea vectores, generador a video/sonido/diálogo, barras contra el azar, original contra reconstrucción, pensamiento tachado, sentidos, consentimiento, monitor de paciente. Se elige con "mode".
 *  @cuando Videos sobre cerebro, neuroimagen, IA entrenada con datos, modelos que decodifican o generan. Escenas cortas (1.5 a 3 s) con movimiento constante.
 *  @ejemplo {"type":"neuro","mode":"brain","title":"Leyendo tu *cerebro*","form":[0,1.4],"spin":.5,"zoom":[{"at":"cerebro","dist":1.6}],"glow":[{"region":"occ","at":"viendo"}],"stream":"viendo","ring":false,"red":false}
 *  modos: brain · name {"lines":["Brain Perception","*Decoder*"]} · film {"tags":["SERIE","PELÍCULAS"]} · hours {"value":65,"unit":"h","rows":4} · slice {"tick":1.49} · grid {"value":634000} · step {"num":1,"title":"Preentrenamiento"} · pretrain {"stats":[["113 000 h","de cerebros"]]} · mask {"fillAt":"adivinarlas"} · pair · embed {"chips":["V-JEPA","CLIP"]} · align {"phase":"encode|match"} · decode {"phase":"split|play","outs":[{"k":"video","at":"video"}]} · score {"bars":[{"label":"Video","value":.889,"at":"lugar"}],"chance":.5} · gist {"rows":[{"label":"Lugar","at":"lugar","kind":"ciudad"}]} · thought · senses · consent · monitor {"say":"Tengo sed"}
 */
(() => {
  /* ---------- nube de puntos del cerebro (determinista) ---------- */
  const N = VERT ? 3400 : 3000, PTS = [];
  for (let i = 0; i < N; i++) {
    const u = hash(i * 1.13 + .1), v = hash(i * 2.71 + .3), w = hash(i * 5.17 + .7), k = hash(i * 9.71 + .2);
    let x, y, z, reg;
    if (k < .80) {
      const side = u < .5 ? -1 : 1, th = Math.acos(2 * v - 1), ph = 2 * Math.PI * w;
      const dx = Math.sin(th) * Math.cos(ph), dy = Math.cos(th), dz = Math.sin(th) * Math.sin(ph);
      const fold = 1 + .055 * Math.sin(15 * th + 3 * side) * Math.sin(11 * ph) + .03 * Math.sin(23 * ph + 7 * th);
      x = side * .36 + dx * .58 * fold; y = .12 + dy * .62 * fold; z = dz * .98 * fold;
      if (side * x < .025) x = side * (.025 + hash(i * 3.3) * .02);
      if (y < -.36) y = -.36 + (y + .36) * .35;
      if (dy < -.15 && dz > -.35 && dz < .55) x *= 1.05;
      reg = z < -.58 ? 'occ' : (y < -.02 && Math.abs(x) > .5 && z > -.45 && z < .55) ? 'tmp' : z > .42 ? 'fro' : 'par';
    } else if (k < .90) {
      const th = Math.acos(2 * v - 1), ph = 2 * Math.PI * w, f = 1 + .06 * Math.sin(34 * th);
      x = Math.sin(th) * Math.cos(ph) * .5 * f; y = -.44 + Math.cos(th) * .22 * f; z = -.62 + Math.sin(th) * Math.sin(ph) * .3 * f; reg = 'cer';
    } else if (k < .94) {
      const a = 2 * Math.PI * u; x = Math.cos(a) * .1; z = -.28 + Math.sin(a) * .1; y = -.42 - v * .62; reg = 'stem';
    } else {
      const th = Math.acos(2 * v - 1), ph = 2 * Math.PI * w, r = Math.cbrt(u) * .72;
      x = Math.sin(th) * Math.cos(ph) * .6 * r; y = .1 + Math.cos(th) * .55 * r; z = Math.sin(th) * Math.sin(ph) * .9 * r; reg = 'in';
    }
    const sa = hash(i * 7.3) * 6.283, sb = Math.acos(2 * hash(i * 8.1) - 1), sr = 2.2 + hash(i * 4.4) * 2.2;
    PTS.push({ x, y, z, reg, sx: Math.sin(sb) * Math.cos(sa) * sr, sy: Math.cos(sb) * sr, sz: Math.sin(sb) * Math.sin(sa) * sr, d: hash(i * 6.6), ph: hash(i * 2.2) * 6.283 });
  }
  /* conexiones cortas entre vecinos (red neuronal) */
  const EDG = [];
  for (let n = 0; n < 420; n++) {
    const a = Math.floor(hash(n * 3.9 + 1) * N), A = PTS[a]; if (A.reg === 'in') continue; let best = -1, bd = .2;
    for (let m = 0; m < 70; m++) { const b = Math.floor(hash(n * 13.1 + m * 1.7) * N); if (b === a) continue; const B = PTS[b]; const d = Math.hypot(A.x - B.x, A.y - B.y, A.z - B.z); if (d < bd && d > .04) { bd = d; best = b; } }
    if (best >= 0) EDG.push([a, best]);
  }
  const RCOL = () => ({ occ: P.ambar, tmp: P.violeta, fro: P.azul, par: P.azul, cer: P.violeta, stem: P.violeta, in: P.azul });
  const proj = (x, y, z, o) => {
    const ca = Math.cos(o.yaw), sa = Math.sin(o.yaw), cb = Math.cos(o.pitch), sb = Math.sin(o.pitch);
    const x1 = x * ca + z * sa, z1 = -x * sa + z * ca, y1 = y * cb - z1 * sb, z2 = y * sb + z1 * cb;
    const d = o.dist - z2; return d < .12 ? null : [o.cx + x1 * o.F / d, o.cy - y1 * o.F / d, d];
  };
  /* cerebro: o = {cx, cy, size, dist, yaw, pitch, form (0..1), glow:{reg:k}, gcol, red, a, step, edges} */
  function brainPts(c, t, o) {
    const dist = o.dist ?? 4, F = (o.size ?? 340) * U * 4, base = RCOL(), step = o.step || 1, form = o.form ?? 1, red = o.red || 0;
    const q = { cx: o.cx, cy: o.cy, F, dist, yaw: o.yaw, pitch: o.pitch ?? .18 };
    c.save(); c.globalCompositeOperation = 'lighter';
    if ((o.a ?? 1) > .5 && !o.noHalo) { const hr = F / dist * 1.3, hg = c.createRadialGradient(o.cx, o.cy, 0, o.cx, o.cy, hr); hg.addColorStop(0, alpha(red > .5 ? P.coral : P.violeta, .10 * form)); hg.addColorStop(1, alpha(P.violeta, 0)); c.fillStyle = hg; c.fillRect(o.cx - hr, o.cy - hr, hr * 2, hr * 2); }
    if ((o.edges ?? .5) > 0 && form > .6) {
      c.lineWidth = 1.1 * U; const ea = (o.edges ?? .5) * eo((form - .6) / .4) * (o.a ?? 1);
      for (let n = 0; n < EDG.length; n++) { const A = PTS[EDG[n][0]], B = PTS[EDG[n][1]], pa = proj(A.x, A.y, A.z, q), pb = proj(B.x, B.y, B.z, q); if (!pa || !pb) continue;
        const pu = .5 + .5 * Math.sin(t * 3 + n); c.strokeStyle = alpha(red > .5 ? P.coral : P.violeta, ea * .22 * pu * clamp(3.2 / pa[2])); c.beginPath(); c.moveTo(pa[0], pa[1]); c.lineTo(pb[0], pb[1]); c.stroke(); }
    }
    for (let i = 0; i < N; i += step) {
      const p = PTS[i], f = eo(clamp((form - p.d * .45) / .55)); if (f <= 0) continue;
      const wob = .012 * Math.sin(t * 2 + p.ph);
      const x = lerp(p.sx, p.x, f) + wob, y = lerp(p.sy, p.y, f), z = lerp(p.sz, p.z, f) - wob;
      const r = proj(x, y, z, q); if (!r) continue;
      const g = (o.glow && o.glow[p.reg]) || 0, dep = clamp(1.25 - (r[2] - dist + 1) * .55, .25, 1);
      let col = p.reg === 'in' ? P.violeta : base[p.reg];
      if (g > 0) col = mix(col, o.gcol || P.ambar, g);
      if (red > 0) col = mix(col, P.coral, red);
      const fl = .75 + .25 * Math.sin(t * 4 + p.ph * 3) + g * .6 * (.6 + .4 * Math.sin(t * 9 + p.ph));
      const s = clamp((3.6 + g * 2.2) * U * (dist / r[2]) * (o.dot ?? 1), .8, 26 * U);
      c.fillStyle = alpha(col, clamp((p.reg === 'in' ? .45 : 1) * (.35 + .65 * dep) * fl * (o.a ?? 1) * (.4 + .6 * f)));
      c.fillRect(r[0] - s / 2, r[1] - s / 2, s, s);
    }
    c.restore();
    return q;
  }
  const regionPts = (reg, n, seed = 0) => { const out = []; for (let i = 0; out.length < n && i < N * 4; i++) { const p = PTS[Math.floor(hash(i * 1.7 + seed) * N)]; if (p.reg === reg) out.push(p); } return out; };
  const OCC = regionPts('occ', 160, 3.3), TMP = regionPts('tmp', 90, 5.1);

  /* ---------- imagen de puntos (lo que "ve" el modelo): kind = paisaje | ciudad | mar | cuarto | noche ---------- */
  const IMGK = {
    paisaje: (u, v, t) => { const sun = Math.hypot(u - .68 - .03 * Math.sin(t * .4), v - .32) < .11; const hill = v > .62 + .08 * Math.sin(u * 7 + .6) ; const hill2 = v > .72 + .05 * Math.sin(u * 11 + 2);
      return sun ? [255, 196, 84] : hill2 ? [44, 120, 92] : hill ? [70, 160, 110] : [lerp(90, 255, v * .8), lerp(120, 150, v), lerp(220, 170, v)]; },
    ciudad: (u, v, t) => { const b = Math.floor(u * 8), hgt = .35 + hash(b * 3.1) * .35; if (v > 1 - hgt) { const win = (Math.floor(u * 40) % 3 === 1 && Math.floor(v * 50) % 3 === 1 && hash(b + Math.floor(v * 50) * 7 + Math.floor(t * 1.2)) > .45); return win ? [255, 214, 120] : [40, 52, 86]; } return [lerp(30, 120, v), lerp(40, 90, v), lerp(90, 160, v)]; },
    mar: (u, v, t) => { const wv = .55 + .04 * Math.sin(u * 14 + t * 2.5); return v > wv ? [20, lerp(90, 60, v), lerp(170, 120, v)] : Math.hypot(u - .3, v - .3) < .08 ? [255, 236, 190] : [lerp(250, 120, v), lerp(150, 110, v), lerp(110, 170, v)]; },
    cuarto: (u, v, t) => { const win = u > .58 && u < .86 && v > .18 && v < .5; const lamp = Math.hypot(u - .25, v - .42) < .07 + .01 * Math.sin(t * 3); const floor = v > .72; const table = v > .6 && v < .66 && u > .15 && u < .7;
      return lamp ? [255, 210, 130] : win ? [130, 180, 240] : table ? [140, 90, 60] : floor ? [96, 70, 56] : [lerp(200, 150, v), lerp(170, 120, v), lerp(140, 110, v)]; },
    noche: (u, v, t) => { const moon = Math.hypot(u - .7, v - .25) < .07; const st = hash(Math.floor(u * 60) * 91 + Math.floor(v * 90)) > .985 && v < .6; const ground = v > .78 + .04 * Math.sin(u * 5);
      return moon ? [235, 235, 210] : st ? [220, 230, 255] : ground ? [16, 24, 40] : [lerp(8, 40, v), lerp(12, 30, v), lerp(40, 80, v)]; }
  };
  function dotImage(c, x, y, w, h, t, kind, o = {}) {
    const cols = o.cols || 36, rows = Math.round(cols * h / w), cw = w / cols, ch = h / rows, rev = o.reveal ?? 1, blur = o.blur || 0, fn = IMGK[kind] || IMGK.paisaje;
    c.save(); rrect(c, x, y, w, h, 14 * U); c.fillStyle = 'rgba(4,6,10,.9)'; c.fill(); c.clip();
    for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) {
      const hs = hash(r * 131 + k * 7.7 + (o.seed || 0)); if (hs > rev) continue;
      const jx = blur ? (hash(r * 3 + k + Math.floor(t * 8)) - .5) * blur * cw * 2 : 0, jy = blur ? (hash(r + k * 5 + Math.floor(t * 8)) - .5) * blur * ch * 2 : 0;
      const [R, G, B] = fn((k + .5) / cols + jx / w, (r + .5) / rows + jy / h, t), m = o.mono ? (R + G + B) / 3 : null;
      const s = Math.min(cw, ch) * (o.dot ?? .78) * (1 + blur * .5);
      c.fillStyle = m != null ? `rgba(${m},${m},${m},.9)` : `rgba(${R | 0},${G | 0},${B | 0},${blur ? .75 : .95})`;
      c.beginPath(); c.arc(x + k * cw + cw / 2 + jx, y + r * ch + ch / 2 + jy, s / 2, 0, 6.283); c.fill();
    }
    c.restore(); c.strokeStyle = alpha(o.stroke || P.violeta, .7); c.lineWidth = 2 * U; rrect(c, x, y, w, h, 14 * U); c.stroke();
  }
  /* ---------- corte axial de fMRI como rejilla de vóxeles ---------- */
  function slice(c, cx, cy, R, t, o = {}) {
    const n = o.n || 26, cell = R * 2 / n, tick = Math.floor(t / (o.tick || 1.49)) + (o.seed || 0);
    for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) {
      const u = (k + .5) / n * 2 - 1, v = (r + .5) / n * 2 - 1; const e = (u * u) / .7 + (v * v) / .95; if (e > 1) continue;
      const act = Math.max(0, Math.sin(u * 4.1 + tick * 1.7) * Math.cos(v * 3.3 - tick * 1.3) + (hash(r * 17 + k * 3 + tick * 7) - .5) * .7);
      const edge = e > .82; let col = edge ? alpha('#FFFFFF', .28) : act > .55 ? mix(P.ambar, P.coral, (act - .55) * 2) : alpha('#8EA2B8', .16 + .18 * (1 - e));
      if (o.fade != null) c.globalAlpha = o.fade; c.fillStyle = col; c.fillRect(cx - R + k * cell + .7, cy - R + r * cell + .7, cell - 1.4, cell - 1.4);
    }
    c.globalAlpha = 1;
    // línea media
    c.strokeStyle = alpha('#FFFFFF', .18); c.lineWidth = 1.2 * U; c.beginPath(); c.moveTo(cx, cy - R * .96); c.lineTo(cx, cy + R * .96); c.stroke();
  }
  const label = (c, s, x, y, o = {}) => { type(c, o.w || 500, (o.size || 22) * U, LABEL, .14); c.fillStyle = o.color || alpha('#E8ECF5', o.a ?? .75); c.textAlign = o.align || 'center'; c.textBaseline = 'middle'; c.fillText(String(s).toUpperCase(), x, y); c.letterSpacing = '0px'; };
  const big = (c, s, x, y, size, col, o = {}) => { type(c, o.w || 800, size, SANS); c.fillStyle = col || P.ink; c.textAlign = o.align || 'center'; c.textBaseline = 'alphabetic'; c.fillText(s, x, y); c.letterSpacing = '0px'; };
  const fmt = n => Math.round(n).toLocaleString('en-US').replace(/,/g, ' ');
  const ANC = (v, d) => v == null ? d : v;   // anclas ya resueltas a segundos por build.py
  const stream = (c, from, to, t, n, col, k = .7) => { c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i++) { const a = from[i % from.length], b = to[i % to.length], f = (t * k + hash(i * 3.7)) % 1, e = eio(f), bend = Math.sin(f * Math.PI) * (hash(i) - .5) * 160 * U;
      const x = lerp(a[0], b[0], e) + bend, y = lerp(a[1], b[1], e); c.fillStyle = alpha(col, .9 * Math.sin(f * Math.PI)); const s = (2 + 2 * Math.sin(f * Math.PI)) * U; c.fillRect(x - s / 2, y - s / 2, s, s); } c.restore(); };
  const card = (c, x, y, w, h, o = {}) => { c.save(); rrect(c, x, y, w, h, o.r || 22 * U); c.fillStyle = o.bg || 'rgba(255,255,255,.045)'; c.fill(); c.strokeStyle = o.stroke || alpha('#FFFFFF', .14); c.lineWidth = (o.lw || 1.5) * U; c.stroke(); c.restore(); };
  const pop = (t, at, d = .45) => eback(lin(t, at, d));

  /* ---------- modos ---------- */
  const M = {};
  M.brain = (c, sc, t) => {
    const d = sc._dur || 3, form = sc.form ? eio(lin(t, sc.form[0], sc.form[1])) : 1;
    let dist = sc.dist ?? 4; (sc.zoom || []).forEach(z => { dist = lerp(dist, z.dist, eio(lin(t, ANC(z.t, 0), z.d || 1.2))); });
    const glow = {}; (sc.glow || []).forEach(g => { glow[g.region] = Math.max(glow[g.region] || 0, eo(lin(t, ANC(g.t, 0), .5)) * (g.k ?? 1)); });
    const red = sc.red ? eo(lin(t, ANC(sc.redAt, .2), .8)) : 0, gl = sc.glitch != null && t > sc.glitch ? 1 : 0;
    const cy = H * (sc.cy ?? .48), cx = W / 2 + (sc.cx ? (sc.cx - .5) * W : 0);
    if (sc.ring) { // resonador: anillo de puntos que gira alrededor
      c.save(); c.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 520; i++) { const a = i / 520 * 6.283 + t * .5, rr = (1.55 + .1 * hash(i)) , zz = (hash(i * 3) - .5) * .8;
        const q = proj(Math.cos(a) * rr, Math.sin(a) * rr * 1.0, zz, { cx, cy, F: (sc.size ?? 300) * U * 4, dist, yaw: Math.PI / 2 - .5 + .25 * Math.sin(t * .4), pitch: .15 }); if (!q) continue;
        c.fillStyle = alpha('#CBD5E1', .45 * clamp(4 / q[2])); const s = 2.4 * U * dist / q[2]; c.fillRect(q[0], q[1], s, s); }
      c.restore();
    }
    const q = brainPts(c, t, { cx, cy, size: sc.size ?? 340, dist, yaw: (sc.yaw0 ?? -.6) + t * (sc.spin ?? .45) + (gl ? (hash(Math.floor(t * 20)) - .5) * .2 : 0), pitch: sc.pitch ?? .2, form, glow, gcol: sc.gcol ? COL(sc.gcol) : P.ambar, red, edges: sc.edges ?? .6, a: sc.a ?? 1 });
    if (gl) { c.save(); for (let k = 0; k < 7; k++) { const y = hash(k * 9 + Math.floor(t * 14)) * H, hh = (10 + hash(k + Math.floor(t * 14)) * 50) * U; c.globalCompositeOperation = 'lighter'; c.fillStyle = alpha(k % 2 ? P.coral : P.violeta, .12); c.fillRect(0, y, W, hh); } c.restore(); }
    if (sc.nodes) { // voluntarios como nodos que orbitan (sin figuras de personas)
      sc.nodes.forEach((nm, k) => { const at = ANC(sc.nodesAt, .5) + k * .18, p = pop(t, at); if (p <= 0) return; const a = k / sc.nodes.length * 6.283 + t * .6, rx = 360 * U, ry = 120 * U;
        const x = cx + Math.cos(a) * rx, y = cy + 330 * U + Math.sin(a) * ry; c.save(); c.translate(x, y); c.scale(p, p);
        c.beginPath(); c.arc(0, 0, 44 * U, 0, 6.283); c.fillStyle = alpha(P.azul, .14); c.fill(); c.strokeStyle = P.azul; c.lineWidth = 3 * U; c.stroke(); label(c, nm, 0, 0, { size: 24, color: P.azul, w: 700 }); c.restore();
        c.strokeStyle = alpha(P.azul, .25 * p); c.lineWidth = 1.5 * U; c.setLineDash([6 * U, 8 * U]); c.beginPath(); c.moveTo(x, y); c.lineTo(cx, cy + 80 * U); c.stroke(); c.setLineDash([]); });
    }
    if (sc.streamAt != null) { // los puntos de la corteza visual salen y forman la imagen que "ve"
      const at = ANC(sc.streamAt, .2), p = eo(lin(t, at, .7)), sw = W * .62, shh = sw * .62, sx = W / 2 - sw / 2, sy = sc.screenY != null ? sc.screenY * H : cy - 640 * U;
      if (p > 0) {
        const from = OCC.map(pp => proj(pp.x, pp.y, pp.z, q)).filter(Boolean), to = []; for (let i = 0; i < 60; i++) to.push([sx + hash(i * 3.1) * sw, sy + hash(i * 5.3) * shh]);
        c.save(); c.globalAlpha = p; stream(c, from, to, t, 140, P.ambar, .8); c.restore();
        c.save(); c.globalAlpha = p; dotImage(c, sx, sy, sw, shh, t, sc.kind || 'paisaje', { reveal: eo(lin(t, at + .2, 1.2)), blur: .35 * (1 - eo(lin(t, at + .6, 1.6))), cols: 34, stroke: P.ambar }); c.restore();
        label(c, sc.screenLabel || 'Lo que ve', W / 2, sy - 34 * U, { color: alpha(P.ambar, .9 * p), size: 22 });
      }
    }
    if (sc.thought) { // nube de pensamiento tachada
      const p = eo(lin(t, ANC(sc.thoughtAt, .2), .6)), x = W / 2, y = cy - 40 * U, rr = 300 * U * (.85 + .15 * p);
      c.save(); c.globalAlpha = p; c.strokeStyle = alpha('#FFFFFF', .55); c.lineWidth = 4 * U; c.setLineDash([2 * U, 12 * U]); c.lineCap = 'round';
      for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283 + t * .2; c.beginPath(); c.arc(x + Math.cos(a) * rr * 1.05, y + Math.sin(a) * rr * .82, rr * .34, 0, 6.283); c.stroke(); }
      c.setLineDash([]); [[.62, 1.05, 34], [.78, 1.3, 20]].forEach(([fx, fy, r]) => { c.beginPath(); c.arc(x + rr * fx, y + rr * fy, r * U, 0, 6.283); c.stroke(); }); c.restore();
      const s = eio(lin(t, ANC(sc.strikeAt, .9), .45)); if (s > 0) { c.save(); c.strokeStyle = P.coral; c.lineWidth = 16 * U; c.lineCap = 'round'; c.beginPath(); const x0 = x - rr * 1.1, y0 = y + rr * .8, x1 = x + rr * 1.1, y1 = y - rr * .8; c.moveTo(x0, y0); c.lineTo(lerp(x0, x1, s), lerp(y0, y1, s)); c.stroke(); c.restore(); }
    }
    if (sc.senses) { // ojo y ondas de sonido que entran al cerebro
      const pe = pop(t, ANC(sc.eyeAt, .1)), ps = pop(t, ANC(sc.earAt, .9)), ey = cy - 560 * U;
      if (pe > 0) { const x = W * .3; c.save(); c.translate(x, ey); c.scale(pe, pe); c.strokeStyle = P.ambar; c.lineWidth = 6 * U; c.beginPath(); c.moveTo(-110 * U, 0); c.quadraticCurveTo(0, -95 * U, 110 * U, 0); c.quadraticCurveTo(0, 95 * U, -110 * U, 0); c.stroke();
        const bl = Math.abs(Math.sin(t * 1.3)) > .97 ? .2 : 1; c.beginPath(); c.arc(Math.sin(t * 1.1) * 10 * U, 0, 36 * U * bl, 0, 6.283); c.fillStyle = P.ambar; c.fill(); c.restore(); label(c, 'Ves', x, ey + 110 * U, { color: P.ambar, size: 26 });
        const from = [[x, ey + 60 * U]], to = OCC.map(pp => proj(pp.x, pp.y, pp.z, q)).filter(Boolean); c.save(); c.globalAlpha = pe; stream(c, from, to, t, 70, P.ambar, .9); c.restore(); }
      if (ps > 0) { const x = W * .7; c.save(); c.translate(x, ey); c.scale(ps, ps); c.strokeStyle = P.violeta; c.lineWidth = 6 * U; c.lineCap = 'round';
        for (let k = 0; k < 9; k++) { const hh = (20 + 70 * Math.abs(Math.sin(t * 6 + k * 1.3))) * U; c.beginPath(); c.moveTo((k - 4) * 24 * U, -hh / 2); c.lineTo((k - 4) * 24 * U, hh / 2); c.stroke(); } c.restore(); label(c, 'Oyes', x, ey + 110 * U, { color: P.violeta, size: 26 });
        const from = [[x, ey + 60 * U]], to = TMP.map(pp => proj(pp.x, pp.y, pp.z, q)).filter(Boolean); c.save(); c.globalAlpha = ps; stream(c, from, to, t, 70, P.violeta, .9); c.restore(); }
    }
  };
  M.name = (c, sc, t) => {
    brainPts(c, t, { cx: W / 2, cy: H * .64, size: 300, dist: 4, yaw: t * .35, pitch: .3, a: .6, step: 2, edges: .3 });
    // escaneo horizontal
    const sy = H * .38 + ((t * .55) % 1) * H * .5; const g = c.createLinearGradient(0, sy - 60 * U, 0, sy); g.addColorStop(0, alpha(P.azul, 0)); g.addColorStop(1, alpha(P.azul, .18)); c.fillStyle = g; c.fillRect(0, sy - 60 * U, W, 60 * U);
    const L = sc.lines || [], size = (sc.size || 104) * U, y0 = H * (sc.y ?? .3), GL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ01#%&';
    L.forEach((ln, li) => { const acc = ln.startsWith('*'), s = ln.replace(/\*/g, ''), at = ANC(sc.at && sc.at[li], .1 + li * .35);
      type(c, 800, size, SANS); const tw = c.measureText(s).width; let x = W / 2 - tw / 2; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
      [...s].forEach((ch, k) => { const tk = at + k * .035, p = lin(t, tk, .35); const cw = c.measureText(ch).width; if (p <= 0) { x += cw; return; }
        const shown = p >= 1 || ch === ' ' ? ch : GL[Math.floor(hash(k * 7 + Math.floor(t * 24)) * GL.length)]; c.fillStyle = p >= 1 ? (acc ? P.azul : P.ink) : alpha(P.violeta, .9); c.fillText(shown, x, y0 + li * size * 1.1); x += cw; });
    });
    (sc.tags || []).forEach((tg, k) => pill(c, tg, W / 2, y0 + L.length * size * 1.1 + 20 * U + k * 54 * U, t, ANC(sc.tagsAt, .7) + k * .25, { align: 'center', color: k ? P.sub : P.violeta }));
  };
  M.film = (c, sc, t) => {
    const kinds = ['cuarto', 'ciudad', 'mar', 'noche', 'paisaje', 'cuarto', 'ciudad'], fw = 360 * U, fh = 240 * U, gap = 40 * U;
    c.save(); c.translate(W / 2, H * .45); c.rotate(-.14);
    for (let row = 0; row < 3; row++) { const dir = row % 2 ? 1 : -1, off = ((t * 160 * U * dir) % ((fw + gap) * 7)), yy = (row - 1) * (fh + 110 * U);
      c.fillStyle = 'rgba(8,10,14,.92)'; c.fillRect(-W * 1.2, yy - fh / 2 - 40 * U, W * 2.4, fh + 80 * U);
      for (let k = -40; k < 40; k++) { c.fillStyle = alpha('#FFFFFF', .22); c.fillRect(k * 46 * U + (off % (46 * U)), yy - fh / 2 - 28 * U, 22 * U, 14 * U); c.fillRect(k * 46 * U + (off % (46 * U)), yy + fh / 2 + 14 * U, 22 * U, 14 * U); }
      for (let k = -4; k < 5; k++) { const x = k * (fw + gap) + (off % (fw + gap)) - fw / 2; dotImage(c, x, yy - fh / 2, fw, fh, t, kinds[(k + 40 + row * 3) % kinds.length], { cols: 22, stroke: '#2A3242', seed: row * 9 + k }); }
    }
    c.restore();
    (sc.tags || []).forEach((tg, k) => { const p = pop(t, ANC(sc.tagsAt && sc.tagsAt[k], .3 + k * .35)); if (p <= 0) return; const y = H * .2 + k * 96 * U; c.save(); c.translate(W / 2, y); c.scale(p, p);
      type(c, 700, 30 * U, LABEL, .12); const tw = c.measureText(tg).width + 60 * U; card(c, -tw / 2, -36 * U, tw, 72 * U, { bg: 'rgba(8,10,14,.92)', stroke: k ? P.violeta : P.azul, r: 36 * U, lw: 2.5 }); label(c, tg, 0, 0, { size: 30, color: k ? P.violeta : P.azul, w: 700 }); c.restore(); });
  };
  M.hours = (c, sc, t) => {
    const val = sc.value || 65, at = ANC(sc.countAt, .2), p = eo(lin(t, at, 1.3)), cy = H * .33;
    big(c, fmt(val * p) + ' ' + (sc.unit || 'h'), W / 2, cy, 230 * U, P.azul);
    label(c, sc.caption || 'por persona', W / 2, cy + 70 * U, { size: 28 });
    const rows = sc.rows || 4, bw = W * .72, x0 = W / 2 - bw / 2;
    for (let k = 0; k < rows; k++) { const y = cy + 180 * U + k * 96 * U, pk = eo(lin(t, at + .15 * k, 1.4)); label(c, 'S' + (k + 1), x0 - 50 * U, y + 14 * U, { color: P.violeta, size: 24 });
      card(c, x0, y, bw, 28 * U, { r: 14 * U }); c.fillStyle = P.azul; rrect(c, x0, y, Math.max(28 * U, bw * pk), 28 * U, 14 * U); c.fill();
      // marcas de sesión
      c.fillStyle = 'rgba(0,0,0,.35)'; for (let s = 1; s < 26; s++) { const xx = x0 + bw * s / 26; if (xx < x0 + bw * pk) c.fillRect(xx, y + 4 * U, 2 * U, 20 * U); } }
    if (sc.total) { const pt = eo(lin(t, ANC(sc.totalAt, 1.4), .5)); c.globalAlpha = pt; big(c, sc.total, W / 2, cy + 180 * U + rows * 96 * U + 80 * U, 64 * U, P.ink, { w: 800 }); c.globalAlpha = 1; }
  };
  M.slice = (c, sc, t) => {
    const tick = sc.tick || 1.49, cx = W / 2 - 60 * U, cy = H * .44, R = 300 * U, ph = (t % tick) / tick;
    // pila de cortes anteriores que se van
    for (let k = 4; k >= 1; k--) { const o = k + ph; c.save(); c.globalAlpha = clamp(.5 - o * .1); slice(c, cx + o * 70 * U, cy - o * 40 * U, R * (1 - o * .05), t - k * tick, { n: 22, tick }); c.restore(); }
    const pin = eback(clamp(ph * 5)); c.save(); c.translate(cx, cy); c.scale(.9 + .1 * pin, .9 + .1 * pin); slice(c, 0, 0, R, t, { n: 26, tick }); c.restore();
    // reloj del muestreo
    const rx = W / 2 + 330 * U, ry = cy + 330 * U, rr = 78 * U; c.strokeStyle = alpha('#FFFFFF', .15); c.lineWidth = 10 * U; c.beginPath(); c.arc(rx, ry, rr, 0, 6.283); c.stroke();
    c.strokeStyle = P.ambar; c.beginPath(); c.arc(rx, ry, rr, -Math.PI / 2, -Math.PI / 2 + ph * 6.283); c.stroke(); big(c, String(tick) + ' s', rx, ry + 16 * U, 44 * U, P.ink);
    label(c, 'Una foto', rx, ry + rr + 40 * U, { size: 22 });
    if (sc.title == null) big(c, 'Cada ' + tick + ' s', W / 2, H * .17, 96 * U, P.ink);
  };
  M.grid = (c, sc, t) => {
    const at = ANC(sc.countAt, .1), p = eio(lin(t, at, 1.6)), n = Math.round(lerp(1, 22, p)), area = W * .86, cell = area / n, x0 = W / 2 - area / 2, y0 = H * .27, rowsN = Math.round(n * 1.05);
    for (let r = 0; r < rowsN; r++) for (let k = 0; k < n; k++) { const sd = r * 31 + k, cxp = x0 + k * cell + cell / 2, cyp = y0 + r * cell + cell / 2; if (cyp > H * .27 + area * 1.05) continue;
      const on = hash(sd * 3 + Math.floor(t / 1.49 * 3)) > .5; c.fillStyle = alpha(on ? P.ambar : '#8EA2B8', on ? .75 : .3); const s = cell * .82;
      if (cell > 60 * U) slice(c, cxp, cyp, s / 2, t + sd, { n: 14 }); else { c.beginPath(); c.ellipse(cxp, cyp, s * .4, s * .47, 0, 0, 6.283); c.fill(); } }
    const v = sc.value || 634000, pv = eo(lin(t, at + .2, 1.5)); c.fillStyle = 'rgba(6,8,12,.82)'; rrect(c, W * .1, H * .08, W * .8, 190 * U, 30 * U); c.fill();
    big(c, (sc.prefix || '') + fmt(v * pv), W / 2, H * .08 + 130 * U, 120 * U, P.azul); label(c, sc.caption || 'fotos del cerebro', W / 2, H * .08 + 170 * U, { size: 22 });
  };
  M.step = (c, sc, t) => {
    const p = eo(lin(t, .05, .7)), x0 = 90 * U, cy = H * .3;
    type(c, 800, 330 * U, SANS, -.04); c.save(); c.globalAlpha = p; c.lineWidth = 3 * U; c.strokeStyle = alpha(P.azul, .9); c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.strokeText(String(sc.num).padStart(2, '0'), x0 + (1 - p) * -60 * U, cy); c.restore(); c.letterSpacing = '0px';
    richText(c, sc.label || '', x0, cy + 150 * U, t, { size: 104 * U, maxW: W - 2 * x0, t0: .25, lh: 1.02 });
    if (sc.sub) pill(c, sc.sub, x0, cy + 230 * U + (sc.label && sc.label.length > 14 ? 110 * U : 0), t, .7, { color: P.violeta });
    brainPts(c, t, { cx: W * .6, cy: H * .56, size: 230, dist: 4, yaw: t * .8 + (sc.num || 0), pitch: .25, form: eio(lin(t, 0, 1.1)), glow: sc.num === 1 ? { in: 1 } : sc.num === 2 ? { occ: .8 } : { tmp: .8 }, edges: .5 });
  };
  M.pretrain = (c, sc, t) => {
    const cols = 4, rows = 3, cell = W * .21, x0 = W / 2 - cols * cell / 2, y0 = H * .14, coreY = H * .53, pc = eo(lin(t, ANC(sc.flowAt, .9), 1.2)), mods = ['EEG', 'MEG', 'fMRI', 'iEEG', 'fNIRS'];
    for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) { const i = r * cols + k, pin = pop(t, .05 + i * .04); if (pin <= 0) continue;
      const cx = x0 + k * cell + cell / 2, cy = y0 + r * cell * .8 + cell / 2, fx = lerp(cx, W / 2, pc * (.25 + .05 * r)), fy = lerp(cy, coreY, pc * .12);
      c.save(); c.translate(fx, fy); c.scale(pin, pin); brainPts(c, t, { cx: 0, cy: 0, size: 70, dist: 4, yaw: t * 1.2 + i, pitch: .3, step: 5, edges: 0, dot: 1.6 }); c.restore();
      label(c, mods[i % 5], fx, fy + cell * .36, { size: 16, a: .55 }); }
    // núcleo: el modelo base
    const pr = pop(t, .4); c.save(); c.translate(W / 2, coreY); c.scale(pr, pr); for (let k = 0; k < 3; k++) { c.strokeStyle = alpha(P.azul, .6 - k * .15); c.lineWidth = 3 * U; c.beginPath(); c.arc(0, 0, (90 + k * 26 + 6 * Math.sin(t * 4 + k)) * U, t * (1 + k * .4), t * (1 + k * .4) + 4.6); c.stroke(); }
    big(c, 'IA', 0, 22 * U, 64 * U, P.ink); c.restore(); label(c, sc.coreLabel || 'Modelo base', W / 2, coreY + 150 * U, { color: P.azul, size: 24 });
    const pts = []; for (let i = 0; i < 12; i++) { const r = Math.floor(i / cols), k = i % cols; pts.push([x0 + k * cell + cell / 2, y0 + r * cell * .8 + cell / 2]); }
    c.save(); c.globalAlpha = pc; stream(c, pts, [[W / 2, coreY]], t, 90, P.azul, 1.1); c.restore();
    (sc.stats || []).forEach(([v, l], k) => { const p = pop(t, ANC(sc.statsAt && sc.statsAt[k], .6 + k * .4)); if (p <= 0) return; const y = coreY + (k ? 300 : 230) * U, x = k ? W * .7 : W * .3;
      c.save(); c.translate(x, H * .69); c.scale(p, p); c.fillStyle = 'rgba(6,8,12,.85)'; rrect(c, -230 * U, -80 * U, 460 * U, 130 * U, 22 * U); c.fill(); big(c, v, 0, 6 * U, 64 * U, k ? P.violeta : P.azul); label(c, l, 0, 32 * U, { size: 18 }); c.restore(); });
  };
  M.mask = (c, sc, t) => {
    const ch = 6, x0 = 80 * U, w = W - 160 * U, y0 = H * .24, gap = 130 * U, fillAt = sc.fillAt != null ? ANC(sc.fillAt, 0) : null, scroll = t * .5;
    for (let k = 0; k < ch; k++) { const y = y0 + k * gap, col = k % 2 ? P.violeta : P.azul;
      label(c, ['EEG', 'MEG', 'fMRI', 'EEG', 'iEEG', 'fMRI'][k], x0, y - 46 * U, { align: 'left', size: 16, a: .5 });
      const f = x => Math.sin(x * 9 + k * 2 + scroll * 6) * .5 + Math.sin(x * 23 + k + scroll * 9) * .3 + Math.sin(x * 51 + k * 4) * .15;
      c.strokeStyle = col; c.lineWidth = 3 * U; c.beginPath(); for (let i = 0; i <= 200; i++) { const x = i / 200, px = x0 + x * w, py = y + f(x) * 40 * U; i ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke();
      for (let s = 0; s < 8; s++) { if (hash(k * 17 + s * 3) > .75) continue; const mx = x0 + s * w / 8, mw = w / 8 - 8 * U, pa = pop(t, ANC(sc.maskAt, .25) + (k * 8 + s) * .012, .35); if (pa <= 0) continue;
        const filled = fillAt != null ? eio(lin(t, fillAt + s * .07, .5)) : 0;
        c.save(); c.translate(mx + mw / 2, y); c.scale(1, pa); c.fillStyle = alpha('#05070B', .96 * (1 - filled * .85)); rrect(c, -mw / 2, -58 * U, mw, 116 * U, 12 * U); c.fill();
        c.strokeStyle = alpha(filled ? P.ambar : '#FFFFFF', filled ? .8 : .22); c.lineWidth = 2 * U; c.stroke(); c.restore();
        if (filled > 0) { c.save(); c.beginPath(); c.rect(mx, y - 60 * U, mw * filled, 120 * U); c.clip(); c.strokeStyle = P.ambar; c.lineWidth = 4 * U; c.setLineDash([10 * U, 6 * U]); c.beginPath();
          for (let i = 0; i <= 30; i++) { const x = (mx - x0 + i / 30 * mw) / w, px = x0 + x * w, py = y + f(x) * 40 * U; i ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke(); c.restore(); }
        else if (pa > .9) { type(c, 800, 44 * U, SANS); c.fillStyle = alpha('#FFFFFF', .35 + .2 * Math.sin(t * 5 + s)); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', mx + mw / 2, y); } }
    }
    const pct = fillAt != null && t > fillAt ? null : (sc.pct || '75 %'); if (pct) { const p = pop(t, ANC(sc.maskAt, .25) + .5); c.save(); c.translate(W / 2, H * .15); c.scale(p, p); big(c, pct, 0, 0, 110 * U, P.coral); c.restore(); label(c, 'de la señal, tapada', W / 2, H * .15 + 44 * U, { a: .75 * p }); }
    else { const p = pop(t, fillAt + .3); c.save(); c.translate(W / 2, H * .15); c.scale(p, p); big(c, 'Adivina', 0, 0, 110 * U, P.ambar); c.restore(); label(c, 'lo que falta', W / 2, H * .15 + 44 * U, { a: .75 }); }
  };
  M.pair = (c, sc, t) => {
    const kinds = ['cuarto', 'mar', 'ciudad', 'noche', 'paisaje'], rowH = 330 * U, speed = 220 * U;
    for (let k = -1; k < 6; k++) { const y = H * .2 + k * rowH - ((t * speed) % rowH) + rowH * .2, p = pop(t, .1 + Math.max(0, k) * .2); if (p <= 0 || y > H * .82) continue;
      const fade = clamp((y - H * .12) / (80 * U)) * clamp((H * .82 - y) / (120 * U)); c.save(); c.globalAlpha = fade;
      const sl = 250 * U; slice(c, W * .24, y + sl / 2, sl / 2 * .9, t + k * 3, { n: 18, seed: k * 5 });
      const fx = W * .5, fw = 380 * U, fh = 250 * U; dotImage(c, fx, y, fw, fh, t, kinds[(k + 10) % 5], { cols: 26, seed: k });
      const lp = eio(lin(t, .3 + Math.max(0, k) * .2, .5)); c.strokeStyle = P.ambar; c.lineWidth = 4 * U; c.beginPath(); c.moveTo(W * .24 + sl * .48, y + sl / 2); c.lineTo(lerp(W * .24 + sl * .48, fx - 10 * U, lp), y + sl / 2); c.stroke();
      c.fillStyle = P.ambar; c.beginPath(); c.arc(W * .24 + sl * .48, y + sl / 2, 9 * U, 0, 6.283); c.arc(fx - 10 * U, y + sl / 2, 9 * U * lp, 0, 6.283); c.fill(); c.restore(); }
    c.fillStyle = 'rgba(6,8,12,.9)'; c.fillRect(0, 0, W, H * .16); label(c, 'Cerebro', W * .24, H * .13, { color: P.violeta, size: 26 }); label(c, 'Pantalla', W * .5 + 190 * U, H * .13, { color: P.ambar, size: 26 });
  };
  M.embed = (c, sc, t) => {
    const fx = W / 2 - 250 * U, fy = H * .12, fw = 500 * U, fh = 320 * U; dotImage(c, fx, fy, fw, fh, t, sc.kind || 'ciudad', { cols: 30 });
    const chips = sc.chips || ['Video', 'Sonido', 'Texto'], cy = H * .43, cw = W * .82 / chips.length;
    chips.forEach((nm, k) => { const p = pop(t, ANC(sc.chipsAt, .3) + k * .15), x = W * .09 + k * cw + cw / 2; if (p <= 0) return; c.save(); c.translate(x, cy); c.scale(p, p);
      card(c, -cw * .44, -50 * U, cw * .88, 100 * U, { stroke: P.violeta, bg: alpha(P.violeta, .08 + .06 * Math.sin(t * 5 + k)) }); label(c, nm, 0, 0, { size: 22, color: P.violeta, w: 700 }); c.restore();
      c.save(); c.globalAlpha = p; stream(c, [[fx + fw / 2, fy + fh]], [[x, cy - 50 * U]], t, 18, P.ambar, 1.2); stream(c, [[x, cy + 50 * U]], [[W / 2, H * .52]], t, 18, P.violeta, 1.2); c.restore(); });
    // vector de números
    const pv = eo(lin(t, ANC(sc.vecAt, .9), .6)), n = 7, cell = 92 * U, vx = W / 2 - n * cell / 2, vy = H * .53;
    for (let k = 0; k < n; k++) { const pk = pop(t, ANC(sc.vecAt, .9) + k * .07); if (pk <= 0) continue; const val = Math.sin(k * 2.3 + Math.floor(t * 6) * .4) * .9;
      c.save(); c.translate(vx + k * cell + cell / 2, vy + cell / 2); c.scale(pk, pk); c.fillStyle = alpha(val > 0 ? P.azul : P.coral, .18 + Math.abs(val) * .5); rrect(c, -cell * .45, -cell * .45, cell * .9, cell * .9, 12 * U); c.fill();
      type(c, 700, 26 * U, LABEL); c.fillStyle = P.ink; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(val.toFixed(2), 0, 0); c.restore(); }
    c.globalAlpha = pv; label(c, sc.vecLabel || 'La escena, en números', W / 2, vy + cell + 40 * U, { size: 22, color: P.azul }); c.globalAlpha = 1;
  };
  const vec = (c, x, y, vals, cell, col, a = 1) => vals.forEach((v, k) => { c.fillStyle = alpha(col, (.15 + Math.abs(v) * .7) * a); rrect(c, x, y + k * cell, cell * .9, cell * .9, 10 * U); c.fill(); });
  M.align = (c, sc, t) => {
    const n = 8, cell = 70 * U, tgt = [...Array(n)].map((_, k) => Math.sin(k * 1.9 + 1)), match = sc.phase === 'match' ? eio(lin(t, ANC(sc.matchAt, .2), 1.8)) : 0;
    if (sc.phase !== 'match') {
      slice(c, W * .2, H * .3, 140 * U, t, { n: 18 }); label(c, 'Cerebro', W * .2, H * .3 + 180 * U, { color: P.violeta });
      // transformer: capas que se encienden en orden
      const lx = W * .5, ly = H * .18; for (let k = 0; k < 6; k++) { const on = ((t * 4 - k) % 6 + 6) % 6 < 1; card(c, lx - 110 * U, ly + k * 68 * U, 220 * U, 54 * U, { stroke: on ? P.azul : alpha('#FFFFFF', .2), bg: on ? alpha(P.azul, .25) : 'rgba(255,255,255,.04)', r: 12 * U }); }
      label(c, 'Transformer', lx, ly + 6 * 68 * U + 30 * U, { color: P.azul });
      stream(c, [[W * .2 + 140 * U, H * .3]], [[lx - 110 * U, ly + 3 * 68 * U]], t, 30, P.violeta, 1.3); stream(c, [[lx + 110 * U, ly + 3 * 68 * U]], [[W * .8, H * .3]], t, 30, P.azul, 1.3);
      const pred = tgt.map((v, k) => Math.sin(k * 3.1 + t * 2) * .8); vec(c, W * .8 - cell / 2, H * .3 - n * cell / 2, pred, cell, P.azul, pop(t, .5)); label(c, 'Predicción', W * .8, H * .3 + n * cell / 2 + 40 * U, { color: P.azul });
    } else {
      const pred = tgt.map((v, k) => lerp(Math.sin(k * 3.1 + t * 2) * .8, v, match)), xa = W * .34, xb = W * .66 - cell, y = H * .14;
      const dx = lerp(0, (xb - xa) / 2 - cell * .1, eio(lin(t, ANC(sc.matchAt, .2) + 1.2, .7)));
      vec(c, xa + dx, y, pred, cell, P.azul); vec(c, xb - dx, y, tgt, cell, P.ambar, .85);
      label(c, 'Predicción', xa + cell / 2, y - 36 * U, { color: P.azul }); label(c, 'Escena real', xb + cell / 2, y - 36 * U, { color: P.ambar });
      // curva de error que baja
      const gx = W * .14, gy = H * .5, gw = W * .72, gh = 230 * U, pe = lin(t, ANC(sc.matchAt, .2), 2.2); card(c, gx - 30 * U, gy - 30 * U, gw + 60 * U, gh + 90 * U, {});
      c.strokeStyle = P.coral; c.lineWidth = 5 * U; c.beginPath(); for (let i = 0; i <= 60 * pe; i++) { const x = i / 60, yy = gy + gh * (1 - (Math.exp(-x * 4) * .9 + .06 + .03 * Math.sin(x * 40))); i ? c.lineTo(gx + x * gw, yy) : c.moveTo(gx + x * gw, yy); } c.stroke();
      label(c, 'Error', gx, gy + gh + 34 * U, { align: 'left', size: 18, color: P.coral }); label(c, 'Entrenamiento →', gx + gw, gy + gh + 34 * U, { align: 'right', size: 18 });
    }
  };
  M.decode = (c, sc, t) => {
    const n = 7, cell = 64 * U, vx = W / 2 - n * cell / 2, vy = H * .1; vec(c, vx, vy, [...Array(n)].map((_, k) => Math.sin(k * 1.9 + t * 1.5)), cell, P.azul);
    // vector horizontal: reacomoda las celdas
    const outs = sc.outs || [{ k: 'video' }, { k: 'sonido' }, { k: 'dialogo' }], play = sc.phase === 'play', cw = W * .29, ch = 380 * U, cy = H * .42;
    outs.forEach((o, i) => { const at = ANC(o.t, .3 + i * .3), p = pop(t, at), x = W * .045 + i * (cw + W * .025); if (p <= 0) return; const cx = x + cw / 2;
      c.save(); c.globalAlpha = clamp(p); stream(c, [[W / 2, vy + n * cell]], [[cx, cy - 20 * U]], t, 24, P.azul, 1.3); c.restore();
      c.save(); c.translate(cx, cy + ch / 2); c.scale(p, p); c.translate(-cx, -cy - ch / 2);
      card(c, x, cy, cw, ch, { stroke: P.violeta });
      const nm = { video: 'Video', sonido: 'Sonido', dialogo: 'Diálogo' }[o.k] || o.k; label(c, nm, cx, cy + 40 * U, { color: P.violeta, w: 700 });
      if (o.k === 'video') dotImage(c, x + 20 * U, cy + 80 * U, cw - 40 * U, cw * .8, t, o.kind || 'cuarto', { cols: 16, blur: play ? .25 : .9, reveal: play ? 1 : .6 });
      else if (o.k === 'sonido') { c.strokeStyle = P.violeta; c.lineWidth = 4 * U; c.lineCap = 'round'; for (let k = 0; k < 13; k++) { const hh = (10 + (play ? 110 : 40) * Math.abs(Math.sin(t * 7 + k * .9) * Math.sin(k * .7 + 1))) * U, xx = x + 30 * U + k * (cw - 60 * U) / 12; c.beginPath(); c.moveTo(xx, cy + 200 * U - hh / 2); c.lineTo(xx, cy + 200 * U + hh / 2); c.stroke(); } }
      else { const txt = o.text || 'Dos personas platican en un café', np = play ? Math.floor(lin(t, at, 1.4) * txt.length) : 0; type(c, 700, 30 * U, SANS); c.fillStyle = P.ink; c.textAlign = 'left'; c.textBaseline = 'top';
        const words = txt.slice(0, np).split(' '); let line = '', yy = cy + 90 * U; words.forEach(wd => { const tl = line ? line + ' ' + wd : wd; if (c.measureText(tl).width > cw - 40 * U) { c.fillText(line, x + 20 * U, yy); line = wd; yy += 40 * U; } else line = tl; }); c.fillText(line, x + 20 * U, yy);
        if (!play) for (let k = 0; k < 4; k++) { c.fillStyle = alpha('#FFFFFF', .12); rrect(c, x + 20 * U, cy + 92 * U + k * 44 * U, (cw - 40 * U) * (.5 + .4 * hash(k + Math.floor(t * 3))), 22 * U, 8 * U); c.fill(); } }
      if (o.gen) label(c, o.gen, cx, cy + ch - 30 * U, { size: 16, a: .5 });
      c.restore(); });
  };
  M.score = (c, sc, t) => {
    const bars = sc.bars || [], bw = 170 * U, gap = 70 * U, bx = W / 2 - (bars.length * bw + (bars.length - 1) * gap) / 2, base = H * .66, top = H * .24, hh = base - top, v2y = v => base - v * hh;
    c.strokeStyle = alpha('#FFFFFF', .15); c.lineWidth = 1.5 * U; c.beginPath(); c.moveTo(80 * U, base); c.lineTo(W - 80 * U, base); c.stroke();
    bars.forEach((b, k) => { const p = eo(lin(t, ANC(b.t, .3 + k * .25), .9)), x = bx + k * (bw + gap), v = b.value * p; c.fillStyle = k === 1 ? P.violeta : P.azul; rrect(c, x, v2y(v), bw, Math.max(2, base - v2y(v)), 18 * U); c.fill();
      if (p > .05) big(c, v.toFixed(2), x + bw / 2, v2y(v) - 24 * U, 64 * U, P.ink); label(c, b.label, x + bw / 2, base + 44 * U, { size: 24 }); });
    const ch = sc.chance ?? .5, pc = eio(lin(t, ANC(sc.chanceAt, .1), .8)); c.strokeStyle = P.coral; c.lineWidth = 4 * U; c.setLineDash([14 * U, 10 * U]); c.beginPath(); c.moveTo(60 * U, v2y(ch)); c.lineTo(60 * U + (W - 120 * U) * pc, v2y(ch)); c.stroke(); c.setLineDash([]);
    c.globalAlpha = pc; label(c, 'Azar', 62 * U, v2y(ch) - 24 * U, { align: 'left', color: P.coral, size: 18 }); label(c, ch.toFixed(2), 62 * U, v2y(ch) + 26 * U, { align: 'left', color: P.coral, size: 18 }); c.globalAlpha = 1;
    if (sc.note) label(c, sc.note, W / 2, H * .195, { size: 19, a: .6 });
  };
  M.gist = (c, sc, t) => {
    const rows = sc.rows || [], rh = 300 * U, y0 = H * .12, fw = 380 * U, fh = 240 * U;
    label(c, 'Lo que vio', W * .29, y0 - 20 * U, { color: P.ambar }); label(c, 'Lo que reconstruyó', W * .71, y0 - 20 * U, { color: P.violeta });
    rows.forEach((r, k) => { const at = ANC(r.t, .2 + k * .5), p = pop(t, at), y = y0 + 30 * U + k * rh; if (p <= 0) return; c.save(); c.globalAlpha = clamp(p);
      dotImage(c, W * .29 - fw / 2, y, fw, fh, t, r.kind || 'paisaje', { cols: 30, stroke: P.ambar, seed: k });
      dotImage(c, W * .71 - fw / 2, y, fw, fh, t + .3, r.kind || 'paisaje', { cols: 18, blur: .6, stroke: P.violeta, seed: k + 5, dot: 1 });
      // etiqueta y palomita al centro
      const ck = eio(lin(t, at + .3, .4)); c.fillStyle = 'rgba(6,8,12,.92)'; rrect(c, W / 2 - 120 * U, y + fh / 2 - 34 * U, 240 * U, 68 * U, 34 * U); c.fill(); c.strokeStyle = P.verde; c.lineWidth = 2.5 * U; c.stroke();
      label(c, r.label, W / 2 + 18 * U, y + fh / 2, { color: P.verde, w: 700, size: 24 }); c.strokeStyle = P.verde; c.lineWidth = 5 * U; c.lineCap = 'round'; c.beginPath(); c.moveTo(W / 2 - 96 * U, y + fh / 2); c.lineTo(W / 2 - 96 * U + 10 * U * Math.min(1, ck * 2), y + fh / 2 + 10 * U * Math.min(1, ck * 2)); if (ck > .5) c.lineTo(W / 2 - 86 * U + 20 * U * (ck - .5) * 2, y + fh / 2 + 10 * U - 22 * U * (ck - .5) * 2); c.stroke();
      c.restore(); });
  };
  M.consent = (c, sc, t) => {
    const cx = W / 2, cy = H * .42;
    // resonador: anillo grande de puntos girando
    c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 360; i++) { const a = i / 360 * 6.283 + t * .4, r = 330 * U + 26 * U * Math.sin(i * .7 + t * 2) * .3; c.fillStyle = alpha('#CBD5E1', .35 + .3 * Math.sin(a * 3 + t)); c.fillRect(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 3 * U, 3 * U); } c.restore();
    brainPts(c, t, { cx, cy, size: 170, dist: 4, yaw: t * .7, pitch: .25, step: 2, edges: .3 });
    const items = sc.items || [['Con tu permiso', 'permiso'], ['Horas en el escáner', 'horas']];
    items.forEach(([txt, a], k) => { const at = ANC(sc.itemsAt && sc.itemsAt[k], .3 + k * .6), p = pop(t, at), y = cy + 420 * U + k * 120 * U; if (p <= 0) return; c.save(); c.translate(W / 2, y); c.scale(p, p);
      card(c, -330 * U, -46 * U, 660 * U, 92 * U, { bg: 'rgba(8,10,14,.9)', stroke: P.verde, r: 46 * U }); const ck = eio(lin(t, at + .25, .35));
      c.strokeStyle = P.verde; c.lineWidth = 3 * U; rrect(c, -300 * U, -20 * U, 40 * U, 40 * U, 8 * U); c.stroke(); if (ck > 0) { c.lineWidth = 6 * U; c.lineCap = 'round'; c.beginPath(); c.moveTo(-292 * U, 0); c.lineTo(-282 * U, 12 * U * ck); c.lineTo(-282 * U + 18 * U * ck, 12 * U - 26 * U * ck); c.stroke(); }
      type(c, 700, 40 * U, SANS); c.fillStyle = P.ink; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(txt, -230 * U, 2 * U); c.restore(); });
  };
  M.monitor = (c, sc, t) => {
    const x = W * .08, y = H * .2, w = W * .84, h = 560 * U; card(c, x, y, w, h, { bg: '#05080C', stroke: alpha(P.verde, .5), r: 30 * U });
    // cuadrícula del monitor
    c.strokeStyle = alpha(P.verde, .08); c.lineWidth = 1; for (let k = 1; k < 12; k++) { c.beginPath(); c.moveTo(x + k * w / 12, y); c.lineTo(x + k * w / 12, y + h); c.stroke(); } for (let k = 1; k < 8; k++) { c.beginPath(); c.moveTo(x, y + k * h / 8); c.lineTo(x + w, y + k * h / 8); c.stroke(); }
    const sayAt = ANC(sc.sayAt, 1.3), m = eio(lin(t, sayAt, .6));
    c.save(); c.beginPath(); c.rect(x + 10 * U, y + 10 * U, w - 20 * U, h - 20 * U); c.clip(); c.strokeStyle = P.verde; c.lineWidth = 5 * U; c.lineJoin = 'round'; c.globalAlpha = 1 - m * .8; c.beginPath();
    for (let i = 0; i <= 300; i++) { const xx = i / 300, ph = (xx * 3 - t * 1.2) % 1, f = ((ph % 1) + 1) % 1; let v = 0; if (f > .42 && f < .46) v = -1.4; else if (f > .46 && f < .5) v = 1.8; else if (f > .5 && f < .53) v = -.5; else v = .08 * Math.sin(f * 30);
      const px = x + xx * w, py = y + h * .5 - v * h * .22; i ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke(); c.restore();
    const say = sc.say || 'Tengo sed', np = Math.floor(lin(t, sayAt + .2, .9) * say.length); if (m > 0) { type(c, 800, 120 * U, SANS); c.fillStyle = alpha(P.verde, m); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(say.slice(0, np), W / 2, y + h / 2); }
    label(c, sc.tag || 'Decodificar para comunicarse', W / 2, y + h + 60 * U, { color: P.verde, size: 22 });
    brainPts(c, t, { cx: W / 2, cy: y - 10 * U, size: 90, dist: 4, yaw: t, pitch: .3, step: 4, edges: 0, dot: 1.4 });
  };

  DRAW.neuro = (c, sc, t) => {
    const cam = sceneCam(sc, t, { x: W / 2, y: H / 2, z: 1 }); background(c, { ...sc, bg: sc.bg || 'plain' }, t, cam);
    // halo central suave
    const g = c.createRadialGradient(W / 2, H * .45, 0, W / 2, H * .45, H * .55); g.addColorStop(0, alpha(sc.red ? P.coral : P.violeta, .09)); g.addColorStop(1, alpha(P.violeta, 0)); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.save(); applyCam(c, cam, t, sc);
    (M[sc.mode] || M.brain)(c, sc, t);
    if (sc.title) richText(c, sc.title, W / 2, H * (sc.titleY ?? .14), t, { size: (sc.titleSize || 92) * U, align: 'center', maxW: W * .88, t0: ANC(sc.titleAt, .12), lh: 1.04 });
    c.restore();
  };
})();
