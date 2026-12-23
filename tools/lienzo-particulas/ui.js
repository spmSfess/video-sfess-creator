// Interfaz: ventana de navegador con capturas reales, cursor, títulos, chips, recortes y subtítulos.
const L = require('./lib.js');
const { W, H, clamp, lerp, eo, eio, eback, spring, lin, C, rgba, rrect, hash } = L;

/* ---------- ventana de navegador ---------- */
// st: {x,y,w,h, img, url, view:[vx,vy,vw], a, scale, rot, hl:{r:[x,y,w,h], p}, page2:{img,view,p,url}}
const BAR = 64;
function drawContent(c, img, view, x, y, w, h, bg) {
  const [vx, vy, vw] = view, vh = vw * h / w;
  c.fillStyle = bg || '#ffffff'; c.fillRect(x, y, w, h);
  const sx = Math.max(0, vx), sy = Math.max(0, vy), ex = Math.min(img.width, vx + vw), ey = Math.min(img.height, vy + vh);
  if (ex > sx && ey > sy) c.drawImage(img, sx, sy, ex - sx, ey - sy, x + (sx - vx) * w / vw, y + (sy - vy) * h / vh, (ex - sx) * w / vw, (ey - sy) * h / vh);
}
const toScr = (st, view, r) => { const [vx, vy, vw] = view, k = st.w / vw; return [st.x + (r[0] - vx) * k, st.y + BAR + (r[1] - vy) * k, r[2] * k, r[3] * k]; };
function windowDraw(c, st, t) {
  if (st.draw) return st.draw(c, st, t);   // ventana propia (chat, diseño, etc.)
  if (st.kind === 'code') return require('./code.js').codeDraw(c, st, t);
  const { x, y, w, h } = st, ch = h - BAR;
  c.save();
  c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 70; c.shadowOffsetY = 28; rrect(c, x, y, w, h, 26); c.fillStyle = '#12141b'; c.fill();
  c.shadowColor = 'transparent';
  // barra
  c.save(); rrect(c, x, y, w, h, 26); c.clip();
  const g = c.createLinearGradient(0, y, 0, y + BAR); g.addColorStop(0, '#20232d'); g.addColorStop(1, '#171a22'); c.fillStyle = g; c.fillRect(x, y, w, BAR);
  [['#FF5F57', 0], ['#FEBC2E', 1], ['#28C840', 2]].forEach(([col, k]) => { c.beginPath(); c.arc(x + 32 + k * 26, y + BAR / 2, 8, 0, 6.283); c.fillStyle = col; c.fill(); });
  const ux = x + 120, uw = w - 150; rrect(c, ux, y + 14, uw, BAR - 28, 18); c.fillStyle = '#0b0d12'; c.fill(); c.strokeStyle = 'rgba(255,255,255,.07)'; c.lineWidth = 1.5; c.stroke();
  // candado
  c.strokeStyle = '#8b93a7'; c.lineWidth = 2.2; c.beginPath(); c.arc(ux + 24, y + 29, 5, Math.PI, 0); c.stroke(); c.fillStyle = '#8b93a7'; c.fillRect(ux + 17.5, y + 29, 13, 10);
  let url = st.url, typed = st.urlP ?? 1; url = url.slice(0, Math.round(url.length * typed));
  c.font = '21px GeistR'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = '#c9d1d9';
  let u2 = url; while (c.measureText(u2).width > uw - 60 && u2.length > 4) u2 = u2.slice(0, -2); if (u2 !== url) u2 += '…';
  c.fillText(u2, ux + 42, y + BAR / 2 + 1);
  if (typed < 1) { const tw = c.measureText(u2).width; c.fillStyle = '#c9d1d9'; c.fillRect(ux + 44 + tw, y + 20, 2, 24); }
  // contenido
  c.save(); c.beginPath(); c.rect(x, y + BAR, w, ch); c.clip();
  drawContent(c, st.img, st.view, x, y + BAR, w, ch, st.bg);
  if (st.page2 && st.page2.p > 0) { // nueva página que sube
    const p = eio(st.page2.p), oy = (1 - p) * ch;
    c.fillStyle = `rgba(0,0,0,${.35 * p})`; c.fillRect(x, y + BAR, w, ch);
    c.save(); c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 40; c.fillStyle = st.page2.bg || '#fff'; c.fillRect(x, y + BAR + oy, w, ch); c.restore();
    drawContent(c, st.page2.img, st.page2.view, x, y + BAR + oy, w, ch, st.page2.bg);
  }
  // resaltado tipo foco
  (st.hls || []).forEach(hl => {
    if (!hl || hl.p <= 0) return; const view = hl.view || st.view; const [rx, ry, rw, rh] = toScr(st, view, hl.r), p = eo(hl.p), pad = 10;
    c.save(); c.beginPath(); c.rect(x, y + BAR, w, ch); rrect(c, rx - pad, ry - pad, rw + pad * 2, rh + pad * 2, 12); c.fillStyle = `rgba(6,8,16,${.5 * p})`; c.fill('evenodd'); c.restore();
    c.save(); c.shadowColor = rgba(C.amber, .9); c.shadowBlur = 22; c.strokeStyle = rgba(C.amber, 1); c.lineWidth = 4;
    const per = 2 * (rw + rh + pad * 4); c.setLineDash([per * p, per]); rrect(c, rx - pad, ry - pad, rw + pad * 2, rh + pad * 2, 12); c.stroke(); c.restore();
    // brillo que barre
    if (hl.p > .2 && hl.p < 1.6) { const sx = rx - pad + (rw + pad * 2) * clamp((hl.p - .2) / 1.0); const gg = c.createLinearGradient(sx - 60, 0, sx + 60, 0); gg.addColorStop(0, 'rgba(255,255,255,0)'); gg.addColorStop(.5, 'rgba(255,240,200,.35)'); gg.addColorStop(1, 'rgba(255,255,255,0)'); c.save(); rrect(c, rx - pad, ry - pad, rw + pad * 2, rh + pad * 2, 12); c.clip(); c.fillStyle = gg; c.fillRect(sx - 60, ry - pad, 120, rh + pad * 2); c.restore(); }
  });
  c.restore();
  // reflejo de vidrio
  const rg = c.createLinearGradient(x, y, x + w * .6, y + h * .5); rg.addColorStop(0, 'rgba(255,255,255,.06)'); rg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = rg; c.fillRect(x, y, w, h);
  c.restore();
  rrect(c, x, y, w, h, 26); c.strokeStyle = 'rgba(255,255,255,.14)'; c.lineWidth = 1.5; c.stroke();
  c.restore();
}
/* ---------- cursor ---------- */
function cursor(c, x, y, click = -1, a = 1, fill = '#fff') {
  if (a <= 0) return; c.save(); c.globalAlpha = a;
  if (click >= 0 && click < 1) { const r = 10 + 60 * eo(click); c.beginPath(); c.arc(x + 4, y + 4, r, 0, 6.283); c.strokeStyle = `rgba(255,255,255,${.8 * (1 - click)})`; c.lineWidth = 4; c.stroke(); c.fillStyle = `rgba(251,191,36,${.25 * (1 - click)})`; c.fill(); }
  const s = 1.5 * (click >= 0 && click < .25 ? .88 : 1); c.translate(x, y); c.scale(s, s);
  c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 12; c.shadowOffsetY = 4;
  c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 30); c.lineTo(7.5, 23); c.lineTo(12.5, 34.5); c.lineTo(17.5, 32.5); c.lineTo(12.5, 21.5); c.lineTo(22, 21.5); c.closePath();
  c.fillStyle = fill; c.fill(); c.shadowColor = 'transparent'; c.strokeStyle = '#111'; c.lineWidth = 2; c.lineJoin = 'round'; c.stroke(); c.restore();
}
/* ---------- títulos grandes con letras que entran ---------- */
function titleDraw(c, text, lt, dur, o = {}) {
  const size = o.size || 92, cy = o.y || 300, lines = text.split('\n'), acc = o.acc || C.amber;
  c.save(); c.font = `${size}px NunitoX`; c.textBaseline = 'alphabetic';
  let idx = 0; const out = dur - lt; // tiempo restante
  lines.forEach((line, li) => {
    const parts = []; let hot = false; for (const ch of line) { if (ch === '*') { hot = !hot; continue; } parts.push([ch, hot]); }
    const widths = parts.map(([ch]) => c.measureText(ch).width), tw = widths.reduce((a, b) => a + b, 0);
    let x = W / 2 - tw / 2; const y = cy + (li - (lines.length - 1) / 2) * size * 1.08 + size * .35;
    parts.forEach(([ch, hot], k) => {
      const d = idx * (o.stag ?? .022); idx++;
      const p = spring(lt - d, .9), pe = clamp((lt - d) / .18), q = out < .3 ? eo((.3 - out) / .3 - k * .01) : 0;
      const yy = y + (1 - p) * 70 - q * 50, a = pe * (1 - q);
      if (a > 0.01) {
        c.save(); c.globalAlpha = a; c.translate(x + widths[k] / 2, yy); const sc = .7 + .3 * clamp(p, 0, 1.2); c.scale(sc, sc); c.rotate((1 - clamp(p)) * .25 * (k % 2 ? 1 : -1));
        c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 26; c.shadowOffsetY = 6; c.fillStyle = hot ? rgba(acc) : '#F5F7FF'; c.textAlign = 'center'; c.fillText(ch, 0, 0);
        if (hot && o.shine !== false) { const sh = (lt * 1.2 - .5) % 3; if (sh > 0 && sh < 1) { c.shadowColor = 'transparent'; c.globalCompositeOperation = 'source-atop'; } }
        c.restore();
      }
      x += widths[k];
    });
  });
  c.restore();
}
/* ---------- chip (etiqueta) que salta ---------- */
function chip(c, x, y, text, p, o = {}) {
  if (p <= 0) return; const col = o.col || C.amber, size = o.size || 30;
  c.save(); c.font = `${size}px GeistB`; c.letterSpacing = '3px'; const tw = c.measureText(text).width, w = tw + size * 1.4, h = size * 1.9;
  const s = eback(clamp(p / .5)), out = o.out != null ? clamp(o.out) : 0;
  c.translate(x, y); c.rotate((o.rot || 0) * (1 - out)); c.scale(s * (1 - out * .4), s * (1 - out * .4)); c.globalAlpha = clamp(p * 3) * (1 - out);
  c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 24; c.shadowOffsetY = 8;
  rrect(c, -w / 2, -h / 2, w, h, h / 2); c.fillStyle = o.bg || 'rgba(12,14,24,.82)'; c.fill(); c.shadowColor = 'transparent';
  c.strokeStyle = rgba(col, .95); c.lineWidth = 2.5; c.stroke();
  // brillo
  const sp = clamp((p - .35) / .6); if (sp > 0 && sp < 1) { c.save(); rrect(c, -w / 2, -h / 2, w, h, h / 2); c.clip(); const sx = -w / 2 + (w + 120) * sp - 60; const g = c.createLinearGradient(sx - 50, 0, sx + 50, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, 'rgba(255,255,255,.28)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(sx - 50, -h / 2, 100, h); c.restore(); }
  c.fillStyle = rgba(col); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, 2, 2); c.restore();
}
/* ---------- recorte pegado como sticker de cuaderno ---------- */
function clipping(c, img, sx, sy, sw, sh, x, y, w, p, rot = -.05, o = {}) {
  if (p <= 0) return; const h = w * sh / sw, s = eback(clamp(p / .55)), out = clamp(o.out || 0);
  c.save(); c.translate(x, y); c.rotate(rot + (1 - clamp(p / .55)) * .2); c.scale(s * (1 - out * .3), s * (1 - out * .3)); c.globalAlpha = clamp(p * 3) * (1 - out);
  c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 40; c.shadowOffsetY = 16; c.fillStyle = '#fbfaf6'; c.fillRect(-w / 2 - 14, -h / 2 - 14, w + 28, h + 28); c.shadowColor = 'transparent';
  c.drawImage(img, sx, sy, sw, sh, -w / 2, -h / 2, w, h);
  // cinta
  c.save(); c.translate(0, -h / 2 - 14); c.rotate(.04); c.fillStyle = 'rgba(251,191,36,.55)'; c.fillRect(-70, -16, 140, 32); c.restore();
  c.restore();
}
/* ---------- subtítulos ---------- */
function subsDraw(c, groups, t, y = 1470) {
  const g = groups.find(g => t >= g.t0 && t < g.t1); if (!g) return;
  const size = 50; c.save(); c.font = `${size}px NunitoX`; c.textBaseline = 'middle';
  const ws = g.words.map(w => ({ ...w, wd: c.measureText(w.v).width })), sp = c.measureText(' ').width;
  // líneas (máx 2) de hasta 860 px
  const lines = [[]]; let lw = 0; ws.forEach(w => { if (lw + w.wd > 860 && lines[lines.length - 1].length) { lines.push([]); lw = 0; } lines[lines.length - 1].push(w); lw += w.wd + sp; });
  const shown = ws.filter(w => t >= w.s - .04); if (!shown.length) { c.restore(); return; }
  const lh = size * 1.25, padX = 26, padY = 14;
  const lineW = lines.map(l => { const vis = l.filter(w => t >= w.s - .04); return vis.reduce((s, w) => s + w.wd + sp, -sp); });
  const bw = Math.max(...lineW.map(v => Math.max(0, v))) + padX * 2, nl = lines.filter((l, i) => lineW[i] > 0).length, bh = nl * lh + padY * 2;
  const outP = clamp((t - (g.t1 - .18)) / .18);
  c.globalAlpha = 1 - outP * .9;
  rrect(c, W / 2 - bw / 2, y - bh / 2, bw, bh, 20); c.fillStyle = 'rgba(0,0,0,.62)'; c.fill();
  lines.forEach((l, li) => {
    const vis = l.filter(w => t >= w.s - .04); if (!vis.length) return; let x = W / 2 - lineW[li] / 2; const yy = y - bh / 2 + padY + lh * (li + .5);
    vis.forEach(w => { const p = eo((t - w.s + .04) / .16), active = t >= w.s && (w.e == null || t < w.e + .15); c.globalAlpha = (1 - outP * .9) * p * (active ? 1 : .8); c.fillStyle = '#fff'; c.textAlign = 'left'; c.fillText(w.v, x, yy + (1 - p) * 18 + outP * 20); x += w.wd + sp; });
  });
  c.restore();
}
function makeGroups(words) {
  const groups = []; let cur = [];
  words.forEach((w, i) => { cur.push(w); const nx = words[i + 1], gap = nx ? nx.s - w.e : 9; if (/[,.:…?]$/.test(w.v) || gap > .3 || cur.length >= 5 || !nx) { groups.push(cur); cur = []; } });
  return groups.map((ws, k) => ({ words: ws, t0: ws[0].s - .05, t1: groups[k + 1] ? Math.min(groups[k + 1][0].s - .05, ws[ws.length - 1].e + .9) : ws[ws.length - 1].e + .6 }));
}
module.exports = { windowDraw, toScr, cursor, titleDraw, chip, clipping, subsDraw, makeGroups, BAR };
