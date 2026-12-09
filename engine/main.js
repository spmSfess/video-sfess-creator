/* SFESS Video Studio — orquestador: escenas, transiciones, subtítulos, cierre y RENDER(t). */
function drawScene(c, i, t) {
  const sc = S.scenes[i]; sc.idx = i; sc._lt = t - sc.start; sc._dur = sc.end - sc.start;
  DARKBG = SCREENS.has(sc.type) && ['aurora', 'topo'].includes(SHADERS[sc.bg] != null ? sc.bg : (S.codeBg || 'aurora'));
  const demo3d = (sc.stage ?? (S.style === 'demo')) && SCREENS.has(sc.type);
  if (!demo3d) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; (DRAW[sc.type] || drawHook)(c, sc, sc._lt); c.restore(); DARKBG = false; if (sc.insets) drawInsets(c, sc, sc._lt); return; }
  // estilo demo/publicidad: la escena se dibuja sin fondo y se proyecta como objeto 3D sobre el shader
  const lt = sc._lt; cs.setTransform(1, 0, 0, 1, 0, 0); cs.clearRect(0, 0, W, H); NOBG = true; cs.save(); (DRAW[sc.type])(cs, sc, lt); cs.restore(); NOBG = false;
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); background(c, sc, lt, null);
  const read = springCam(sc, 'tilt', lt, tt => { const k = readingAt(sc, tt), e = eo(lin(tt, 0, 1.4)), kf = camAt((sc.tilt || []).map(q => ({ t: q.t ?? 0, d: q.d || 1, x: q.ry ?? -10, y: q.rx ?? 5, z: q.dist ?? 4.2 })), tt, { x: -10, y: 5, z: 4.2 });
    const ry = lerp(-26, kf.x, e), rx = lerp(11, kf.y, e), dd = lerp(5.4, kf.z, e); return k ? { x: ry * .15, y: rx * .2, z: 4.05, w: 3.2 } : { x: ry, y: rx, z: dd, w: 3.2 }; });
  const ry = read.x + Math.sin(lt * .35) * 1.6, rx = read.y + Math.cos(lt * .29) * 1.0;
  stage3d(c, offS, { rx, ry, rz: Math.sin(lt * .2) * .4 }, read.z, Math.sin(lt * .25) * .25);
  c.restore(); DARKBG = false; if (sc.insets) drawInsets(c, sc, lt);
}
const offS = mk(), cs = offS.getContext('2d');

