/** @componente ide
 *  @tipo escena
 *  @que Grabación simulada de una compu real: escritorio con barra de menú y dock, y un editor tipo VS Code completo (explorador de archivos, pestañas, editor con números de línea, terminal abajo y barra de estado). Los archivos aparecen en el explorador cuando se crean, el mouse se mueve y da clics, el código se escribe o se edita en vivo, y la cámara (resorte) se acerca a lo que pasa. Las notas son tarjetas estilo Apple (vidrio oscuro, icono redondo con degradado y una línea fina hasta el código). Todos los tiempos (t) son en segundos desde el inicio de la escena.
 *  @cuando Tutoriales profesionales de programación (Script Tips): que todo se vea dentro de una app real, tal cual. Guía completa en references/ide.md; ejemplo listo en templates/demo-tutorial-ide.
 *  @ejemplo {"type":"ide","workspace":"proyectos","crumb":["mi-app"],"idle":"mi-app %","term":[{"cmd":"npm init -y","t":1,"cps":18,"p":"mi-app %"},{"out":"Wrote to package.json","t":1.8}],"tree":[{"name":"package.json","depth":0,"at":2,"flash":1}],"newfile":[{"t0":5,"t1":6,"name":".env","depth":0,"cps":8}],"open":[{"file":"package.json","t":3}],"docs":{"package.json":{"init":"{}","ops":[{"t":3.5,"at":[1,1],"text":"\n  \"type\": \"module\"\n","cps":16}]}},"saves":[{"file":"package.json","t":4.6}],"mouse":[{"t":3,"to":"tree:package.json","click":true,"mv":0.8}],"cam":[{"t":0,"on":"all"},{"t":3.2,"on":"editor","z":1.5,"follow":true}],"notes":[{"t":4.8,"d":2.4,"file":"package.json","lines":[2,2],"note":"Para usar *import*","icon":"info"}]}
 */
