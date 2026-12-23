// Compu real: editor tipo VS Code con el repo clonado y escritorio (barra de menú y dock) alrededor de las ventanas.
const L = require('./lib.js');
const { W, clamp, lerp, eo, eio, lin, C, rgba, rrect } = L;

const K = { bg: '#1F1F1F', side: '#181818', bar: '#181818', line: '#2B2B2B', txt: '#CCCCCC', dim: '#9D9D9D', faint: '#6E7681', blue: '#0078D4', sel: '#37373D' };
const TB = 46, ACT = 54, SIDE = 236, TABS = 46, CRUMB = 30, STAT = 30;

/* resaltado de markdown estilo VS Code oscuro */
function hiMd(ln) {
  if (/^#{1,6} /.test(ln)) return [[ln, '#569CD6', 1]];
  if (/^\s*</.test(ln)) { const out = []; const re = /(<\/?)([\w-]+)|(\s[\w-]+)(=)("[^"]*")|(\/?>)|([^<>]+?(?=\s[\w-]+=|\/?>|$))/g; let m;
    while ((m = re.exec(ln))) { if (m[2]) { out.push([m[1], '#808080']); out.push([m[2], '#569CD6']); } else if (m[3]) { out.push([m[3], '#9CDCFE']); out.push(['=', '#CCCCCC']); out.push([m[5], '#CE9178']); } else if (m[6]) out.push([m[6], '#808080']); else if (m[7]) out.push([m[7], '#CCCCCC']); if (re.lastIndex === m.index) re.lastIndex++; }
    return out; }
  const out = []; const re = /(\*\*)|(\[[^\]]*\])(\([^)]*\))?|([^*\[]+|.)/g; let m, bold = false;
  while ((m = re.exec(ln))) { if (m[1]) { bold = !bold; out.push(['**', '#569CD6']); } else if (m[2]) { out.push([m[2], '#CE9178', bold]); if (m[3]) out.push([m[3], '#9CDCFE']); } else out.push([m[4], bold ? '#569CD6' : '#CCCCCC', bold]); }
  return out;
}
/* parte un renglón en filas que caben (ajuste de línea por palabra) */
function wrapTokens(toks, maxc) {
  const rows = [[]]; let n = 0;
  toks.forEach(([s, col, b]) => { const parts = s.split(/(\s+)/); parts.forEach(p => { if (!p) return;
    if (n + p.length > maxc && n > 0 && !/^\s+$/.test(p)) { rows.push([]); n = 0; }
    while (p.length > maxc) { rows[rows.length - 1].push([p.slice(0, maxc - n), col, b]); p = p.slice(maxc - n); rows.push([]); n = 0; }
    if (n === 0 && /^\s+$/.test(p) && rows[rows.length - 1].length) return; rows[rows.length - 1].push([p, col, b]); n += p.length; }); });
  return rows;
}
function fileIcon(c, x, y, name) {
  c.save(); c.font = '15px GeistB'; c.textBaseline = 'middle'; c.textAlign = 'center';
  if (/\.md$/.test(name)) { c.fillStyle = '#519ABA'; c.fillText('M↓', x, y); }
  else if (name === 'LICENSE') { c.fillStyle = '#CBCB41'; c.fillText('§', x, y); }
  else { c.fillStyle = '#9D9D9D'; c.fillText('·', x, y); }
  c.restore();
}
function folderIcon(c, x, y, open) { c.save(); c.fillStyle = '#C09553'; c.beginPath(); c.moveTo(x - 9, y - 6); c.lineTo(x - 3, y - 6); c.lineTo(x - 1, y - 3); c.lineTo(x + 9, y - 3); c.lineTo(x + 9, y + 7); c.lineTo(x - 9, y + 7); c.closePath(); c.fill(); c.restore(); }
function actIcon(c, k, x, y, on) {
  c.save(); c.strokeStyle = on ? '#E7E7E7' : '#858585'; c.lineWidth = 2.2; c.lineJoin = 'round';
  if (k === 0) { c.strokeRect(x - 8, y - 11, 13, 17); c.strokeRect(x - 3, y - 6, 13, 17); }
  if (k === 1) { c.beginPath(); c.arc(x - 2, y - 2, 7, 0, 6.283); c.moveTo(x + 3, y + 3); c.lineTo(x + 10, y + 10); c.stroke(); }
  if (k === 2) { [[x - 6, y - 9], [x - 6, y + 9], [x + 7, y - 4]].forEach(([a, b]) => { c.beginPath(); c.arc(a, b, 3.2, 0, 6.283); c.stroke(); }); c.beginPath(); c.moveTo(x - 6, y - 6); c.lineTo(x - 6, y + 6); c.moveTo(x + 7, y - 1); c.quadraticCurveTo(x + 7, y + 4, x - 4, y + 6); c.stroke(); }
  if (k === 3) { [[-9, -9], [1, -9], [-9, 1]].forEach(([a, b]) => c.strokeRect(x + a, y + b, 8, 8)); c.strokeRect(x + 3, y - 1 - 10, 8, 8); }
  c.stroke(); if (on) { c.fillStyle = '#E7E7E7'; c.fillRect(x - ACT / 2, y - 18, 3, 36); }
  c.restore();
}

