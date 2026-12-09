/** @componente roadmap
 *  @tipo escena
 *  @que Por defecto se dibuja con el estilo bento (tarjetas hueso, titular en dos tonos, mini interfaz por paso: "mock" o "img"); "style":"clasico" usa las tarjetas anteriores. "En este video vas a ver…" al estilo de los grandes canales: título grande, camino que se traza y tarjetas redondeadas numeradas (paso 1, 2, 3…) que suben una a una cuando la voz las nombra, cada una con un icono oficial o una mini escena opcional. El último paso puede ir tapado ("tease": true) para dejar la intriga del final. Los pasos alimentan el indicador "Paso 2 de 3" que se ve arriba al centro en las escenas con "step".
 *  @cuando Justo después del gancho (segundos 3 a 10) en videos de explicación, tutoriales y listas. Luego marca cada escena con "step": n para que el espectador sepa dónde va.
 *  @ejemplo {"type":"roadmap","title":"En este video","steps":[{"title":"Qué es una skill","at":"qué","img":"icons/claude.svg"},{"title":"Cómo la usa el agente","at":"cómo"},{"title":"La tuya, gratis","at":"final","tease":true}]}
 */
/** @componente ctas
 *  @tipo ayudante
 *  @que Llamado a la acción en tarjeta redondeada que entra deslizando arriba a la izquierda (no tapa subtítulos): texto corto, línea secundaria opcional e icono oficial opcional. Sale solo.
 *  @cuando En los primeros segundos ("quédate al final: te regalo…", "comenta X") y antes del cierre. Máximo 2 por video. Agrega "ctas" a cualquier escena.
 *  @ejemplo {"type":"hook","ctas":[{"at":"skill","d":3.2,"text":"Quédate al final","sub":"te regalo la skill","img":"icons/claude.svg"}]}
 */
function drawRoadmap(c, sc, t) {
  if ((sc.style || S.planStyle || 'bento') === 'bento' && typeof drawRoadmapBento === 'function') return drawRoadmapBento(c, sc, t);  // estilo de plan por defecto
  const cam = sceneCam(sc, t, { x: W / 2, y: H / 2, z: 1 + .02 * clamp(t / sc._dur) });
  background(c, { ...sc, bg: sc.bg || 'plain' }, t, cam); c.save(); applyCam(c, cam, t, sc);
  const steps = sc.steps || [], n = steps.length || 1, dk = DARKBG || S.theme === 'oscuro', ink = dk ? '#F1F5F9' : P.ink;
  const tsize = (VERT ? 86 : 92) * U; richText(c, sc.title || 'En este video', W / 2, (VERT ? H * .16 : H * .2), t, { size: tsize, align: 'center', maxW: W * .86, t0: .05 });
  const ta = (s, i) => s.t ?? (.5 + i * .6);
  // posiciones: fila en horizontal, columna en vertical
  const pos = steps.map((s, i) => VERT ? [W / 2, H * (.32 + i * (.5 / Math.max(1, n - 1 || 1)))] : [W * (.5 + (i - (n - 1) / 2) * (.8 / n)), H * .56]);
  const cw = VERT ? W * .78 : Math.min(W * .8 / n - 34 * U, 430 * U), ch = VERT ? Math.min(H * .5 / n - 30 * U, 220 * U) : 300 * U;
  // camino punteado que se traza entre tarjetas
  c.save(); c.strokeStyle = alpha(ink, .25); c.lineWidth = 4 * U; c.setLineDash([2, 14 * U]); c.lineCap = 'round';
  for (let i = 1; i < n; i++) { const p = eio(lin(t, ta(steps[i], i) - .25, .5)); if (p <= 0) continue; const [x0, y0] = pos[i - 1], [x1, y1] = pos[i]; c.beginPath(); c.moveTo(x0, y0); c.lineTo(lerp(x0, x1, p), lerp(y0, y1, p)); c.stroke(); }
  c.restore();
  steps.forEach((s, i) => {
    const p = lin(t, ta(s, i), .6); if (p <= 0) return; const e = eback(p), [x, y] = pos[i], cx = x - cw / 2, cy = y - ch / 2 + (1 - Math.min(1, e)) * 80 * U;
    const now = (sc.steps[i + 1] ? t < ta(sc.steps[i + 1], i + 1) : true) && t >= ta(s, i), col = COL(s.color || ['azul', 'coral', 'verde', 'violeta', 'ambar'][i % 5]);
    c.save(); c.globalAlpha = clamp(p * 2);
    shadow(c, true, now ? 50 : 30, now ? 18 : 10, 'rgba(15,23,42,.18)'); rrect(c, cx, cy, cw, ch, 28 * U); c.fillStyle = dk ? '#151A21' : '#FFFFFF'; c.fill(); shadow(c, false); if (dk) { c.strokeStyle = 'rgba(255,255,255,.08)'; c.lineWidth = 1.5; rrect(c, cx, cy, cw, ch, 28 * U); c.stroke(); }
    if (now) { c.strokeStyle = col; c.lineWidth = 4 * U; rrect(c, cx, cy, cw, ch, 28 * U); c.stroke(); }
    // número grande en círculo
    const r = (VERT ? 44 : 50) * U, nx = VERT ? cx + 40 * U + r : x, ny = VERT ? y : cy + 34 * U + r;
    c.fillStyle = col; c.beginPath(); c.arc(nx, ny, r, 0, 7); c.fill();
    type(c, 800, r * 1.05, SANS); c.fillStyle = '#FFFFFF'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s.tease ? '?' : String(i + 1), nx, ny + 2 * U);
    const tx = VERT ? nx + r + 30 * U : x, ty = VERT ? y - 18 * U : ny + r + 54 * U, al = VERT ? 'left' : 'center', mw = VERT ? cw - (tx - cx) - 30 * U : cw - 40 * U;
    if (s.tease) { c.save(); c.filter = 'blur(10px)'; richText(c, s.title || '', tx, ty, 99, { size: (VERT ? 40 : 38) * U, align: al, maxW: mw, color: ink }); c.restore();
      type(c, 600, 22 * U, SANS); c.fillStyle = alpha(ink, .6); c.textAlign = al; c.textBaseline = 'alphabetic'; c.fillText('Al final del video', tx, ty + 50 * U); }
    else { richText(c, s.title || '', tx, ty, t, { size: (VERT ? 40 : 38) * U, align: al, maxW: mw, t0: ta(s, i) + .15, color: ink });
      if (s.sub) { type(c, 500, 22 * U, SANS); c.fillStyle = alpha(ink, .6); c.textAlign = al; c.textBaseline = 'alphabetic'; c.fillText(s.sub, tx, ty + 50 * U, mw); } }
    if (s.img && IMG[s.img]) { const im = IMG[s.img], z = (VERT ? 54 : 60) * U; c.drawImage(im, VERT ? cx + cw - z - 30 * U : cx + cw - z - 24 * U, VERT ? y - z / 2 : cy + 24 * U, z, z * im.height / im.width); }
    c.restore();
  });
  c.restore();
}
DRAW.roadmap = drawRoadmap;