(function () {
  const L = { win: [70, 58, 1780, 930], title: 40, act: 52, side: 290, tabs: 40, crumb: 26, panelTop: 664, status: 26, fs: 19, lh: 26, tfs: 17, tlh: 24 };
  const geo = () => { const [x, y, w, h] = L.win.map(v => v * U); const top = y + L.title * U, bot = y + h - L.status * U;
    const sx = x + L.act * U, ex = sx + L.side * U, pt = L.panelTop * U;
    return { x, y, w, h, top, bot, sx, ex, ew: x + w - ex, codeTop: top + (L.tabs + L.crumb) * U, pt, gx: ex + 76 * U, cw: L.fs * U * .6, lh: L.lh * U, fs: L.fs * U }; };
  const C = { bg: '#1F1F1F', side: '#181818', bar: '#181818', line: '#2B2B2B', txt: '#CCCCCC', dim: '#9D9D9D', faint: '#6E7681', blue: '#0078D4', sel: '#264F78', hover: '#2A2D2E', act: '#37373D' };

  /* escritura realista: los espacios de sangría tras un salto entran solos (auto-indentar) */
  function cost(s, i, cps) { if (s[i] === ' ') { let j = i; while (j > 0 && s[j - 1] === ' ') j--; if (j > 0 && s[j - 1] === '\n') return 0; } return (s[i] === '\n' ? 2.2 : 1) / cps; }
  function typedN(s, dt, cps) { if (dt <= 0) return 0; let tt = 0; for (let i = 0; i < s.length; i++) { tt += cost(s, i, cps); if (tt > dt) return i; } return s.length; }
  function typedDur(s, cps) { let tt = 0; for (let i = 0; i < s.length; i++) tt += cost(s, i, cps); return tt; }

  /* documento en el tiempo t: aplica las ediciones (seleccionar → reemplazar escribiendo, o pegar) */
  function docAt(sc, file, t) {
    const D = sc.docs[file]; let txt = D.init || '', caret = null, sel = null, typing = false, dirty = false;
    const off = (txt, l, c) => { const ls = txt.split('\n'); let o = 0; for (let i = 0; i < l - 1; i++) o += ls[i].length + 1; return o + (c < 0 ? ls[l - 1].length : c); };
    for (const op of D.ops || []) {
      if (t < op.t) break;
      const a = op.sel ? off(txt, op.sel[0], op.sel[1]) : off(txt, op.at[0], op.at[1]), b = op.sel ? off(txt, op.sel[2], op.sel[3]) : a;
      const selD = op.sel ? (op.selD ?? .55) : 0, t1 = op.t + selD;
      if (t < t1) { sel = [a, b]; caret = b; break; }
      const pre = op.pre || '', body = op.text || '', n = op.paste ? body.length : typedN(body, t - t1 - (op.wait || 0), op.cps || 26);
      txt = txt.slice(0, a) + pre + body.slice(0, n) + txt.slice(b); caret = a + pre.length + n;
      typing = n < body.length; dirty = true;
    }
    for (const s of sc.saves || []) if (s.file === file && t >= s.t) { const lastOp = (D.ops || []).filter(o => o.t <= s.t).length, nOps = (D.ops || []).filter(o => o.t <= t).length; if (lastOp === nOps) dirty = false; }
    const pos = n => { const pre = txt.slice(0, n).split('\n'); return { row: pre.length - 1, col: pre[pre.length - 1].length }; };
    return { txt, lines: txt.split('\n'), caret: caret == null ? null : pos(caret), sel: sel ? [pos(sel[0]), pos(sel[1])] : null, typing, dirty };
  }

  /* colores de sintaxis estilo VS Code oscuro */
  function hiLine(file, ln) {
    if (/\.json$/.test(file)) { const out = []; const re = /("(?:[^"\\]|\\.)*")(\s*:)?|(-?\b\d+(?:\.\d+)?\b)|(\btrue\b|\bfalse\b|\bnull\b)|(\s+)|(.)/g; let m;
      while ((m = re.exec(ln))) { if (m[1]) { out.push([m[1], m[2] ? '#9CDCFE' : '#CE9178']); if (m[2]) out.push([m[2], '#CCCCCC']); } else if (m[3]) out.push([m[0], '#B5CEA8']); else if (m[4]) out.push([m[0], '#569CD6']); else out.push([m[0], '#CCCCCC']); } return out; }
    if (/^\s*#/.test(ln)) return [[ln, '#6A9955']];
    if (file === '.env') { const i = ln.indexOf('='); if (i > 0) return [[ln.slice(0, i), '#9CDCFE'], ['=', '#CCCCCC'], [ln.slice(i + 1), '#CE9178']]; }
    if (/\.js$/.test(file)) return hiCode(ln);
    return [[ln, '#CCCCCC']];
  }

  function termModel(sc) {
    if (sc._itm) return sc._itm; const out = []; let tt = 0;
    (sc.term || []).forEach(l => {
      if (l.cmd != null) { const st = l.t ?? tt + .4, cps = l.cps || 18; out.push({ kind: 'cmd', text: l.cmd, p: l.p, show: tt, t: st, cps, d: typedDur(l.cmd, cps) }); tt = st + typedDur(l.cmd, cps) + .12; }
      else { const st = l.t ?? tt + .15; String(l.out).split('\n').forEach((o, j) => out.push({ kind: 'out', text: o, show: st + j * .04, color: l.color })); tt = st + String(l.out).split('\n').length * .04; }
    });
    return (sc._itm = out);
  }

  /* posición en pantalla de cada cosa a la que puede ir el mouse o la cámara */
  function rowsAt(sc, t) { return (sc.tree || []).filter(r => t >= r.at); }
  function target(sc, to, t) {
    const g = geo(); if (Array.isArray(to)) return { x: to[0] * U, y: to[1] * U };
    const [k, a, b] = String(to).split(':');
    if (k === 'tree') { const rs = rowsAt(sc, t + 1e-3), i = rs.findIndex(r => r.name === a); return { x: g.sx + (40 + (rs[i] ? rs[i].depth : 0) * 16 + 44) * U, y: g.top + (68 + Math.max(0, i) * 26) * U }; }
    if (k === 'newfile') return { x: g.ex - 84 * U, y: g.top + 49 * U };
    if (k === 'term') return { x: g.ex + g.ew * .5, y: g.pt + 150 * U };
    if (k === 'code') { const d = docAt(sc, a, t), r = +b - 1, ln = d.lines[r] || ''; return { x: g.gx + (b2(to) < 0 ? ln.length : b2(to)) * g.cw, y: g.codeTop + 14 * U + r * g.lh + g.fs * .55 }; }
    return { x: W / 2, y: H / 2 };
  }
  const b2 = to => { const p = String(to).split(':'); return p.length > 3 ? +p[3] : -1; };

  function mouseAt(sc, t) {
    const ks = sc.mouse || []; let p = { x: (sc.mouse0 || [1300, 560])[0] * U, y: (sc.mouse0 || [1300, 560])[1] * U };
    for (const k of ks) { const mv = k.mv || .65, q = target(sc, k.to, k.t); if (t >= k.t) { p = q; continue; } if (t > k.t - mv) { const e = eio((t - (k.t - mv)) / mv); return { x: lerp(p.x, q.x, e), y: lerp(p.y, q.y, e) + Math.sin(e * Math.PI) * -18 * U, moving: true }; } break; }
    return { ...p, moving: false };
  }


  /* íconos de las notas (trazos simples, blancos sobre el círculo de color) */
  function noteGlyph(c, k, x, y, r) {
    c.save(); c.strokeStyle = '#FFFFFF'; c.fillStyle = '#FFFFFF'; c.lineWidth = 2.2 * U; c.lineCap = 'round'; c.lineJoin = 'round';
    if (k === 'key') { c.beginPath(); c.arc(x - r * .22, y - r * .1, r * .24, 0, 7); c.stroke(); c.beginPath(); c.moveTo(x - r * .05, y + r * .07); c.lineTo(x + r * .38, y + r * .5); c.moveTo(x + r * .2, y + r * .32); c.lineTo(x + r * .34, y + r * .18); c.stroke(); }
    else if (k === 'lock') { c.strokeRect(x - r * .34, y - r * .02, r * .68, r * .5); c.beginPath(); c.arc(x, y - r * .05, r * .22, Math.PI, 0); c.stroke(); }
    else if (k === 'bolt') { c.beginPath(); c.moveTo(x + r * .08, y - r * .5); c.lineTo(x - r * .28, y + r * .06); c.lineTo(x, y + r * .06); c.lineTo(x - r * .08, y + r * .5); c.lineTo(x + r * .28, y - r * .06); c.lineTo(x, y - r * .06); c.closePath(); c.fill(); }
    else if (k === 'check') { c.beginPath(); c.moveTo(x - r * .3, y); c.lineTo(x - r * .06, y + r * .25); c.lineTo(x + r * .34, y - r * .25); c.stroke(); }
    else { c.beginPath(); c.arc(x, y - r * .3, r * .07, 0, 7); c.fill(); c.beginPath(); c.moveTo(x, y - r * .05); c.lineTo(x, y + r * .36); c.stroke(); }
    c.restore();
  }
  let blurCv = null;
  function drawNote(c, sc, t, h, g, active) {
    const tin = h.t + .2, tout = h.t + (h.d || 2.4), pin = clamp((t - tin) / .5), pout = clamp((t - tout) / .32);
    if (pin <= 0 || pout >= 1) return;
    const e = eback(pin) * .35 + eo(pin) * .65, a = eo(pin) * (1 - eio(pout));
    const dd = docAt(sc, active, t), y0 = g.codeTop + 14 * U, lineY = y0 + ((h.lines[0] + h.lines[1]) / 2 - 1) * g.lh + g.lh / 2 - 4 * U;
    const endLen = dd.lines.slice(h.lines[0] - 1, h.lines[1]).reduce((m, l) => Math.max(m, l.length), 0), anchorX = g.gx + endLen * g.cw + 14 * U;
    const near = dd.lines.slice(Math.max(0, h.lines[0] - 2), h.lines[1] + 2).reduce((m, l) => Math.max(m, l.length), 0);
    const nfs = 24 * U, ir = 19 * U, padX = 22 * U, gap = 16 * U, maxTW = 420 * U;
    const Lr = layoutRich(c, h.note, nfs, 600, maxTW), lines = Lr.lines.length;
    const tw = Math.max(...Lr.lines.map(ln => ln.reduce((s2, w) => s2 + w.wd, 0) + Lr.sp * (ln.length - 1)));
    const nw = padX * 2 + ir * 2 + gap + tw, nh = Math.max(ir * 2 + 26 * U, lines * nfs * 1.32 + 30 * U);
    let nx = Math.min(g.gx + near * g.cw + 90 * U, g.x + g.w - nw - 36 * U); const ny0 = clamp(lineY - nh / 2, g.codeTop + 8 * U, g.pt - nh - 12 * U);
    const ny = ny0 + (1 - e) * 14 * U, sc2 = .965 + .035 * e, cx0 = nx + nw / 2, cy0 = ny + nh / 2;
    const rx = cx0 - nw * sc2 / 2, ry = cy0 - nh * sc2 / 2, rw = nw * sc2, rh = nh * sc2, rad = 18 * U * sc2;
    // conector: punto en la línea y trazo fino hasta la tarjeta
    c.save(); c.globalAlpha = a; c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 1.5 * U; c.setLineDash([]); const dp = eo(clamp((t - tin - .1) / .45));
    c.beginPath(); c.moveTo(anchorX, lineY); c.lineTo(lerp(anchorX, rx, dp), lerp(lineY, cy0, dp)); c.stroke();
    c.fillStyle = '#0A84FF'; c.beginPath(); c.arc(anchorX, lineY, 4.5 * U, 0, 7); c.fill(); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 1.5 * U; c.stroke(); c.restore();
    // vidrio esmerilado: copia borrosa de lo que hay detrás
    try {
      const M = c.getTransform(), sx = M.a * rx + M.e, sy = M.d * ry + M.f, sw = M.a * rw, sh = M.d * rh;
      if (!blurCv) blurCv = document.createElement('canvas'); blurCv.width = c.canvas.width; blurCv.height = c.canvas.height;
      const bx = blurCv.getContext('2d'); bx.clearRect(0, 0, blurCv.width, blurCv.height); bx.filter = 'blur(' + Math.round(22 * M.a) + 'px)'; bx.drawImage(c.canvas, 0, 0); bx.filter = 'none';
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = a; rrect(c, sx, sy, sw, sh, rad * M.a); c.clip(); c.drawImage(blurCv, sx, sy, sw, sh, sx, sy, sw, sh); c.restore();
    } catch (err) { }
    c.save(); c.globalAlpha = a; shadow(c, true, 50 * U, 18 * U, 'rgba(0,0,0,.5)'); rrect(c, rx, ry, rw, rh, rad); c.fillStyle = 'rgba(38,38,42,.78)'; c.fill(); shadow(c, false);
    const gl = c.createLinearGradient(0, ry, 0, ry + rh); gl.addColorStop(0, 'rgba(255,255,255,.09)'); gl.addColorStop(.5, 'rgba(255,255,255,0)'); c.fillStyle = gl; c.fill();
    c.strokeStyle = 'rgba(255,255,255,.16)'; c.lineWidth = 1 * U; c.stroke(); c.restore();
    // ícono redondo con degradado
    c.save(); c.globalAlpha = a; c.translate(cx0, cy0); c.scale(sc2, sc2); c.translate(-cx0, -cy0);
    const icx = nx + padX + ir, icy = ny + nh / 2, col = { key: ['#FF9F0A', '#FF6B00'], lock: ['#30D158', '#00A86B'], bolt: ['#BF5AF2', '#7D3CFF'], check: ['#30D158', '#00A86B'] }[h.icon] || ['#0A84FF', '#5E5CE6'];
    const ig = c.createLinearGradient(icx, icy - ir, icx, icy + ir); ig.addColorStop(0, col[0]); ig.addColorStop(1, col[1]); c.fillStyle = ig; c.beginPath(); c.arc(icx, icy, ir, 0, 7); c.fill();
    noteGlyph(c, h.icon, icx, icy, ir);
    // texto: blanco, el concepto en azul claro, entra palabra por palabra con un fundido suave
    c.font = font(600, nfs, SANS); c.textBaseline = 'alphabetic'; let idx = 0; const tx0 = icx + ir + gap, ty0 = ny + nh / 2 - (lines - 1) * nfs * 1.32 / 2 + nfs * .36;
    Lr.lines.forEach((ln, li) => { let x = tx0; ln.forEach(w => { const wa = eo(clamp((t - tin - .12 - idx * .025) / .3)); idx++; c.globalAlpha = a * wa; c.fillStyle = w.st === '*' ? '#64D2FF' : w.st === '~' ? '#FF6961' : '#F5F5F7'; c.fillText(w.w, x, ty0 + li * nfs * 1.32 + (1 - wa) * 4 * U); x += w.wd + Lr.sp; }); });
    c.restore();
  }

  /* ---------- dibujo de piezas ---------- */
  function icon(c, kind, x, y, s, col) {
    c.save(); c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 1.8 * U; c.lineJoin = 'round'; c.lineCap = 'round';
    if (kind === 'files') { c.strokeRect(x - s * .3, y - s * .42, s * .55, s * .7); c.beginPath(); c.moveTo(x - s * .12, y - s * .55); c.lineTo(x + s * .42, y - s * .55); c.lineTo(x + s * .42, y + s * .2); c.stroke(); }
    else if (kind === 'search') { c.beginPath(); c.arc(x + s * .06, y - s * .08, s * .3, 0, 7); c.stroke(); c.beginPath(); c.moveTo(x - s * .16, y + s * .16); c.lineTo(x - s * .42, y + s * .42); c.stroke(); }
    else if (kind === 'git') { [[-.25, -.38], [-.25, .38], [.28, -.1]].forEach(([a, b]) => { c.beginPath(); c.arc(x + a * s, y + b * s, s * .11, 0, 7); c.stroke(); }); c.beginPath(); c.moveTo(x - .25 * s, y - .27 * s); c.lineTo(x - .25 * s, y + .27 * s); c.moveTo(x + .28 * s, y + .01 * s); c.quadraticCurveTo(x + .28 * s, y + .2 * s, x - .2 * s, y + .3 * s); c.stroke(); }
    else if (kind === 'run') { c.beginPath(); c.moveTo(x - s * .28, y - s * .4); c.lineTo(x + s * .38, y); c.lineTo(x - s * .28, y + s * .4); c.closePath(); c.stroke(); }
    else if (kind === 'ext') { [[-.36, -.02], [-.02, -.02], [-.36, .32], [-.02, .32]].forEach(([a, b]) => c.strokeRect(x + a * s, y + b * s - s * .3, s * .3, s * .3)); }
    else if (kind === 'gear') { c.beginPath(); c.arc(x, y, s * .2, 0, 7); c.stroke(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; c.beginPath(); c.moveTo(x + Math.cos(a) * s * .3, y + Math.sin(a) * s * .3); c.lineTo(x + Math.cos(a) * s * .42, y + Math.sin(a) * s * .42); c.stroke(); } }
    else if (kind === 'user') { c.beginPath(); c.arc(x, y - s * .14, s * .17, 0, 7); c.stroke(); c.beginPath(); c.arc(x, y + s * .42, s * .34, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); }
    else if (kind === 'newfile') { c.strokeRect(x - s * .28, y - s * .38, s * .5, s * .72); c.beginPath(); c.moveTo(x + s * .32, y - s * .2); c.lineTo(x + s * .32, y + .2 * s); c.moveTo(x + s * .12, y); c.lineTo(x + s * .52, y); c.stroke(); }
    else if (kind === 'newdir') { c.beginPath(); c.moveTo(x - s * .4, y - s * .3); c.lineTo(x - s * .1, y - s * .3); c.lineTo(x, y - s * .18); c.lineTo(x + s * .35, y - s * .18); c.lineTo(x + s * .35, y + s * .32); c.lineTo(x - s * .4, y + s * .32); c.closePath(); c.stroke(); }
    else if (kind === 'refresh') { c.beginPath(); c.arc(x, y, s * .3, -.3, 4.6); c.stroke(); c.beginPath(); c.moveTo(x + s * .32, y - s * .32); c.lineTo(x + s * .3, y - s * .08); c.lineTo(x + s * .08, y - s * .1); c.stroke(); }
    else if (kind === 'collapse') { c.strokeRect(x - s * .34, y - s * .34, s * .68, s * .68); c.beginPath(); c.moveTo(x - s * .16, y); c.lineTo(x + s * .16, y); c.stroke(); }
    c.restore();
  }
  function chevron(c, x, y, open, col) { c.save(); c.strokeStyle = col; c.lineWidth = 1.6 * U; c.beginPath(); if (open) { c.moveTo(x - 4 * U, y - 2 * U); c.lineTo(x, y + 2.5 * U); c.lineTo(x + 4 * U, y - 2 * U); } else { c.moveTo(x - 2 * U, y - 4.5 * U); c.lineTo(x + 2.5 * U, y); c.lineTo(x - 2 * U, y + 4.5 * U); } c.stroke(); c.restore(); }
  function fileIcon(c, name, x, y) {
    c.save(); c.textBaseline = 'middle'; c.textAlign = 'center';
    if (/\.json$/.test(name)) { c.font = font(700, 12 * U, MONO); c.fillStyle = '#CBCB41'; c.fillText('{}', x, y + 1 * U); }
    else if (name === '.gitignore') { c.fillStyle = '#E37933'; c.translate(x, y); c.rotate(Math.PI / 4); c.fillRect(-5 * U, -5 * U, 10 * U, 10 * U); }
    else if (/^\.env/.test(name)) { c.fillStyle = '#E5C07B'; [-3.5, 0, 3.5].forEach(d => c.fillRect(x - 6 * U, y + d * U - 1 * U, 12 * U, 2 * U)); }
    else if (/\.js$/.test(name)) { c.font = font(700, 11 * U, MONO); c.fillStyle = '#CBCB41'; c.fillText('JS', x, y + 1 * U); }
    else { c.fillStyle = '#8A8A8A'; [-3, 1, 5].forEach(d => c.fillRect(x - 5 * U, y + (d - 1) * U - 1, 10 * U, 1.6 * U)); }
    c.restore();
  }
  function txt(c, s, x, y, size, col, w = 400, f = SANS, al = 'left') { c.font = font(w, size, f); c.fillStyle = col; c.textAlign = al; c.textBaseline = 'middle'; c.fillText(s, x, y); c.textAlign = 'left'; c.textBaseline = 'alphabetic'; }

  function desktop(c, t) {
    const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#1B1238'); g.addColorStop(.5, '#2B1B54'); g.addColorStop(1, '#0E2A44'); c.fillStyle = g; c.fillRect(-200, -200, W + 400, H + 400);
    [[.15, .2, '#7C3AED', .5], [.85, .3, '#F97316', .28], [.6, .9, '#06B6D4', .35], [.3, .8, '#DB2777', .25]].forEach(([px, py, col, a], i) => {
      const x = (px + .03 * Math.sin(t * .2 + i)) * W, y = (py + .03 * Math.cos(t * .17 + i)) * H, r = .5 * W; const rg = c.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, alpha(col, a)); rg.addColorStop(1, alpha(col, 0)); c.fillStyle = rg; c.fillRect(-200, -200, W + 400, H + 400); });
    // barra de menú
    c.fillStyle = 'rgba(20,16,36,.55)'; c.fillRect(-200, 0, W + 400, 32 * U);
    c.fillStyle = '#E8E6F0'; c.beginPath(); c.arc(30 * U, 16 * U, 7 * U, 0, 7); c.fill();
    let x = 54 * U; txt(c, 'Editor', x, 16 * U, 15 * U, '#FFFFFF', 800); x += 70 * U;
    ['Archivo', 'Editar', 'Selección', 'Ver', 'Ir', 'Ejecutar', 'Terminal', 'Ayuda'].forEach(m => { txt(c, m, x, 16 * U, 15 * U, '#ECEAF4', 600); c.font = font(600, 15 * U); x += c.measureText(m).width + 22 * U; });
    txt(c, 'mié 16 dic  10:24', W - 24 * U, 16 * U, 15 * U, '#ECEAF4', 600, SANS, 'right');
    c.save(); c.strokeStyle = '#ECEAF4'; c.lineWidth = 1.6 * U; c.strokeRect(W - 214 * U, 10 * U, 24 * U, 12 * U); c.fillStyle = '#ECEAF4'; c.fillRect(W - 211 * U, 13 * U, 16 * U, 6 * U); c.fillRect(W - 189 * U, 14 * U, 2 * U, 4 * U);
    for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(W - 246 * U, 22 * U, (4 + i * 4) * U, -Math.PI * .75, -Math.PI * .25); c.stroke(); } c.restore();
    // dock
    const items = ['folder', 'globe', 'editor', 'term', 'gear'], s = 58 * U, gap = 14 * U, dw = items.length * s + (items.length + 1) * gap, dx = (W - dw) / 2, dy = H - 80 * U;
    c.save(); c.fillStyle = 'rgba(40,32,70,.55)'; rrect(c, dx, dy, dw, s + 2 * gap - 6 * U, 22 * U); c.fill(); c.strokeStyle = 'rgba(255,255,255,.16)'; c.lineWidth = 1; c.stroke(); c.restore();
    items.forEach((k, i) => { const ix = dx + gap + i * (s + gap), iy = dy + gap - 3 * U; c.save(); rrect(c, ix, iy, s, s, 14 * U);
      const fill = { folder: '#3B82F6', globe: '#0EA5E9', editor: '#2563EB', term: '#111827', gear: '#6B7280' }[k]; c.fillStyle = fill; c.fill(); c.restore();
      const cx = ix + s / 2, cy = iy + s / 2;
      if (k === 'folder') { c.fillStyle = '#BFDBFE'; c.fillRect(cx - 16 * U, cy - 8 * U, 32 * U, 20 * U); c.fillRect(cx - 16 * U, cy - 13 * U, 13 * U, 6 * U); }
      if (k === 'globe') { c.save(); c.strokeStyle = '#E0F2FE'; c.lineWidth = 2.5 * U; c.beginPath(); c.arc(cx, cy, 16 * U, 0, 7); c.stroke(); c.beginPath(); c.ellipse(cx, cy, 7 * U, 16 * U, 0, 0, 7); c.stroke(); c.beginPath(); c.moveTo(cx - 16 * U, cy); c.lineTo(cx + 16 * U, cy); c.stroke(); c.restore(); }
      if (k === 'editor') txt(c, '</>', cx, cy + 1 * U, 19 * U, '#FFFFFF', 700, MONO, 'center');
      if (k === 'term') txt(c, '>_', cx, cy + 1 * U, 20 * U, '#4ADE80', 700, MONO, 'center');
      if (k === 'gear') icon(c, 'gear', cx, cy, 44 * U, '#E5E7EB');
      if (k === 'editor' || k === 'term') { c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.arc(cx, iy + s + 7 * U, 2.5 * U, 0, 7); c.fill(); } });
  }

  function drawIde(c, sc, t) {
    const g = geo(), M = termModel(sc);
    // estado
    const opens = (sc.open || []).filter(o => t >= o.t), active = opens.length ? opens[opens.length - 1].file : null;
    const doc = active ? docAt(sc, active, t) : null;
    const termTyping = M.find(l => l.kind === 'cmd' && t >= l.t && t < l.t + l.d + .1);
    const focusTerm = (() => { let last = -1, f = 'term'; M.forEach(l => { if (l.kind === 'cmd' && l.t <= t && l.t > last) { last = l.t; f = 'term'; } }); opens.forEach(o => { if (o.t > last) { last = o.t; f = 'ed'; } }); return f === 'term'; })();
    // posiciones del cursor de texto
    const visible = M.filter(l => t >= l.show), maxRows = Math.floor((g.bot - g.pt - 46 * U) / (L.tlh * U)), scroll = Math.max(0, visible.length + (visible.length && visible[visible.length - 1].kind === 'out' ? 1 : 0) - maxRows);
    const tRowY = i => g.pt + 52 * U + (i - scroll) * L.tlh * U, tcw = L.tfs * U * .6, tx0 = g.ex + 22 * U;
    const termCaret = tt => { const vis = M.filter(l => tt >= l.show); const l = vis[vis.length - 1]; if (!l || l.kind !== 'cmd') return null; const sr = Math.max(0, vis.length - maxRows); return { x: tx0 + (l.p.length + 1 + typedN(l.text, tt - l.t, l.cps)) * tcw, y: g.pt + 52 * U + (vis.length - 1 - sr) * L.tlh * U }; };
    const edCaret = tt => { const o = (sc.open || []).filter(q => tt >= q.t); if (!o.length) return null; const d = docAt(sc, o[o.length - 1].file, tt); if (!d.caret) return null; return { x: g.gx + d.caret.col * g.cw, y: g.codeTop + 14 * U + d.caret.row * g.lh + g.fs * .5, typing: d.typing }; };
    // cámara: zonas con nombre; "sigue" al cursor de texto al escribir
    const zones = { all: { x: W / 2, y: H / 2, z: 1 }, term: { x: g.ex + g.ew / 2, y: (g.pt + g.bot) / 2, z: 1.75 }, editor: { x: g.ex + g.ew / 2, y: (g.top + g.pt) / 2 + 6 * U, z: 1.3 }, tree: { x: g.sx + 220 * U, y: g.top + 200 * U, z: 1.7 }, left: { x: 800 * U, y: 520 * U, z: 1.2 }, code: { x: g.ex + 600 * U, y: g.codeTop + 190 * U, z: 1.5 } };
    const cam = springCam(sc, 'ide', t, tt => {
      const ks = (sc.cam || []).filter(k => k.t <= tt), k = ks[ks.length - 1] || { on: 'all' }; let z0 = zones[k.on] || zones.all; let p = { ...z0, z: k.z || z0.z, w: k.w || 4.2 };
      if (k.follow) { const cr = k.on === 'term' ? termCaret(tt) : edCaret(tt); if (cr) { const hw0 = W / (2 * p.z); p.x = Math.max(g.ex + hw0 - 30 * U, cr.x + 160 * U - hw0); if (k.on === 'term') p.y = Math.min(p.y, cr.y + 40 * U); else p.y = cr.y; p.w = 6; } }
      const hw = W / (2 * p.z), hh = H / (2 * p.z); p.x = clamp(p.x, hw, W - hw); p.y = clamp(p.y, hh, H - hh); return p; });
    c.save(); applyCam(c, cam, t, sc);
    desktop(c, t);
    // ventana
    c.save(); shadow(c, true, 70 * U, 24 * U, 'rgba(0,0,0,.55)'); rrect(c, g.x, g.y, g.w, g.h, 12 * U); c.fillStyle = C.bg; c.fill(); shadow(c, false); c.restore();
    c.save(); rrect(c, g.x, g.y, g.w, g.h, 12 * U); c.clip();
    c.fillStyle = C.bar; c.fillRect(g.x, g.y, g.w, L.title * U); c.fillStyle = C.line; c.fillRect(g.x, g.top - 1, g.w, 1);
    ['#FF5F57', '#FEBC2E', '#28C840'].forEach((col, i) => { c.fillStyle = col; c.beginPath(); c.arc(g.x + (22 + i * 21) * U, g.y + 20 * U, 6.5 * U, 0, 7); c.fill(); });
    c.save(); c.fillStyle = '#2A2A2A'; rrect(c, g.x + g.w / 2 - 250 * U, g.y + 7 * U, 500 * U, 26 * U, 7 * U); c.fill(); c.strokeStyle = '#3C3C3C'; c.lineWidth = 1; c.stroke(); c.restore();
    icon(c, 'search', g.x + g.w / 2 - 230 * U, g.y + 20 * U, 14 * U, C.dim);
    txt(c, (active ? active + ' — ' : '') + (sc.workspace || 'proyecto'), g.x + g.w / 2, g.y + 20 * U, 14 * U, C.txt, 600, SANS, 'center');
    // barra de actividad
    c.fillStyle = C.side; c.fillRect(g.x, g.top, L.act * U, g.bot - g.top);
    ['files', 'search', 'git', 'run', 'ext'].forEach((k, i) => { const y = g.top + (28 + i * 50) * U; icon(c, k, g.x + 26 * U, y, 24 * U, i === 0 ? '#FFFFFF' : '#8A8A8A'); if (!i) { c.fillStyle = C.blue; c.fillRect(g.x, y - 18 * U, 2 * U, 36 * U); } });
    icon(c, 'user', g.x + 26 * U, g.bot - 70 * U, 24 * U, '#8A8A8A'); icon(c, 'gear', g.x + 26 * U, g.bot - 26 * U, 24 * U, '#8A8A8A');
    // explorador
    c.fillStyle = C.side; c.fillRect(g.sx, g.top, L.side * U, g.bot - g.top); c.fillStyle = C.line; c.fillRect(g.ex - 1, g.top, 1, g.bot - g.top);
    txt(c, 'EXPLORADOR', g.sx + 20 * U, g.top + 18 * U, 12 * U, C.dim, 700); txt(c, '···', g.ex - 22 * U, g.top + 16 * U, 15 * U, C.dim, 700, SANS, 'right');
    chevron(c, g.sx + 14 * U, g.top + 49 * U, true, C.txt); txt(c, (sc.workspace || 'proyecto').toUpperCase(), g.sx + 26 * U, g.top + 49 * U, 12 * U, C.txt, 800);
    [['newfile', 84], ['newdir', 60], ['refresh', 36], ['collapse', 14]].forEach(([k, dx]) => icon(c, k, g.ex - dx * U, g.top + 49 * U, 15 * U, C.txt));
    const rows = rowsAt(sc, t), inp = (sc.newfile || []).find(n => t >= n.t0 && t < n.t1);
    let list = rows.map(r => ({ ...r }));
    if (inp) { const at = list.findIndex(r => r.name === inp.before); const row = { name: inp.name.slice(0, typedN(inp.name, t - inp.t0 - .25, inp.cps || 14)), depth: inp.depth, input: true }; if (at >= 0) list.splice(at, 0, row); else list.push(row); }
    list.forEach((r, i) => { const y = g.top + (68 + i * 26) * U, x = g.sx + (22 + r.depth * 16) * U, ap = r.input ? 1 : eo(lin(t, r.at, .3));
      c.save(); c.globalAlpha = ap;
      if (r.input) { c.fillStyle = '#313131'; c.fillRect(x + 26 * U, y - 11 * U, g.ex - x - 36 * U, 22 * U); c.strokeStyle = C.blue; c.lineWidth = 1.2 * U; c.strokeRect(x + 26 * U, y - 11 * U, g.ex - x - 36 * U, 22 * U); }
      else if (r.name === active) { c.fillStyle = focusTerm ? C.act : '#04395E'; c.fillRect(g.sx, y - 13 * U, L.side * U - 1, 26 * U); if (!focusTerm) { c.strokeStyle = C.blue; c.lineWidth = 1; c.strokeRect(g.sx + .5, y - 12.5 * U, L.side * U - 2, 25 * U); } }
      else if (r.flash != null && t >= r.at && t < r.at + 1.2) { c.fillStyle = alpha('#2F81F7', .35 * (1 - lin(t, r.at + .3, .9))); c.fillRect(g.sx, y - 13 * U, L.side * U - 1, 26 * U); }
      if (r.kind === 'dir') chevron(c, x + 8 * U, y, !!(r.openAt != null && t >= r.openAt), C.txt); else fileIcon(c, r.name, x + 14 * U, y);
      txt(c, r.name + (r.input && Math.floor(t * 2) % 2 === 0 ? '|' : ''), x + 30 * U, y, 15 * U, r.dim ? '#8C8C8C' : C.txt, 500);
      c.restore(); });
    // pestañas
    c.fillStyle = C.bar; c.fillRect(g.ex, g.top, g.ew, L.tabs * U); c.fillStyle = C.line; c.fillRect(g.ex, g.top + L.tabs * U - 1, g.ew, 1);
    let tx = g.ex; const seen = []; opens.forEach(o => { if (!seen.includes(o.file)) seen.push(o.file); });
    seen.forEach(f => { c.font = font(500, 14 * U); const tw = c.measureText(f).width + 76 * U, on = f === active, dd = docAt(sc, f, t);
      c.fillStyle = on ? C.bg : '#181818'; c.fillRect(tx, g.top, tw, L.tabs * U); if (on) { c.fillStyle = C.blue; c.fillRect(tx, g.top, tw, 2 * U); } c.fillStyle = C.line; c.fillRect(tx + tw - 1, g.top, 1, L.tabs * U);
      fileIcon(c, f, tx + 22 * U, g.top + 20 * U); txt(c, f, tx + 38 * U, g.top + 20 * U, 14 * U, on ? '#FFFFFF' : C.dim, 500);
      if (dd.dirty) { c.fillStyle = on ? '#FFFFFF' : C.dim; c.beginPath(); c.arc(tx + tw - 20 * U, g.top + 20 * U, 4.5 * U, 0, 7); c.fill(); } else if (on) txt(c, '×', tx + tw - 20 * U, g.top + 19 * U, 18 * U, C.txt, 400, SANS, 'center');
      tx += tw; });
    // editor
    c.save(); c.beginPath(); c.rect(g.ex, g.top + L.tabs * U, g.ew, g.pt - g.top - L.tabs * U); c.clip();
    if (!doc) { [['Mostrar todos los comandos', 'Mayús + Cmd + P'], ['Ir al archivo', 'Cmd + P'], ['Buscar en archivos', 'Mayús + Cmd + F'], ['Abrir terminal', 'Ctrl + `']].forEach(([a, b], i) => { const y = g.top + 200 * U + i * 34 * U; txt(c, a, g.ex + g.ew / 2 - 14 * U, y, 15 * U, '#7A7A7A', 500, SANS, 'right'); txt(c, b, g.ex + g.ew / 2 + 14 * U, y, 14 * U, '#7A7A7A', 500, MONO); }); }
    else {
      // migas
      let bx = g.ex + 18 * U; const by = g.top + (L.tabs + 13) * U; const crumbs = (sc.crumb || []).concat([active]);
      crumbs.forEach((s, i) => { if (i === crumbs.length - 1) fileIcon(c, s, bx + 6 * U, by), bx += 16 * U; txt(c, s, bx, by, 13 * U, C.dim, 500); c.font = font(500, 13 * U); bx += c.measureText(s).width + 10 * U; if (i < crumbs.length - 1) { chevron(c, bx, by, false, C.dim); bx += 14 * U; } });
      const y0 = g.codeTop + 14 * U;
      // línea actual y selección
      if (doc.caret && !focusTerm) { const y = y0 + doc.caret.row * g.lh; c.strokeStyle = '#282828'; c.lineWidth = 2 * U; c.strokeRect(g.ex + 2 * U, y - 4 * U, g.ew - 4 * U, g.lh); }
      (sc.notes || []).forEach(h => { if (h.file !== active) return; const a = eo(lin(t, h.t, .35)) * (1 - eio(lin(t, h.t + (h.d || 2.4), .35))); if (a <= 0) return; const hy = y0 + (h.lines[0] - 1) * g.lh - 4 * U, hh = (h.lines[1] - h.lines[0] + 1) * g.lh; c.fillStyle = alpha('#0A84FF', .13 * a); c.fillRect(g.ex, hy, g.ew, hh); c.fillStyle = alpha('#0A84FF', a); rrect(c, g.ex + 2 * U, hy + 3 * U, 3 * U, hh - 6 * U, 1.5 * U); c.fill(); });
      if (doc.sel) { const [a, b] = doc.sel; for (let r = a.row; r <= b.row; r++) { const c0 = r === a.row ? a.col : 0, c1 = r === b.row ? b.col : doc.lines[r].length + 1; c.fillStyle = C.sel; c.fillRect(g.gx + c0 * g.cw, y0 + r * g.lh - 4 * U, (c1 - c0) * g.cw, g.lh); } }
      doc.lines.forEach((ln, i) => { const y = y0 + i * g.lh + g.fs * .55; const cur = doc.caret && doc.caret.row === i && !focusTerm;
        txt(c, String(i + 1), g.gx - 34 * U, y, g.fs * .88, cur ? '#CCCCCC' : '#6E7681', 400, MONO, 'right');
        let x = g.gx; c.font = font(400, g.fs, MONO); c.textBaseline = 'middle'; hiLine(active, ln).forEach(([s, col]) => { c.fillStyle = col; c.fillText(s, x, y); x += s.length * g.cw; }); c.textBaseline = 'alphabetic';
        // guías de sangría
        const ind = (ln.match(/^ */)[0].length / 2) | 0; for (let k = 1; k <= ind; k++) { c.fillStyle = '#404040'; c.fillRect(g.gx + (k - 1) * 2 * g.cw, y - g.lh / 2, 1, g.lh); } });
      if (doc.caret && !focusTerm && (doc.typing || Math.floor(t * 1.9) % 2 === 0)) { c.fillStyle = '#AEAFAD'; c.fillRect(g.gx + doc.caret.col * g.cw - 1 * U, y0 + doc.caret.row * g.lh - 2 * U, 2 * U, g.lh - 4 * U); }
    }
    c.restore();
    // panel de terminal
    c.fillStyle = C.bar; c.fillRect(g.ex, g.pt, g.ew, g.bot - g.pt); c.fillStyle = C.line; c.fillRect(g.ex, g.pt, g.ew, 1);
    let px = g.ex + 20 * U; ['PROBLEMAS', 'SALIDA', 'CONSOLA DE DEPURACIÓN', 'TERMINAL', 'PUERTOS'].forEach(k => { const on = k === 'TERMINAL'; txt(c, k, px, g.pt + 20 * U, 12 * U, on ? '#E7E7E7' : '#8A8A8A', 700); c.font = font(700, 12 * U); const w = c.measureText(k).width; if (on) { c.fillStyle = C.blue; c.fillRect(px, g.pt + 33 * U, w, 1.5 * U); } px += w + 26 * U; });
    txt(c, 'zsh  +  ···', g.x + g.w - 24 * U, g.pt + 20 * U, 13 * U, '#8A8A8A', 600, SANS, 'right');
    c.save(); c.beginPath(); c.rect(g.ex, g.pt + 38 * U, g.ew, g.bot - g.pt - 38 * U); c.clip();
    visible.forEach((l, i) => { const y = tRowY(i); if (y < g.pt + 40 * U) return; c.font = font(400, L.tfs * U, MONO); c.textBaseline = 'middle';
      if (l.kind === 'cmd') { c.fillStyle = '#23D18B'; c.fillText(l.p, tx0, y); const n = typedN(l.text, t - l.t, l.cps); c.fillStyle = '#E5E5E5'; c.fillText(l.text.slice(0, n), tx0 + (l.p.length + 1) * tcw, y);
        if (i === visible.length - 1 && focusTerm) { c.fillStyle = '#E5E5E5'; c.fillRect(tx0 + (l.p.length + 1 + n) * tcw, y - L.tfs * U * .62, tcw, L.tfs * U * 1.2); } }
      else { c.fillStyle = l.color || (/vulnerabilities/.test(l.text) ? '#23D18B' : '#CCCCCC'); c.fillText(l.text, tx0, y); }
      c.textBaseline = 'alphabetic'; });
    const lastV = visible[visible.length - 1]; if (lastV && lastV.kind === 'out' && sc.idle) { const y = tRowY(visible.length); c.font = font(400, L.tfs * U, MONO); c.textBaseline = 'middle'; c.fillStyle = '#23D18B'; c.fillText(sc.idle, tx0, y); if (focusTerm) { c.fillStyle = '#E5E5E5'; c.fillRect(tx0 + (sc.idle.length + 1) * tcw, y - L.tfs * U * .62, tcw, L.tfs * U * 1.2); } c.textBaseline = 'alphabetic'; }
    c.restore();
    // barra de estado
    c.fillStyle = '#007ACC'; c.fillRect(g.x, g.bot, g.w, L.status * U);
    txt(c, '⊗ 0   △ 0', g.x + 16 * U, g.bot + 13 * U, 13 * U, '#FFFFFF', 600);
    const lang = !active ? '' : /\.json$/.test(active) ? '{ } JSON' : active === '.gitignore' ? 'Ignore' : /\.js$/.test(active) ? 'JavaScript' : 'Texto sin formato';
    const pos = doc && doc.caret ? `Lín. ${doc.caret.row + 1}, col. ${doc.caret.col + 1}` : '';
    txt(c, [pos, active ? 'Espacios: 2' : '', active ? 'UTF-8' : '', active ? 'LF' : '', lang].filter(Boolean).join('     '), g.x + g.w - 20 * U, g.bot + 13 * U, 13 * U, '#FFFFFF', 600, SANS, 'right');
    c.restore();
    // notas estilo Apple: vidrio esmerilado oscuro, ícono redondo, texto blanco y una línea fina que apunta a la línea de código
    (sc.notes || []).forEach(h => { if (h.file !== active) return; drawNote(c, sc, t, h, g, active); });
    // mouse: se oculta al escribir, reaparece al moverse; onda en cada clic
    const m = mouseAt(sc, t), typingNow = !!termTyping || !!(doc && doc.typing) || !!inp;
    (sc.mouse || []).forEach(k => { if (!k.click) return; const d = t - k.t; if (d < 0 || d > .5) return; c.save(); c.strokeStyle = alpha('#60A5FA', .9 * (1 - d / .5)); c.lineWidth = 3 * U; c.beginPath(); c.arc(m.x, m.y, (8 + 40 * eo(d / .5)) * U, 0, 7); c.stroke(); c.restore(); });
    const press = (sc.mouse || []).some(k => k.click && t >= k.t && t < k.t + .12);
    if (!(typingNow && !m.moving)) { const s = (press ? .86 : 1) * 1.15 * U; c.save(); c.translate(m.x, m.y); c.scale(s, s); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 24); c.lineTo(6, 18.5); c.lineTo(10.5, 28); c.lineTo(14.5, 26.2); c.lineTo(10.2, 17); c.lineTo(17.5, 17); c.closePath();
      c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 6; c.shadowOffsetY = 2; c.fillStyle = '#FFFFFF'; c.fill(); c.shadowColor = 'transparent'; c.lineWidth = 1.6; c.strokeStyle = '#111111'; c.stroke(); c.restore(); }
    c.restore();
  }
  SCREENS.add('ide');
  DRAW.ide = drawIde;
  window.IDE_DOC = docAt; window.IDE_TYPEDUR = typedDur;
})();