/* ---------- transiciones: nunca un corte ---------- */
const TR = ['rise', 'portal', 'slide', 'portal', 'rise'];
/* tarjeta redondeada con sombra: base de las transiciones motion graphics */
function trCard(img, x, y, w, h, r, sh) {
  ctx.save(); if (sh) { ctx.shadowColor = 'rgba(8,12,24,.35)'; ctx.shadowBlur = 60 * U; ctx.shadowOffsetY = 20 * U; rrect(ctx, x, y, w, h, r); ctx.fillStyle = '#000'; ctx.fill(); ctx.shadowColor = 'transparent'; }
  rrect(ctx, x, y, w, h, r); ctx.clip(); const s = Math.max(w / W, h / H); ctx.drawImage(img, x + w / 2 - W * s / 2, y + h / 2 - H * s / 2, W * s, H * s); ctx.restore();
}
function trDim(img, s, cx, cy, dim, dx = 0, dy = 0) { ctx.drawImage(img, cx - cx * s + dx, cy - cy * s + dy, W * s, H * s); if (dim > 0) { ctx.fillStyle = `rgba(6,9,18,${dim})`; ctx.fillRect(0, 0, W, H); } }
function transition(kind, p, from, to, scB) {
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (kind === 'rise') { // la escena nueva sube como una hoja; la anterior se hunde y se oscurece
    const e = eo(clamp(p * 1.1)), k = 1 - e; trDim(from, 1 - .06 * e, W / 2, H * .3, .35 * e, 0, -40 * U * e);
    const r = 34 * U * k, m = 0; trCard(to, m, H * k * 1.02, W, H, r, true);
  } else if (kind === 'portal') { // un marco de la escena actual crece y se convierte en la siguiente
    const R0 = (scB && scB.portal) || [.32, .26, .36, .48], e = eio(p), x0 = R0[0] * W, y0 = R0[1] * H, w0 = R0[2] * W, h0 = R0[3] * H;
    const q = eo(clamp(p / .35)), x = lerp(x0, 0, e), y = lerp(y0, 0, e), w = lerp(w0, W, e), h = lerp(h0, H, e), s = w / w0;
    // la cámara de la escena anterior empuja hacia el marco
    ctx.save(); ctx.translate(x - x0 * s, y - y0 * s); ctx.scale(s, s); ctx.drawImage(from, 0, 0); ctx.restore();
    ctx.fillStyle = `rgba(6,9,18,${.25 * q * (1 - e)})`; ctx.fillRect(0, 0, W, H);
    const r = 28 * U * (1 - e); ctx.save(); ctx.globalAlpha = q; trCard(to, x, y, w, h, r, e < .95); ctx.restore();
    if (e < .9) { ctx.strokeStyle = alpha(P.ambar, q * (1 - e / .9)); ctx.lineWidth = 3 * U; rrect(ctx, x - 8 * U, y - 8 * U, w + 16 * U, h + 16 * U, r + 8 * U); ctx.stroke(); }
  } else if (kind === 'slide') { // empuje lateral con paralaje: la nueva escena llega como tarjeta
    const e = eio(p); trDim(from, 1 - .05 * e, W / 2, H / 2, .3 * e, -W * .28 * e, 0);
    trCard(to, W * (1 - e), 0, W, H, 30 * U * (1 - e), true);
  } else if (kind === 'whip') {
    const e = eio(p), dx = -e * W; for (let k = 0; k < 5; k++) { const o = (k - 2) * 26 * Math.sin(p * Math.PI); ctx.globalAlpha = k === 2 ? 1 : .25; ctx.drawImage(from, dx + o, 0); ctx.drawImage(to, dx + W + o, 0); }
  } else if (kind === 'wipe') {
    ctx.drawImage(from, 0, 0); const e = eio(p), X = lerp(-W * .3, W * 1.3, e);
    ctx.save(); ctx.beginPath(); ctx.moveTo(X - H * .4, H); ctx.lineTo(X + H * .4, 0); ctx.lineTo(-W, 0); ctx.lineTo(-W, H); ctx.closePath(); ctx.clip(); ctx.drawImage(to, 0, 0); ctx.restore();
    ctx.strokeStyle = P.ambar; ctx.lineWidth = 14 * U; ctx.beginPath(); ctx.moveTo(X - H * .4, H); ctx.lineTo(X + H * .4, 0); ctx.stroke();
  } else if (kind === 'iris') {
    ctx.drawImage(from, 0, 0); const r = eio(p) * Math.hypot(W, H) * .6; ctx.save(); ctx.beginPath(); ctx.arc(W / 2, H / 2, Math.max(1, r), 0, 7); ctx.clip(); ctx.drawImage(to, 0, 0); ctx.restore();
    ctx.strokeStyle = alpha(P.azul, 1 - p); ctx.lineWidth = 10 * U; ctx.beginPath(); ctx.arc(W / 2, H / 2, Math.max(1, r), 0, 7); ctx.stroke();
  } else if (kind === 'fade') { ctx.drawImage(from, 0, 0); ctx.globalAlpha = eio(p); ctx.drawImage(to, 0, 0); }
  else { // zoom-through
    const e = eio(p); if (e < .55) { const s = 1 + e * 1.6; for (let k = 0; k < 3; k++) { ctx.globalAlpha = k ? .3 : 1; const ss = s * (1 + k * .03); ctx.drawImage(from, W / 2 - W * ss / 2, H / 2 - H * ss / 2, W * ss, H * ss); } }
    const q = clamp((e - .35) / .65); if (q > 0) { const s = lerp(.7, 1, eo(q)); ctx.globalAlpha = clamp(q * 1.8); ctx.drawImage(to, W / 2 - W * s / 2, H / 2 - H * s / 2, W * s, H * s); }
  }
  ctx.restore();
}