/* indicador "Paso 2 de 3 · título" arriba a la izquierda en escenas con "step" */
function drawStepTracker(sc, t) {
  const rm = S.scenes.find(s => s.type === 'roadmap'); if (!rm || !sc.step) return;
  const n = rm.steps.length, k = sc.step, st = rm.steps[k - 1] || {}, a = eo(lin(sc._lt, .3, .5)) * (1 - eio(lin(sc._lt, sc._dur - .4, .3)));
  if (a <= 0) return; let x = 0; const y = (VERT ? 150 : 28) * U, fs = 22 * U;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = a; type(ctx, 700, fs, SANS);
  const label = `Paso ${k} de ${n}` + (st.title && !st.tease ? `  ·  ${String(st.title).replace(/[*~^]/g, '')}` : ''), tw = ctx.measureText(label).width, dots = n * 16 * U, w = tw + dots + 60 * U, h = 48 * U;
  x = W / 2 - w / 2;   ctx.fillStyle = 'rgba(0,0,0,.55)'; rrect(ctx, x, y, w, h, h / 2); ctx.fill();
  for (let i = 0; i < n; i++) { ctx.fillStyle = i < k ? '#FFFFFF' : 'rgba(255,255,255,.3)'; ctx.beginPath(); ctx.arc(x + 26 * U + i * 16 * U, y + h / 2, 5 * U, 0, 7); ctx.fill(); }
  ctx.fillStyle = '#FFFFFF'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillText(label, x + 26 * U + dots + 8 * U, y + h / 2 + 1);
  ctx.restore();
}

/* llamados a la acción */
function drawCtas(sc, t) {
  (sc.ctas || []).forEach(o => {
    const t0 = o.t ?? .5, d = o.d || 3, pin = lin(sc._lt, t0, .5), pout = lin(sc._lt, t0 + d, .4); if (pin <= 0 || pout >= 1) return;
    const e = eback(pin) * (1 - eio(pout)), fs = (VERT ? 40 : 34) * U, fs2 = fs * .62;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); type(ctx, 800, fs, SANS);
    const tw = ctx.measureText(o.text || '').width; type(ctx, 600, fs2, SANS); const sw = o.sub ? ctx.measureText(o.sub).width : 0;
    const ic = o.img && IMG[o.img] ? fs * 1.6 : 0, pad = 26 * U, w = Math.max(tw, sw) + pad * 2 + (ic ? ic + 18 * U : 0), h = (o.sub ? fs + fs2 + 22 * U : fs + 10 * U) + pad;
    const x = lerp(-w - 20 * U, (VERT ? 60 : 56) * U, e), y = (VERT ? 230 : 110) * U;
    ctx.globalAlpha = clamp(pin * 2) * (1 - eio(pout)); shadow(ctx, true, 40, 14, 'rgba(0,0,0,.3)'); rrect(ctx, x, y, w, h, 24 * U); ctx.fillStyle = o.bg || (DARKBG ? '#FFFFFF' : '#111827'); ctx.fill(); shadow(ctx, false);
    const fg = o.bg ? '#FFFFFF' : (DARKBG ? '#111827' : '#FFFFFF');
    if (ic) ctx.drawImage(IMG[o.img], x + pad, y + h / 2 - ic / 2, ic, ic * IMG[o.img].height / IMG[o.img].width);
    const tx = x + pad + (ic ? ic + 18 * U : 0); ctx.fillStyle = fg; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; type(ctx, 800, fs, SANS); ctx.fillText(o.text || '', tx, y + pad / 2 + fs * .95);
    if (o.sub) { type(ctx, 600, fs2, SANS); ctx.fillStyle = alpha(fg, .75); ctx.fillText(o.sub, tx, y + pad / 2 + fs + fs2 + 12 * U); }
    ctx.restore();
  });
}
