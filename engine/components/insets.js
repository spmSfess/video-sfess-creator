/** @componente insets
 *  @tipo ayudante
 *  @que Tipo link: dirección oficial grande + código QR que se arma módulo a módulo + pasos numerados (dónde picarle, qué escribir). Panel que sube desde abajo hasta la mitad de la pantalla sobre la escena (que se oscurece y se hunde un poco). Dentro entran documentos en abanico o un dato. Tipos: doc (hojas con título, renglones y una línea marcada), stat (cifra grande con fuente), list (filas numeradas), quote (cita con autor), image (una captura). Sale bajando.
 *  @cuando Cada vez que la voz da un ejemplo, un dato, una fecha o una cita. Funciona en cualquier escena: agrega "insets" a la escena. Úsalo en vez de cortar a otra escena para un dato suelto.
 *  @ejemplo {"type":"iso", "insets":[{"at":"oficial","d":5,"kind":"link","title":"Descarga Node.js","url":"nodejs.org/es/download","qr":"https://nodejs.org/es/download","items":["Elige *LTS*","Descarga el instalador","Siguiente → Finalizar"]}, {"at":"octubre","d":3.2,"kind":"doc","label":"Fuente","title":"Agent Skills","docs":[{"title":"Anuncio","meta":"Octubre 2025","mark":"Skills en Claude"},{"title":"Estándar abierto","meta":"Diciembre 2025","mark":"Estándar abierto"}]}, {"at":"usan","d":2.4,"kind":"stat","value":"3","unit":"niveles","label":"Carga progresiva","source":"Documentación de Anthropic"}]}
 */