/* ---------- subtítulos ---------- */
function drawSubs(t) {
  const G = S.subs || []; let g = null; for (const x of G) { if (t >= x.s - .05 && t < x.e) { g = x; break; } } if (!g) return;
  // estilo: caja negra semitransparente pegada al texto, letras blancas; la palabra que se dice en blanco pleno y las demás un poco atenuadas
  const fs = (VERT ? 64 : 46) * U, maxW = W * (VERT ? .84 : .7);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); type(ctx, 700, fs, SANS, -.01); ctx.textBaseline = 'alphabetic';
  const words = g.words.map(w => ({ ...w, d: w.w })); const sp = ctx.measureText(' ').width; const lines = [[]]; let lw = 0;
  words.forEach(w => { w.wd = ctx.measureText(w.d).width; if (lw > 0 && lw + sp + w.wd > maxW) { lines.push([]); lw = 0; } lines[lines.length - 1].push(w); lw += (lw ? sp : 0) + w.wd; });
  const lh = fs * 1.2, totalH = lines.length * lh, baseY = VERT ? H * .74 : H - 64 * U - totalH;
  const fade = eo(lin(t, g.s - .05, .2)), widths = lines.map(l => l.reduce((a, w) => a + w.wd, 0) + sp * (l.length - 1));
  // caja negra semitransparente redondeada que crece con cada palabra; las palabras entran subiendo y salen bajando
  const px = 16 * U, py = 4 * U, rad = 16 * U, out = eio(lin(t, g.e - .24, .24));
  const rv = w => eo(lin(t, w.s - .06, .2));        // entrada de cada palabra
  let ai = -1; words.forEach((w, k) => { if (t >= w.s - .03) ai = k; });
  lines.forEach((ln, li) => {
    const x0 = W / 2 - widths[li] / 2, y0 = baseY + li * lh;
    let rw = 0; ln.forEach((w, j) => { rw += (w.wd + (j ? sp : 0)) * rv(w); }); if (rw <= .5) return;
    ctx.globalAlpha = 1 - out; ctx.fillStyle = 'rgba(0,0,0,0.62)'; rrect(ctx, x0 - px, y0 - py + out * 6 * U, rw + 2 * px, lh + 2 * py, rad); ctx.fill(); ctx.save(); ctx.clip();
    let x = x0; const y = y0 + fs * .95;
    ln.forEach((w, j) => { const k = words.indexOf(w), p = rv(w), q = clamp(out * 1.6 - j * .08); if (p > 0) {
        ctx.globalAlpha = p * (1 - q); ctx.fillStyle = k === ai ? '#FFFFFF' : 'rgba(255,255,255,0.8)';
        ctx.fillText(w.d, x, y + (1 - p) * fs * .4 + q * fs * .35); }
      x += w.wd + sp; });
    ctx.restore();
  });
  ctx.restore(); ctx.letterSpacing = '0px';
}