/* st: {x,y,w,h, file, doc:[lines], scroll, marks:[{line,word,p,col}], tree, term:[{p,cmd,out,typ}], cur} */
function codeDraw(c, st, t) {
  const { x, y, w, h } = st;
  c.save();
  if (st.zoom && st.zoom.s > 1.001) { const { s, fx, fy } = st.zoom; c.translate(fx, fy); c.scale(s, s); c.translate(-fx, -fy); }
  c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 70; c.shadowOffsetY = 28; rrect(c, x, y, w, h, 18); c.fillStyle = K.bg; c.fill(); c.shadowColor = 'transparent';
  c.save(); rrect(c, x, y, w, h, 18); c.clip();
  // barra de título
  c.fillStyle = K.bar; c.fillRect(x, y, w, TB); c.fillStyle = K.line; c.fillRect(x, y + TB - 1, w, 1);
  [['#FF5F57', 0], ['#FEBC2E', 1], ['#28C840', 2]].forEach(([col, k]) => { c.beginPath(); c.arc(x + 26 + k * 24, y + TB / 2, 7.5, 0, 6.283); c.fillStyle = col; c.fill(); });
  rrect(c, x + w / 2 - 210, y + 9, 420, TB - 18, 7); c.fillStyle = '#242424'; c.fill(); c.strokeStyle = '#333'; c.lineWidth = 1; c.stroke();
  c.font = '17px NunitoS'; c.fillStyle = K.dim; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(st.project || 'brain-perception-decoder', x + w / 2, y + TB / 2 + 1);
  const top = y + TB, bot = y + h - STAT;
  // barra de actividad
  c.fillStyle = K.side; c.fillRect(x, top, ACT, bot - top); c.fillStyle = K.line; c.fillRect(x + ACT - 1, top, 1, bot - top);
  [0, 1, 2, 3].forEach(k => actIcon(c, k, x + ACT / 2, top + 34 + k * 56, k === 0));
  // explorador
  const sx = x + ACT; c.fillStyle = K.side; c.fillRect(sx, top, SIDE, bot - top); c.fillStyle = K.line; c.fillRect(sx + SIDE - 1, top, 1, bot - top);
  c.textAlign = 'left'; c.font = '15px NunitoS'; c.fillStyle = K.dim; c.fillText('EXPLORADOR', sx + 18, top + 24);
  c.font = '15px NunitoX'; c.fillStyle = K.txt; c.fillText('⌄ ' + (st.root || 'BRAIN-PERCEPTION-…'), sx + 8, top + 56);
  let ry = top + 88; const rowH = 32;
  (st.tree || []).forEach(r => { const a = r.a ?? 1; if (a <= 0) return; c.save(); c.globalAlpha = a;
    if (r.sel) { c.fillStyle = K.sel; c.fillRect(sx, ry - rowH / 2, SIDE - 1, rowH); c.strokeStyle = '#0078D4'; c.lineWidth = 1.5; c.strokeRect(sx + 1, ry - rowH / 2 + 1, SIDE - 3, rowH - 2); }
    const ix = sx + 22 + (r.depth || 0) * 16; c.font = '17px NunitoS'; c.fillStyle = r.sel ? '#FFFFFF' : K.txt;
    if (r.dir) { c.fillStyle = K.dim; c.fillText('›', ix - 12, ry + 1); folderIcon(c, ix + 8, ry, false); c.fillStyle = K.txt; c.fillText(r.name, ix + 26, ry + 1); }
    else { fileIcon(c, ix + 8, ry, r.name); c.fillText(r.name, ix + 26, ry + 1); }
    c.restore(); ry += rowH; });
  // pestañas y ruta
  const ex = sx + SIDE, ew = x + w - ex;
  c.fillStyle = K.side; c.fillRect(ex, top, ew, TABS); c.fillStyle = K.line; c.fillRect(ex, top + TABS - 1, ew, 1);
  if (st.file) { const tw = 190; c.fillStyle = K.bg; c.fillRect(ex, top, tw, TABS); c.fillStyle = K.blue; c.fillRect(ex, top, tw, 2); fileIcon(c, ex + 22, top + TABS / 2, st.file); c.font = '17px NunitoS'; c.fillStyle = '#FFFFFF'; c.textAlign = 'left'; c.fillText(st.file, ex + 42, top + TABS / 2 + 1); c.fillStyle = K.dim; c.fillText('×', ex + tw - 24, top + TABS / 2 + 1);
    c.font = '15px NunitoS'; c.fillStyle = K.dim; c.fillText((st.crumb || 'brain-perception-decoder  ›  ' + st.file), ex + 18, top + TABS + CRUMB / 2 + 1); }
  // panel de terminal
  const termH = st.termH ?? 210, pt = bot - termH;
  // editor
  const codeTop = top + TABS + CRUMB, fs = st.fs || 21, lh = Math.round(fs * 1.5); c.font = `${fs}px GeistR`; const cw = c.measureText('M').width;
  const gx = ex + 64, maxc = Math.floor((x + w - gx - 26) / cw);
  c.save(); c.beginPath(); c.rect(ex, codeTop, ew, pt - codeTop); c.clip();
  if (st.file) {
    let row = 0; const sc = st.scroll || 0; const markBoxes = [];
    (st.doc || []).forEach((ln, li) => {
      const rows = wrapTokens(hiMd(ln), maxc);
      rows.forEach((toks, ri) => {
        const yy = codeTop + 14 + (row - sc) * lh + lh / 2;
        if (yy > codeTop - lh && yy < pt + lh) {
          if (ri === 0) { c.font = `${fs}px GeistR`; c.textAlign = 'right'; c.fillStyle = li === (st.curLine ?? -1) ? '#CCCCCC' : K.faint; c.fillText(String(li + 1), gx - 22, yy + 1); }
          c.textAlign = 'left'; let xx = gx;
          toks.forEach(([s, col, b]) => { c.font = `${fs}px ${b ? 'GeistB' : 'GeistR'}`; c.fillStyle = col; c.fillText(s, xx, yy + 1);
            (st.marks || []).forEach(m => { if (m.line !== li + 1 || m.p <= 0) return; const i = s.indexOf(m.word); if (i < 0) return; markBoxes.push({ m, x: xx + i * cw, y: yy, w: m.word.length * cw }); });
            xx += s.length * cw; });
        }
        row++;
      });
    });
    // marcas: caja ámbar que se dibuja y brillo
    markBoxes.forEach(({ m, x: mx, y: my, w: mw }) => { const p = eo(clamp(m.p)), col = m.col || C.amber, pad = 6, bx = mx - pad, by = my - lh / 2 - 1, bw = mw + pad * 2, bh = lh + 2;
      c.save(); c.fillStyle = rgba(col, .2 * p); rrect(c, bx, by, bw, bh, 8); c.fill();
      c.shadowColor = rgba(col, .9); c.shadowBlur = 18; c.strokeStyle = rgba(col, 1); c.lineWidth = 3; const per = 2 * (bw + bh); c.setLineDash([per * p, per]); rrect(c, bx, by, bw, bh, 8); c.stroke(); c.restore();
      if (m.label && m.p > .3) { const q = eo(clamp((m.p - .3) / .5)); c.save(); c.globalAlpha = q; c.font = '18px GeistB'; const lw = c.measureText(m.label).width + 24; const lx = bx + bw / 2 - lw / 2, ly = by + bh + 6 + 8 * (1 - q); rrect(c, lx, ly, lw, 30, 8); c.fillStyle = rgba(col, 1); c.fill(); c.fillStyle = '#14110a'; c.textAlign = 'center'; c.fillText(m.label, bx + bw / 2, ly + 16); c.restore(); }
    });
    // cursor de texto
    if (st.caret) { const [cr, cc] = st.caret; if (Math.floor(t * 2) % 2 === 0 || st.typing) { c.fillStyle = '#AEAFAD'; c.fillRect(gx + cc * cw, codeTop + 14 + (cr - (st.scroll || 0)) * lh + 3, 2, lh - 6); } }
  }
  c.restore();
  // terminal
  c.fillStyle = K.bg; c.fillRect(ex, pt, ew, bot - pt); c.fillStyle = K.line; c.fillRect(ex, pt, ew, 1);
  c.font = '15px NunitoS'; c.textAlign = 'left'; c.fillStyle = K.dim; c.fillText('PROBLEMAS', ex + 18, pt + 22); c.fillText('SALIDA', ex + 118, pt + 22); c.fillStyle = '#E7E7E7'; c.fillText('TERMINAL', ex + 192, pt + 22); c.fillStyle = '#E7E7E7'; c.fillRect(ex + 192, pt + 36, c.measureText('TERMINAL').width, 1.5);
  const tfs = 16; c.font = `${tfs}px GeistR`; const tcw = c.measureText('M').width, tmax = Math.floor((ew - 36) / tcw); let ty = pt + 64;
  (st.term || []).forEach(l => { if ((l.a ?? 1) <= 0) return; c.save(); c.globalAlpha = l.a ?? 1;
    let txt = l.cmd != null ? l.cmd.slice(0, Math.round(l.cmd.length * (l.typ ?? 1))) : l.out; const pre = l.cmd != null ? '~ % ' : '';
    const full = pre + txt, rows = []; for (let i = 0; i < full.length || i === 0; i += tmax) rows.push(full.slice(i, i + tmax));
    rows.forEach((r, k) => { let xx = ex + 18; if (k === 0 && pre) { c.fillStyle = '#4EC9B0'; c.fillText('~', xx, ty); c.fillStyle = K.dim; c.fillText(' %', xx + tcw, ty); xx += pre.length * tcw; r = r.slice(pre.length); }
      c.fillStyle = l.cmd != null ? '#E7E7E7' : (l.col || K.dim); c.fillText(r, xx, ty);
      if (l.cmd != null && k === rows.length - 1 && (l.typ ?? 1) < 1) { c.fillStyle = '#E7E7E7'; c.fillRect(xx + r.length * tcw + 2, ty - 9, tcw * .8, 18); }
      ty += 25; });
    c.restore(); });
  // barra de estado
  c.fillStyle = K.blue; c.fillRect(x, bot, w, STAT); c.font = '15px NunitoS'; c.fillStyle = '#FFFFFF'; c.textAlign = 'left'; c.fillText('⑂ main', x + 16, bot + STAT / 2 + 1);
  c.textAlign = 'right'; c.fillText(`Lín. ${(st.curLine ?? 0) + 1}, col. 1    UTF-8    Markdown`, x + w - 16, bot + STAT / 2 + 1);
  // reflejo
  const rg = c.createLinearGradient(x, y, x + w * .6, y + h * .5); rg.addColorStop(0, 'rgba(255,255,255,.05)'); rg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = rg; c.fillRect(x, y, w, h);
  c.restore();
  rrect(c, x, y, w, h, 18); c.strokeStyle = 'rgba(255,255,255,.16)'; c.lineWidth = 1.5; c.stroke();
  c.restore();
}

