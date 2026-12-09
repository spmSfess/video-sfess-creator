/** @componente promo-outro
 *  @tipo ayudante
 *  @que Cierre para PUBLICIDAD (reemplaza el cierre de SFESS): aparece una barra de navegador, la URL se escribe letra por letra, el cursor da clic, la página real crece hasta llenar la pantalla, la cámara se aleja y la página queda como ventana mientras entra la tarjeta del QR con el llamado a la acción ("Pruébalo gratis hoy", "Visítalos ya", "Contrátalos").
 *  @cuando Siempre en anuncios, demos de producto y videos de una marca o cliente. En el spec: "outro":{"kind":"promo","url":"agente.sfess.com","cta":"Pruébalo gratis hoy","sub":"Empieza gratis, sin tarjeta","img":"caps/hero.png"} (+ "brand":{"qr_url":"https://…"}).
 *  @ejemplo {"outro":{"kind":"promo","url":"agente.sfess.com","cta":"Pruébalo gratis hoy","sub":"Toda tu empresa en un solo lugar","img":"caps/ok/hero.png","dur":8}}
 */
function drawPromoOutro(u) {
  const o = S.outro, url = o.url || (S.brand && S.brand.url) || '', im = o.img && IMG[o.img], ink = '#141414', acc = o.color || '#F05A28';
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  // fondo limpio con halo
  const g = ctx.createLinearGradient(0, 0, W * .3, H); g.addColorStop(0, '#FBFAF7'); g.addColorStop(1, '#EFEBE4'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const r = ctx.createRadialGradient(W * .5, H * .45, 0, W * .5, H * .45, W * .6); r.addColorStop(0, alpha(acc, .10)); r.addColorStop(1, alpha(acc, 0)); ctx.fillStyle = r; ctx.fillRect(0, 0, W, H);
  // fases
  const tBar = eo(lin(u, .1, .6)), nTyped = Math.floor(clamp((u - .7) / 1.6) * url.length), click = lin(u, 2.55, .25), grow = eio(lin(u, 2.85, 1.2)), back = eio(lin(u, 4.2, 1.2)), qr = eback(lin(u, 4.9, .7));
  // ventana de la página: de la barra a pantalla completa, luego se aleja a la izquierda
  const bw = Math.min(W * .66, 1100 * U), bh = 96 * U, bx0 = W / 2 - bw / 2, by0 = H * .42 - bh / 2;
  const full = [0, 0, W, H], win = VERT ? [W * .08, H * .1, W * .84, H * .42] : [W * .06, H * .16, W * .54, H * .6];
  let rect = [bx0, by0, bw, bh];
  if (grow > 0) rect = rect.map((v, i) => lerp(v, full[i], grow));
  if (back > 0) rect = rect.map((v, i) => lerp(full[i], win[i], back));
  const [x, y, w, h] = rect, rad = lerp(bh / 2, 0, grow) + back * 18 * U;
  ctx.save(); ctx.globalAlpha = tBar; ctx.shadowColor = 'rgba(20,18,14,.18)'; ctx.shadowBlur = 50 * U; ctx.shadowOffsetY = 18 * U;
  rrect(ctx, x, y + (1 - tBar) * 40 * U, w, h, rad); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.restore();
  if (grow > 0 && im) { ctx.save(); rrect(ctx, x, y, w, h, rad); ctx.clip(); ctx.globalAlpha = grow; const s = Math.max(w / im.width, h / im.height); ctx.drawImage(im, x + w / 2 - im.width * s / 2, y + h / 2 - im.height * s / 2, im.width * s, im.height * s); ctx.restore(); }
  // barra de direcciones (se queda arriba de la ventana)
  const barA = tBar * (1 - grow) + back, bar = back > 0 ? [x + 16 * U, y + 12 * U, w - 32 * U, 40 * U] : [x + 12 * U, y + 12 * U, w - 24 * U, h - 24 * U];
  if (barA > .02) { ctx.save(); ctx.globalAlpha = Math.min(1, barA);
    rrect(ctx, ...bar, bar[3] / 2); ctx.fillStyle = back > 0 ? 'rgba(244,242,238,.96)' : '#F4F2EE'; ctx.fill();
    const fs = Math.min(bar[3] * .5, 36 * U), cy = bar[1] + bar[3] / 2; type(ctx, 600, fs, SANS); ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
    ctx.strokeStyle = '#7A776F'; ctx.lineWidth = 2 * U; const lx = bar[0] + 22 * U; rrect(ctx, lx - 7 * U, cy - 2 * U, 14 * U, 11 * U, 2 * U); ctx.stroke(); ctx.beginPath(); ctx.arc(lx, cy - 3 * U, 4.5 * U, Math.PI, 0); ctx.stroke();
    const txt = back > 0 || grow > 0 ? url : url.slice(0, nTyped); ctx.fillStyle = ink; ctx.fillText(txt, lx + 22 * U, cy + 1);
    if (grow <= 0 && u > .6) { const cw = ctx.measureText(txt).width; ctx.fillStyle = acc; ctx.fillRect(lx + 24 * U + cw, cy - fs * .55, 3 * U, fs * 1.1); }
    if (grow <= 0) { const gx = bar[0] + bar[2] - bar[3] / 2 - 6 * U, pr = 1 - .15 * Math.sin(Math.PI * clamp(click)); ctx.save(); ctx.translate(gx, cy); ctx.scale(pr, pr); ctx.beginPath(); ctx.arc(0, 0, bar[3] * .38, 0, 7); ctx.fillStyle = acc; ctx.fill();
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2.6 * U; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-7 * U, 0); ctx.lineTo(7 * U, 0); ctx.moveTo(2 * U, -5 * U); ctx.lineTo(7 * U, 0); ctx.lineTo(2 * U, 5 * U); ctx.stroke(); ctx.restore();
      // cursor que llega y da clic
      const ca = eo(lin(u, 1.9, .6)), cx2 = lerp(gx + 160 * U, gx + 4 * U, ca), cy2 = lerp(cy + 120 * U, cy + 6 * U, ca);
      if (ca > 0) { ctx.save(); ctx.translate(cx2, cy2); ctx.fillStyle = '#111'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2 * U; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 26 * U); ctx.lineTo(7 * U, 19 * U); ctx.lineTo(12 * U, 30 * U); ctx.lineTo(16 * U, 28 * U); ctx.lineTo(11 * U, 17 * U); ctx.lineTo(20 * U, 17 * U); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
        if (click > 0 && click < 1) { ctx.strokeStyle = alpha(acc, 1 - click); ctx.lineWidth = 3 * U; ctx.beginPath(); ctx.arc(gx, cy, bar[3] * (.4 + click * .6), 0, 7); ctx.stroke(); } } }
    ctx.restore(); ctx.letterSpacing = '0px'; }
  // tarjeta del QR con el llamado a la acción
  if (qr > 0) { const cw = VERT ? W * .84 : W * .32, ch = VERT ? H * .38 : H * .62, cx = VERT ? W * .08 : W * .64 + (1 - Math.min(qr, 1)) * 120 * U, cyy = VERT ? H * .56 + (1 - Math.min(qr, 1)) * 80 * U : H * .19;
    ctx.save(); ctx.globalAlpha = clamp(qr * 1.5); ctx.shadowColor = 'rgba(20,18,14,.16)'; ctx.shadowBlur = 40 * U; ctx.shadowOffsetY = 14 * U; rrect(ctx, cx, cyy, cw, ch, 28 * U); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.restore();
    ctx.save(); ctx.globalAlpha = clamp(qr * 1.5); const pad = 34 * U;
    type(ctx, 700, (VERT ? 52 : 44) * U, SANS); ctx.fillStyle = ink; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; const hh = btText(ctx, o.cta || 'Visítalos ya', cx + pad, cyy + pad + 40 * U, (VERT ? 52 : 44) * U, cw - 2 * pad, ink, 700);
    if (o.sub) btText(ctx, o.sub, cx + pad, cyy + pad + 46 * U + hh, 20 * U, cw - 2 * pad, '#8C8A86', 500);
    const m = S.qr, qs = Math.min(cw - 2 * pad, ch * .48), qx = cx + pad, qy = cyy + ch - pad - qs - 44 * U;
    if (m) { const n = m.length, md = qs / n; ctx.fillStyle = ink; for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (m[a][b] && u > 5.1 + (a + b) / (2 * n) * .7) ctx.fillRect(qx + b * md, qy + a * md, md + .5, md + .5); }
    type(ctx, 700, 22 * U, SANS); ctx.fillStyle = acc; ctx.fillText(url, cx + pad, cyy + ch - pad - 6 * U);
    type(ctx, 500, 13 * U, LABEL, .14); ctx.fillStyle = '#8C8A86'; ctx.textAlign = 'right'; ctx.fillText('ESCANEA', cx + cw - pad, cyy + ch - pad - 8 * U); ctx.restore(); ctx.letterSpacing = '0px'; }
  const fo = lin(u, (o.dur || 8) - .4, .4); if (fo > 0) { ctx.fillStyle = alpha('#FBFAF7', fo); ctx.fillRect(0, 0, W, H); }
  ctx.restore();
}