/* ---------- cierre: caqui pintado con ASCII + camaleón + logo que cambia de color + QR ---------- */
const K = { base: '#E6D9B8', paint: '#D2C094', deep: '#A8925F', ink: '#262214', plate: '#FBF6E9', wave: ['#3F5A26', '#1E6E77', '#5A3EB0', '#B5532B', '#8A6A12', '#3F5A26'] };
const RAMP = ' .:-=+*#%@';
const waveCol = x => { x = ((x % 1) + 1) % 1; const n = K.wave.length - 1, i = Math.floor(x * n), f = x * n - i; return mix(K.wave[i], K.wave[i + 1], f); };
function drawOutro(u) {
  const B = S.brand, cell = 22 * U, cwid = cell * .6, cols = Math.ceil(W / cwid), rows = Math.ceil(H / cell);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  // 1) el fondo se pinta de caqui con brochazos de caracteres ASCII
  ctx.font = font(700, cell * .95, MONO); ctx.textBaseline = 'top'; ctx.textAlign = 'left';
  if (u < 1.9) {
    for (let r = 0; r < rows; r++) {
      const band = Math.floor(r / 3), dir = band % 2, wob = Math.sin(band * 1.7) * .06;
      for (let k = 0; k < cols; k++) {
        const xn = k / cols, ts = band * .03 + (dir ? 1 - xn : xn) * .85 + wob + hash(r * 131 + k) * .1, q = (u - ts) / .3;
        if (q <= 0) continue; const x = k * cwid, y = r * cell;
        if (q >= 1) { ctx.fillStyle = K.base; ctx.fillRect(x, y, cwid + 1, cell + 1); continue; }
        ctx.fillStyle = alpha(K.base, q * .85); ctx.fillRect(x, y, cwid + 1, cell + 1);
        ctx.fillStyle = mix(K.deep, K.paint, q); ctx.fillText(RAMP[Math.min(9, 1 + Math.floor(q * 9))], x, y);
      }
    }
  } else { ctx.fillStyle = K.base; ctx.fillRect(0, 0, W, H); }
  if (u > 1.2) { const a = clamp((u - 1.2) / .6) * .5; ctx.fillStyle = alpha(K.deep, a * .45);
    for (let i = 0; i < 220; i++) { const x = hash(i * 3.1) * W, y = ((hash(i * 7.7) * H - u * 12 * (.4 + hash(i))) % H + H) % H; ctx.fillText(RAMP[1 + Math.floor(hash(i * 5 + Math.floor(u * 3)) * 4)], x, y); } }
  // 2) SFESS grande, pintado letra por letra con brocha ASCII
  const lg = B.logo, nr = lg.length, nc = lg[0].length;
  const lf = (VERT ? 39 : 56) * U, lw = lf * .602, ll = lf * 1.12, lgW = nc * lw, lgH = nr * ll;
  const lgX = (W - lgW) / 2, lgY = VERT ? 470 * U : 120 * U;
  const letters = Math.max(1, Math.round(nc / 8)), T0 = 1.0, PER = .34;
  const isFill = g => g === '█', isEdge = g => g !== ' ' && g !== '█';
  const cellT = (r, k) => { const L = Math.min(letters - 1, Math.floor(k / 8)); return T0 + L * PER + (r / nr) * .24 + ((k % 8) / 8) * .07 + hash(r * 50 + k) * .04; };
  // salpicaduras alrededor de cada letra
  for (let i = 0; i < 70; i++) { const L = i % letters, ts = T0 + L * PER + .1 + hash(i) * .2; if (u < ts) continue;
    const x = lgX + (L * 8 + 4) * lw + (hash(i * 3) - .5) * 9 * lw, y = lgY + lgH / 2 + (hash(i * 5) - .5) * lgH * 1.5; const sp = eo((u - ts) / .25);
    ctx.fillStyle = alpha(waveCol(L / letters * .6), .55 * sp); ctx.font = font(700, lf * (.3 + hash(i * 7) * .4), MONO); ctx.fillText(hash(i * 9) > .5 ? '•' : '·', x, y); }
  ctx.font = font(700, lf, MONO); ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
  const shine = ((u - 3.2) % 2.6) / 2.6; // brillo diagonal que se repite
  // sombra 3D (los trazos ╗║═╝): se "seca" después del relleno
  lg.forEach((row, r) => [...row].forEach((g, k) => { if (!isEdge(g)) return; const ts = cellT(r, k) + .38; if (u < ts) return;
    const p = eo((u - ts) / .3); ctx.fillStyle = alpha('#3B3420', .85 * p); ctx.fillText(g, lgX + k * lw + lw / 2 + (1 - p) * 6, lgY + r * ll + ll / 2 + (1 - p) * 6); }));
  // relleno con brocha: densidad creciente → pintura húmeda → color de marca en ola
  lg.forEach((row, r) => [...row].forEach((g, k) => { if (!isFill(g)) return; const ts = cellT(r, k); if (u < ts) return;
    const q = (u - ts) / .26, x = lgX + k * lw + lw / 2, y = lgY + r * ll + ll / 2, L = Math.floor(k / 8);
    let gl = g, col;
    if (q < 1) { gl = RAMP[Math.min(9, 2 + Math.floor(q * 8))]; col = mix('#FFF3C4', waveCol(L / letters * .6), q); }
    else { const w = u * .2 - (k + r * 1.5) / (nc + 9); col = waveCol(w); const sd = (k / nc + r / nr * .3) - shine * 1.6 + .2; if (u > 3.2 && Math.abs(sd) < .12) col = mix(col, '#FFFFFF', .3 * Math.cos(Math.abs(sd) / .12 * Math.PI / 2)); }
    ctx.fillStyle = col; ctx.fillText(gl, x, y); }));
  // cabeza de la brocha que recorre cada letra
  for (let L = 0; L < letters; L++) { const a = T0 + L * PER, p = (u - a) / (PER + .2); if (p < 0 || p > 1) continue;
    const bx = lgX + (L * 8 + 1 + p * 5) * lw, by = lgY + lgH * (.1 + p * .85); ctx.save(); ctx.globalAlpha = Math.sin(p * Math.PI);
    shadow(ctx, true, 24, 0, 'rgba(255,240,200,.9)'); ctx.fillStyle = '#FFF8E1'; ctx.beginPath(); ctx.ellipse(bx, by, lw * 1.2, ll * .5, -.5, 0, 7); ctx.fill(); shadow(ctx, false); ctx.restore(); }
  // chorreados de pintura bajo algunas columnas
  for (let i = 0; i < 9; i++) { const k = Math.floor(hash(i * 13 + 2) * nc); if (!isFill(lg[nr - 2][k] || ' ') && !isFill(lg[nr - 1][k] || ' ')) continue;
    const ts = cellT(nr - 1, k) + .3, len = 1 + Math.floor(hash(i * 17) * 3); if (u < ts) continue; const d = eo((u - ts) / .9) * len;
    const x = lgX + k * lw + lw / 2, col = waveCol(u * .2 - k / (nc + 9));
    for (let j = 0; j < Math.ceil(d); j++) { ctx.globalAlpha = clamp(d - j) * (1 - j / (len + 1) * .5); ctx.fillStyle = col; ctx.fillText(j === Math.ceil(d) - 1 ? '▾' : '│', x, lgY + lgH + j * ll * .55 + ll * .1); }
    ctx.globalAlpha = 1; }
  // 3) lema en máscara + brochazo subrayado
  const tg = B.tag || '', tfs = (VERT ? 58 : 50) * U, spc = 26 * U, tY = lgY + lgH + (VERT ? 140 : 120) * U;
  if (u > 2.7 && tg) { ctx.font = font(800, tfs); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    const ws = [...tg].map(ch => ctx.measureText(ch).width), tw = ws.reduce((a, b) => a + b, 0) + spc * (tg.length - 1); let x = W / 2 - tw / 2;
    [...tg].forEach((chr, i) => { const p = eo(lin(u, 2.75 + i * .05, .45)); ctx.save(); ctx.beginPath(); ctx.rect(x - 2, tY - tfs, ws[i] + 4, tfs * 1.3); ctx.clip(); ctx.fillStyle = K.ink; ctx.fillText(chr, x, tY + (1 - p) * tfs * 1.2); ctx.restore(); x += ws[i] + spc; });
    const e = eo(lin(u, 3.1, .7)), ux = W / 2 - tw / 2 - 20 * U, uw = (tw + 40 * U) * e; ctx.font = font(700, 24 * U, MONO); ctx.textBaseline = 'middle';
    for (let x2 = 0; x2 < uw; x2 += 14 * U) { ctx.fillStyle = waveCol(u * .2 + x2 / tw * .3); ctx.fillText(x2 > uw - 30 * U ? '▒' : '█', ux + x2, tY + 32 * U + Math.sin(x2 * .02) * 3); } }
  // 4) QR + llamada a la acción
  const qr = S.qr; if (qr && u > 3.4) {
    const n = qr.length, qs = (VERT ? 470 : 300) * U, pad = qs * .09, mod = (qs - pad * 2) / n;
    const qx = VERT ? (W - qs) / 2 : W - qs - 150 * U, qy = VERT ? 1110 * U : H - qs - 90 * U;
    const p = eback(lin(u, 3.4, .5)); ctx.save(); ctx.translate(qx + qs / 2, qy + qs / 2); ctx.scale(.6 + .4 * p, .6 + .4 * p); ctx.rotate((1 - p) * -.1); ctx.translate(-qs / 2, -qs / 2);
    shadow(ctx, true, 36, 14, 'rgba(38,34,20,.28)'); rrect(ctx, 0, 0, qs, qs, 22 * U); ctx.fillStyle = K.plate; ctx.fill(); shadow(ctx, false);
    ctx.font = font(700, mod * 1.05, MONO); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) { if (!qr[r][k]) continue; const ts = 3.55 + (r + k) / (2 * n) * .9 + hash(r * 77 + k) * .1; if (u < ts) continue;
      if (u < ts + .2) { ctx.fillStyle = K.deep; ctx.fillText(RAMP[3 + Math.floor(hash(r + k * 3 + Math.floor(u * 20)) * 6)], pad + k * mod + mod / 2, pad + r * mod + mod / 2); }
      else { ctx.fillStyle = '#1A1810'; ctx.fillRect(pad + k * mod - .3, pad + r * mod - .3, mod + .6, mod + .6); } }
    ctx.restore();
    const tx = VERT ? W / 2 : 150 * U, al = VERT ? 'center' : 'left', ty = VERT ? qy + qs + 190 * U : H - 150 * U;
    ctx.textAlign = al; ctx.textBaseline = 'alphabetic';
    const a1 = eo(lin(u, 3.7, .5)); ctx.globalAlpha = a1; ctx.font = font(600, (VERT ? 44 : 40) * U); ctx.fillStyle = K.ink; ctx.fillText(B.cta || 'Aprende más en', tx, ty - (VERT ? 80 : 90) * U + (1 - a1) * 20);
    const a2 = eo(lin(u, 3.95, .5)); ctx.globalAlpha = a2; ctx.font = font(800, (VERT ? 104 : 112) * U); ctx.fillStyle = K.ink; ctx.fillText(B.url, tx, ty + 30 * U + (1 - a2) * 30);
    const uw = ctx.measureText(B.url).width, e = eo(lin(u, 4.3, .6)); ctx.globalAlpha = 1; ctx.fillStyle = waveCol(u * .2 + .3);
    ctx.fillRect(VERT ? tx - uw / 2 : tx, ty + 56 * U, uw * e, 10 * U);
    if (B.sub) { const a3 = eo(lin(u, 4.6, .5)); ctx.globalAlpha = a3; ctx.font = font(600, 32 * U); ctx.fillStyle = alpha(K.ink, .75); ctx.fillText(B.sub, tx, ty + 130 * U); ctx.globalAlpha = 1; }
    if (!VERT) { ctx.globalAlpha = eo(lin(u, 4.1, .5)) * .8; ctx.font = font(600, 24 * U); ctx.textAlign = 'center'; ctx.fillStyle = K.ink; ctx.fillText('Escanéame', qx + qs / 2, qy + qs + 40 * U); ctx.globalAlpha = 1; }
  }
  const fo = lin(u, (S.outro.dur || 8) - .5, .5); if (fo > 0) { ctx.fillStyle = alpha(K.base, fo); ctx.fillRect(0, 0, W, H); }
  ctx.restore();
}