function insetPaper(c, x, y, w, h, d, t0, t, k) {
  const p = eo(lin(t, t0, .55)); if (p <= 0) return;
  const rot = (k - 1) * .045 * (1 - .3 * p), dx = (1 - p) * W * .25;
  c.save(); c.translate(x + w / 2 + dx, y + h / 2); c.rotate(rot); c.globalAlpha = clamp(p * 1.6);
  shadow(c, true, 30, 10, 'rgba(15,23,42,.22)'); rrect(c, -w / 2, -h / 2, w, h, 10 * U); c.fillStyle = '#FFFFFF'; c.fill(); shadow(c, false);
  c.strokeStyle = 'rgba(15,23,42,.10)'; c.lineWidth = 1; c.stroke();
  const pad = 30 * U; let yy = -h / 2 + pad;
  if (d.meta) { type(c, 500, 15 * U, LABEL, .12); c.fillStyle = '#64748B'; c.textBaseline = 'top'; c.textAlign = 'left'; c.fillText(String(d.meta).toUpperCase(), -w / 2 + pad, yy); yy += 30 * U; c.letterSpacing = '0px'; }
  if (d.title) { type(c, 700, 30 * U, SANS); c.fillStyle = '#0F172A'; c.textBaseline = 'top'; c.fillText(d.title, -w / 2 + pad, yy, w - 2 * pad); yy += 52 * U; }
  c.fillStyle = 'rgba(15,23,42,.12)'; const nL = Math.max(3, Math.floor((h / 2 - yy - pad) / (22 * U)));
  for (let i = 0; i < nL; i++) { const ly = yy + i * 22 * U, lw = (w - 2 * pad) * (i % 4 === 3 ? .55 : .92 - (i % 3) * .08);
    if (d.mark && i === 1) { const mp = eo(lin(t, t0 + .45, .5)); c.fillStyle = alpha(P.ambar, .35); c.fillRect(-w / 2 + pad - 6 * U, ly - 8 * U, (w - 2 * pad + 12 * U) * mp, 34 * U);
      type(c, 700, 22 * U, SANS); c.fillStyle = '#0F172A'; c.textBaseline = 'top'; c.fillText(d.mark, -w / 2 + pad, ly - 2 * U, w - 2 * pad); c.fillStyle = 'rgba(15,23,42,.12)'; i++; continue; }
    c.fillRect(-w / 2 + pad, ly, lw, 8 * U); }
  c.restore();
}
function drawInsets(c, sc, t) {
  (sc.insets || []).forEach(o => {
    const t0 = o.t ?? 0, d = o.d || 3, pin = lin(t, t0, .6), pout = lin(t, t0 + d, .45); if (pin <= 0 || pout >= 1) return;
    const e = eback(pin) * (1 - eio(pout)), dim = clamp(pin * 1.4) * (1 - eio(pout));
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = `rgba(6,9,18,${.5 * dim})`; c.fillRect(0, 0, W, H);
    const pw = (VERT ? .88 : o.kind === 'stat' || o.kind === 'quote' ? .52 : .66) * W, ph = (VERT ? .5 : .66) * H, px = (W - pw) / 2, py0 = (H - ph) / 2 + (VERT ? 0 : 10 * U), py = lerp(H + 40 * U, py0, e);
    const dark = S.theme === 'oscuro', bg = dark ? '#111827' : P.bg0, ink = dark ? '#F1F5F9' : P.ink, sub = dark ? '#94A3B8' : P.sub;
    shadow(c, true, 80, 30, 'rgba(6,9,18,.45)'); rrect(c, px, py, pw, ph, 26 * U); c.fillStyle = bg; c.fill(); shadow(c, false);
    // cabecera del panel: asa + etiqueta mono + regla
    c.fillStyle = alpha(ink, .18); rrect(c, W / 2 - 34 * U, py + 14 * U, 68 * U, 6 * U, 3 * U); c.fill();
    const hx = px + 44 * U, hy = py + 40 * U; DARKBG = dark; pill(c, o.header || (o.kind !== 'stat' && o.label) || ({ doc: 'Ejemplo', stat: 'Dato', list: 'En concreto', quote: 'Cita', image: 'Ejemplo', link: 'Página oficial' }[o.kind] || 'Ejemplo'), hx, hy, t, t0 + .2, { color: o.color || 'azul' });
    c.strokeStyle = alpha(ink, .1); c.lineWidth = 1; c.beginPath(); c.moveTo(px + 30 * U, hy + 52 * U); c.lineTo(px + pw - 30 * U, hy + 52 * U); c.stroke();
    const bx = px + 44 * U, by = hy + 76 * U, bw = pw - 88 * U, bh = py + ph - by - 36 * U; c.beginPath(); c.rect(px, hy + 54 * U, pw, ph - (hy + 54 * U - py)); c.clip();
    if (o.title && o.kind !== 'stat' && o.kind !== 'link') richText(c, o.title, bx, by + 40 * U, t, { size: 40 * U, maxW: bw, t0: t0 + .3, color: ink });
    const ty = by + (o.title && o.kind !== 'stat' && o.kind !== 'link' ? 76 * U : 0), th = bh - (ty - by);
    if (o.kind === 'stat') {
      const p = eo(lin(t, t0 + .35, .5)); c.globalAlpha = p; type(c, LOOK.dw || 700, (VERT ? 170 : 190) * U, DISPLAY); c.fillStyle = COL(o.color || 'azul'); c.textAlign = 'center'; c.textBaseline = 'alphabetic';
      const vw = c.measureText(o.value || '').width; c.fillText(o.value || '', W / 2 - (o.unit ? 60 * U : 0), by + th * .55 + (1 - p) * 30 * U);
      if (o.unit) { type(c, 600, 40 * U, SANS); c.fillStyle = ink; c.textAlign = 'left'; c.fillText(o.unit, W / 2 + vw / 2 - 40 * U, by + th * .55); }
      richText(c, o.label || o.title || '', W / 2, by + th * .55 + 70 * U, t, { size: 34 * U, weight: 600, color: ink, align: 'center', maxW: bw, t0: t0 + .5 });
      if (o.source) { type(c, 500, 15 * U, LABEL, .12); c.fillStyle = sub; c.textAlign = 'center'; c.fillText(('Fuente · ' + o.source).toUpperCase(), W / 2, by + th - 10 * U); c.letterSpacing = '0px'; }
    } else if (o.kind === 'list') {
      (o.items || []).forEach((it, i) => { const iy = ty + i * 78 * U, p = eo(lin(t, t0 + .35 + i * .18, .45)); if (p <= 0) return; c.globalAlpha = p;
        type(c, 500, 22 * U, LABEL, .08); c.fillStyle = COL(o.color || 'azul'); c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillText(String(i + 1).padStart(2, '0'), bx + (1 - p) * 40 * U, iy + 24 * U); c.letterSpacing = '0px';
        richText(c, it, bx + 70 * U + (1 - p) * 40 * U, iy + 36 * U, t, { size: 34 * U, weight: 500, color: ink, maxW: bw - 80 * U, t0: t0 + .35 + i * .18, step: 0 });
        c.globalAlpha = p * .12; c.fillStyle = ink; c.fillRect(bx, iy + 64 * U, bw, 1); c.globalAlpha = 1; });
    } else if (o.kind === 'link') { // enlace oficial + QR + pasos
      const qs = Math.min(th * .92, (VERT ? bw * .6 : 330 * U)), qx = VERT ? W / 2 - qs / 2 : bx + bw - qs, qy = VERT ? ty + th - qs : ty + (th - qs) / 2, m = o.qrm;
      if (m) { const n = m.length, pd = qs * .08, md = (qs - 2 * pd) / n, pq = eo(lin(t, t0 + .4, .5)); c.save(); c.globalAlpha = pq; shadow(c, true, 24, 8); rrect(c, qx, qy, qs, qs, 18 * U); c.fillStyle = '#FFFFFF'; c.fill(); shadow(c, false); c.fillStyle = '#0B0F19';
        for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) { if (!m[r][k]) continue; const ts = t0 + .45 + (r + k) / (2 * n) * .7; if (t < ts) continue; c.fillRect(qx + pd + k * md, qy + pd + r * md, md + .6, md + .6); } c.restore(); }
      const lw = VERT ? bw : bw - qs - 40 * U; let yy = ty + 10 * U;
      type(c, 800, (VERT ? 40 : 44) * U, SANS); c.fillStyle = COL(o.color || 'azul'); c.textAlign = 'left'; c.textBaseline = 'top'; c.globalAlpha = eo(lin(t, t0 + .3, .4)); c.fillText(o.url || '', bx, yy, lw); c.globalAlpha = 1; yy += 80 * U;
      (o.items || []).forEach((it, i) => { const p = eo(lin(t, t0 + .7 + i * .35, .45)); if (p <= 0) return; c.globalAlpha = p; c.fillStyle = COL(o.color || 'azul'); c.beginPath(); c.arc(bx + 20 * U, yy + i * 70 * U + 20 * U, 20 * U, 0, 7); c.fill();
        type(c, 800, 22 * U, SANS); c.fillStyle = '#FFFFFF'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(i + 1), bx + 20 * U, yy + i * 70 * U + 21 * U);
        richText(c, it, bx + 58 * U, yy + i * 70 * U + 32 * U, t, { size: 32 * U, weight: 600, color: ink, maxW: lw - 60 * U, t0: t0 + .7 + i * .35, step: 0 }); c.globalAlpha = 1; });
    } else if (o.kind === 'quote') {
      const qx = W / 2; type(c, 400, 160 * U, '"ISerif", serif'); c.fillStyle = alpha(COL(o.color || 'azul'), .35); c.textAlign = 'center'; c.fillText('“', qx, by + 90 * U);
      const qh = richText(c, o.text || '', qx, by + 150 * U, t, { size: 46 * U, weight: 400, fam: '"ISerif", serif', color: ink, align: 'center', maxW: bw * .9, t0: t0 + .35, step: .04 });
      if (o.by) { type(c, 500, 17 * U, LABEL, .14); c.fillStyle = sub; c.textAlign = 'center'; c.globalAlpha = eo(lin(t, t0 + .9, .5)); c.fillText('— ' + o.by.toUpperCase(), qx, by + 170 * U + qh); c.letterSpacing = '0px'; }
    } else if (o.kind === 'image' && IMG[o.img]) {
      const im = IMG[o.img], s = Math.min(bw / im.width, th / im.height), iw = im.width * s, ih = im.height * s, p = eo(lin(t, t0 + .3, .6));
      c.save(); c.globalAlpha = p; shadow(c, true, 30, 10); rrect(c, W / 2 - iw / 2, ty + (1 - p) * 40 * U, iw, ih, 12 * U); c.fillStyle = '#fff'; c.fill(); shadow(c, false); c.clip(); c.drawImage(im, W / 2 - iw / 2, ty + (1 - p) * 40 * U, iw, ih); c.restore();
    } else { // doc: hojas en abanico que llegan desde la derecha
      const docs = o.docs || [{ title: o.title, meta: o.meta, mark: o.mark }], n = docs.length, gap = 26 * U, dw = Math.min((bw - gap * (n - 1)) / n, VERT ? bw : 420 * U), dh = Math.min(th, dw * 1.15);
      const total = n * dw + (n - 1) * gap, x0 = W / 2 - total / 2;
      docs.forEach((d, k) => insetPaper(c, x0 + k * (dw + gap), ty + (th - dh) / 2, dw, dh, d, t0 + .3 + k * .22, t, n === 1 ? 1 : k * 2 / (n - 1)));
    }
    DARKBG = false; c.restore();
  });
}