/* escritorio: barra de menú arriba y dock abajo, de vidrio sobre el shader */
const DOCK = ['carpeta', 'navegador', 'editor', 'terminal', 'notas', 'ajustes'];
function dockIcon(c, kind, x, y, s) {
  const g = c.createLinearGradient(0, y - s / 2, 0, y + s / 2);
  const cols = { carpeta: ['#6EC1FF', '#1E7BE0'], navegador: ['#F5F7FA', '#C9D1DB'], editor: ['#2FA3F2', '#0A5FC2'], terminal: ['#3A3A3C', '#111113'], notas: ['#FFE07A', '#F5B700'], ajustes: ['#B8BEC8', '#6C7480'] }[kind];
  g.addColorStop(0, cols[0]); g.addColorStop(1, cols[1]); rrect(c, x - s / 2, y - s / 2, s, s, s * .23); c.fillStyle = g; c.fill();
  c.save(); c.translate(x, y); const k = s / 60; c.scale(k, k); c.lineCap = 'round'; c.lineJoin = 'round';
  if (kind === 'carpeta') { c.fillStyle = 'rgba(255,255,255,.9)'; c.fillRect(-17, -8, 34, 22); c.fillRect(-17, -13, 14, 6); }
  if (kind === 'navegador') { c.strokeStyle = '#1E7BE0'; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 19, 0, 6.283); c.stroke(); c.fillStyle = '#E8453C'; c.beginPath(); c.moveTo(-5, 5); c.lineTo(12, -12); c.lineTo(5, -5); c.fill(); c.fillStyle = '#9aa3ad'; c.beginPath(); c.moveTo(-5, 5); c.lineTo(-12, 12); c.lineTo(5, -5); c.fill(); }
  if (kind === 'editor') { c.strokeStyle = '#fff'; c.lineWidth = 4.5; c.beginPath(); c.moveTo(-8, -12); c.lineTo(-19, 0); c.lineTo(-8, 12); c.moveTo(8, -12); c.lineTo(19, 0); c.lineTo(8, 12); c.moveTo(4, -16); c.lineTo(-4, 16); c.stroke(); }
  if (kind === 'terminal') { c.strokeStyle = '#4EC9B0'; c.lineWidth = 4; c.beginPath(); c.moveTo(-15, -9); c.lineTo(-5, 0); c.lineTo(-15, 9); c.stroke(); c.fillStyle = '#ddd'; c.fillRect(-1, 8, 16, 4); }
  if (kind === 'notas') { c.fillStyle = 'rgba(255,255,255,.95)'; c.fillRect(-16, -12, 32, 30); c.fillStyle = '#E0A800'; [-4, 4, 12].forEach(v => c.fillRect(-11, v, 22, 2.5)); }
  if (kind === 'ajustes') { c.strokeStyle = '#2f343b'; c.lineWidth = 5; c.beginPath(); c.arc(0, 0, 11, 0, 6.283); c.stroke(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; c.beginPath(); c.moveTo(Math.cos(a) * 13, Math.sin(a) * 13); c.lineTo(Math.cos(a) * 19, Math.sin(a) * 19); c.stroke(); } }
  c.restore();
}
function deskDraw(c, a, app, t) {
  if (a <= 0.003) return; c.save(); c.globalAlpha = a;
  // barra de menú
  c.fillStyle = 'rgba(10,10,18,.42)'; c.fillRect(0, 0, W, 52); c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(0, 51, W, 1);
  c.font = '22px NunitoX'; c.fillStyle = '#fff'; c.textAlign = 'left'; c.textBaseline = 'middle';
  c.beginPath(); c.arc(36, 26, 9, 0, 6.283); c.fill(); // botón de sistema genérico
  const nm = app === 'editor' ? 'Editor' : 'Navegador'; c.fillText(nm, 62, 27); let mx = 62 + c.measureText(nm).width + 28;
  c.font = '20px NunitoS'; c.fillStyle = 'rgba(255,255,255,.88)'; ['Archivo', 'Editar', 'Ver', 'Ventana'].forEach(s => { c.fillText(s, mx, 27); mx += c.measureText(s).width + 24; });
  c.textAlign = 'right'; const mm = Math.floor(t) % 60, hm = `jue 10:${String(24 + Math.floor((t + 20) / 60)).padStart(2, '0')}`; c.fillText(hm, W - 28, 27);
  // wifi y batería
  c.strokeStyle = 'rgba(255,255,255,.88)'; c.lineWidth = 2.4; [5, 10, 15].forEach(r => { c.beginPath(); c.arc(W - 190, 36, r, -2.4, -.74); c.stroke(); });
  rrect(c, W - 162, 19, 30, 15, 4); c.stroke(); c.fillStyle = 'rgba(255,255,255,.88)'; c.fillRect(W - 159, 22, 20, 9); c.fillRect(W - 131, 24, 2.5, 5);
  // dock
  const s = 74, gap = 16, n = DOCK.length, dw = n * s + (n + 1) * gap, dx = W / 2 - dw / 2, dy = 1700;
  c.save(); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 30; rrect(c, dx, dy, dw, s + gap * 2, 28); c.fillStyle = 'rgba(30,30,44,.38)'; c.fill(); c.restore();
  rrect(c, dx, dy, dw, s + gap * 2, 28); c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 1.5; c.stroke();
  DOCK.forEach((k, i) => { const ix = dx + gap + s / 2 + i * (s + gap), iy = dy + gap + s / 2; dockIcon(c, k, ix, iy, s); if (k === app) { c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.arc(ix, dy + s + gap * 2 - 7, 3.5, 0, 6.283); c.fill(); } });
  c.restore();
}
module.exports = { codeDraw, deskDraw };