/* ---------- capas fijas ---------- */
function overlays(t) {
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  let cur = S.scenes[0]; S.scenes.forEach(x => { if (t >= x.start) cur = x; });
  const plain = cur.type === 'hook' || cur.type === 'section';   // estas ya llevan su hoja técnica con firma
  if (S.watermark !== false && !plain) { type(ctx, 500, 15 * U, LABEL, .22); ctx.textAlign = 'right'; ctx.textBaseline = 'top'; ctx.fillStyle = SCREENS.has(cur.type) ? 'rgba(255,255,255,.5)' : alpha(P.ink, .4); ctx.fillText((S.brand.name || 'SFESS') + ' / ' + (S.brand.tag || 'EDU'), W - 60 * U, (VERT ? 90 : 44) * U); ctx.letterSpacing = '0px'; }
  if (S.progress) { const p = clamp(t / S.outro.start); ctx.fillStyle = alpha(P.ambar, .9); ctx.fillRect(0, 0, W * p, 7 * U); }
  ctx.restore();
  cur._lt = t - cur.start; cur._dur = cur.end - cur.start; drawStepTracker(cur, t); drawCtas(cur, t);
}
/* modo acuarela: grano de papel y viñeta cálida sobre todo el cuadro (no sobre pantallas) */
function artOverlay(t) {
  if (S.art !== 'acuarela') return; let cur = S.scenes[0]; S.scenes.forEach(x => { if (t >= x.start) cur = x; }); if (SCREENS.has(cur.type) || cur.type === 'hook') return;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = .55; ctx.fillStyle = ctx.createPattern(paperTexture(), 'repeat'); ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; const v = ctx.createRadialGradient(W / 2, H / 2, H * .45, W / 2, H / 2, H * 1.05); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(70,45,20,.18)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H); ctx.restore();
}

/* ---------- deriva de cámara: nada se queda quieto (zoom y paneo lentos en toda escena; "drift": 0 lo apaga) ---------- */
const offD = mk(), cd = offD.getContext('2d');
function drift(cv, sc, t) {
  const k = sc.drift ?? S.drift ?? 1; if (!k) return;
  const p = clamp((t - sc.start) / Math.max(1, sc.end - sc.start)), e = p * p * (3 - 2 * p), dir = (sc.idx || 0) % 2 ? 1 : -1;
  const z = 1 + .045 * k * e, dx = dir * 16 * U * k * (e - .5), dy = -8 * U * k * (e - .5);
  cd.setTransform(1, 0, 0, 1, 0, 0); cd.clearRect(0, 0, W, H); cd.drawImage(cv, 0, 0);
  const g = cv.getContext('2d'); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
  g.translate(W / 2 + dx, H / 2 + dy); g.scale(z, z); g.translate(-W / 2, -H / 2); g.drawImage(offD, 0, 0); g.restore();
}
/* ---------- RENDER(t) ---------- */
const TW0 = .4, TW1 = .55;
window.RENDER = t => {
  const sc = S.scenes, o0 = S.outro.start;
  const promo = S.outro.kind === 'promo';
  if (t >= o0 + (promo ? .6 : 1.9)) { promo ? drawPromoOutro(t - o0) : drawOutro(t - o0); return; }
  let i = 0; for (let k = 0; k < sc.length; k++) if (t >= sc[k].start) i = k;
  const nx = sc[i + 1];
  let a = -1, b = -1, p = 0;
  if (nx && t > nx.start - TW0) { a = i; b = i + 1; p = (t - (nx.start - TW0)) / (TW0 + TW1); }
  else if (i > 0 && t < sc[i].start + TW1) { a = i - 1; b = i; p = (t - (sc[i].start - TW0)) / (TW0 + TW1); }
  if (a >= 0) { drawScene(ca, a, t); drift(offA, sc[a], t); drawScene(cb, b, t); drift(offB, sc[b], t); transition(sc[b].tr || TR[b % TR.length], clamp(p), offA, offB, sc[b]); }
  else { drawScene(ca, i, t); drift(offA, sc[i], t); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(offA, 0, 0); ctx.restore(); }
  artOverlay(t); overlays(t);
  if (t < o0 + .2) drawSubs(t);
  if (t >= o0) { if (promo) { ctx.save(); ctx.globalAlpha = eo(lin(t - o0, 0, .6)); drawPromoOutro(t - o0); ctx.restore(); } else drawOutro(t - o0); }
};

/* ---------- precarga ---------- */
window.READY = (async () => {
  const srcs = new Set(); if (S.outro && S.outro.img) srcs.add(S.outro.img);
  const walk = o => { if (Array.isArray(o)) o.forEach(walk); else if (o && typeof o === 'object') { for (const k in o) { if ((k === 'img' || k === 'avatar') && typeof o[k] === 'string') srcs.add(o[k]); else walk(o[k]); } } }; walk(S.scenes);
  await Promise.all([...srcs].map(src => new Promise(res => { const im = new Image(); im.onload = () => { IMG[src] = im; res(); }; im.onerror = () => { console.warn('no carga', src); res(); }; im.src = src; })));
  await Promise.all(['400 20px ISans', '700 20px ISans', '400 20px GMono', '700 20px GMono', '400 20px JBM', '700 20px JBM', '400 20px Marker', '400 20px ISerif', 'italic 400 20px ISerif', '700 20px Bricolage', '700 20px BigSh', '400 20px Round', '600 20px Round', '800 20px Round', '500 20px Fred', '700 20px Fred'].map(f => document.fonts.load(f)));
  window.RENDER(S.poster ?? 1.2); return true;
})();
