/** @componente code
 *  @tipo escena
 *  @que Editor con resaltado de sintaxis. Modo escribir (la cámara sigue la escritura) o código real de un archivo (codeFile + lines) con notas explicativas junto a las líneas resaltadas.
 *  @cuando Enseñar código: tutorial desde cero o explicar el código real de un repo.
 *  @ejemplo {"type":"code","codeFile":"repo/src/main.rs","lines":[103,126],"highlight":[{"at":"aquí","lines":[109,114],"note":"*Recorre* las carpetas"}]}
 */
const KW = /\b(const|let|var|function|return|if|else|for|while|import|from|export|default|async|await|class|new|def|in|not|and|or|try|except|with|as|pip|npm|npx|SELECT|FROM|WHERE|true|false|null|None|True|False)\b/g;
function hiCode(line) {
  const toks = []; const re = /(\/\/.*|#.*)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`[^`]*`)|(\b\d+(?:\.\d+)?\b)|(\b[A-Za-z_]\w*(?=\())|(\b\w+\b)|(\s+)|(.)/g; let m;
  while ((m = re.exec(line))) { const s = m[0]; let col = '#C9D1D9';
    if (m[1]) col = '#8B949E'; else if (m[2]) col = '#A5D6FF'; else if (m[3]) col = '#79C0FF'; else if (m[4]) col = '#D2A8FF'; else if (m[5] && s.match(KW)) col = '#FF7B72'; toks.push([s, col]); KW.lastIndex = 0; }
  return toks;
}
function drawCode(c, sc, t) {
  const code = sc.code || '', cps = sc.cps || 28, lines = code.split('\n'), maxH = (VERT ? H * .62 : H * .8) - 52 * U - 50 * U;
  const fs = Math.min((sc.size || (VERT ? 32 : 30)) * U, maxH / (lines.length * 1.55)), lh = fs * 1.55, cw = fs * .6;
  const ww = VERT ? W * .92 : W * .78, wx = (W - ww) / 2, top = 52 * U, wh = Math.min(VERT ? H * .62 : H * .8, top + 50 * U + lines.length * lh), wy = (H - wh) / 2 - (VERT ? H * .05 : 0);
  const t0 = sc.typeAt ?? .4, total = code.length, dur = typeDur(code, cps), LS = sc.lineStart || 1, hl = (sc.highlight || []).map(h => ({ ...h, l0: h.lines[0] - LS + 1, l1: h.lines[1] - LS + 1 }));
  const nAt = tt => sc.typed === false ? total : typedAt(code, tt - t0, cps);
  const posOf = n => { const pre = code.slice(0, n).split('\n'); return { row: pre.length - 1, col: pre[pre.length - 1].length }; };
  const gx = wx + 90 * U, gy = wy + top + 30 * U + fs;
  const caretAt = tt => { const n = nAt(tt), p = posOf(n); return { x: gx + p.col * cw, y: gy + p.row * lh - fs * .35, a: (tt > t0 - .1 && tt < t0 + dur + .3 && sc.typed !== false) ? 1 : 0 }; };
  // cámara con resorte: sigue la escritura (con aire por delante) y luego enfoca las líneas resaltadas
  const zt = sc.zoom || (VERT ? 2.1 : 1.7);
  const cam = springCam(sc, 'code', t, tt => {
    const r = caretAt(tt); let g = r.a ? { x: clamp(r.x + cw * 6, wx + W / (2 * zt), wx + ww - W / (2 * zt)), y: r.y, z: zt, w: 7 } : { x: W / 2, y: wy + wh / 2, z: 1, w: 4.5 };
    hl.forEach(h => { if (tt >= h.t && tt < h.t + (h.d || 2.5)) g = { x: h.note ? W / 2 + ww * .04 : W / 2, y: gy + ((h.l0 + h.l1) / 2 - 1) * lh - fs * .3, z: h.z || (h.note ? 1.22 : 1.5), w: 4.5 }; });
    return g; });
  background(c, sc, t, cam); c.save(); applyCam(c, cam, t, sc);
  const ent = eo(lin(t, 0, .5)); c.globalAlpha = ent; c.translate(0, (1 - ent) * 40);
  shadow(c, true, 60, 22, 'rgba(0,0,0,0.35)'); rrect(c, wx, wy, ww, wh, 18 * U); c.fillStyle = '#0D1117'; c.fill(); shadow(c, false);
  c.fillStyle = '#161B22'; rrect(c, wx, wy, ww, top, 18 * U); c.fill(); c.fillRect(wx, wy + top - 18 * U, ww, 18 * U);
  ['#FF5F57', '#FEBC2E', '#28C840'].forEach((col, i) => { c.fillStyle = col; c.beginPath(); c.arc(wx + (28 + i * 24) * U, wy + top / 2, 7.5 * U, 0, 7); c.fill(); });
  c.font = font(400, 19 * U, MONO); c.fillStyle = '#8B949E'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(sc.file || 'main.js', wx + ww / 2, wy + top / 2); c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  c.save(); c.beginPath(); rrect(c, wx, wy + top, ww, wh - top, 18 * U); c.clip();
  const n = nAt(t), shown = code.slice(0, n).split('\n');
  hl.forEach(h => { const a = eo(lin(t, h.t, .4)) * (1 - eio(lin(t, h.t + (h.d || 2.5), .4))); if (a <= 0) return; c.fillStyle = alpha(P.ambar, .16 * a); c.fillRect(wx, gy + (h.l0 - 1) * lh - fs * 1.05, ww, (h.l1 - h.l0 + 1) * lh); c.fillStyle = alpha(P.ambar, a); c.fillRect(wx, gy + (h.l0 - 1) * lh - fs * 1.05, 6 * U, (h.l1 - h.l0 + 1) * lh); });
  shown.forEach((ln, i) => {
    const y = gy + i * lh; c.font = font(400, fs * .8, MONO); c.fillStyle = '#484F58'; c.textAlign = 'right'; c.fillText(String(i + LS), gx - 28 * U, y); c.textAlign = 'left';
    let x = gx; c.font = font(400, fs, MONO); hiCode(ln).forEach(([s, col]) => { c.fillStyle = col; c.fillText(s, x, y); x += s.length * cw; });
  });
  const p = posOf(n); if (sc.typed !== false && n < total) { c.fillStyle = '#F0F6FC'; c.fillRect(gx + p.col * cw, gy + p.row * lh - fs * .85, 3 * U, fs * 1.05); }
  c.restore();
  // notas: tarjeta explicativa junto a las líneas resaltadas (modo "explicar código")
  hl.forEach(h => { if (!h.note) return; const a = eback(lin(t, h.t + .25, .45)) * (1 - eio(lin(t, h.t + (h.d || 2.5), .4))); if (a <= 0) return;
    const nw = Math.min(560 * U, ww * .42), nfs = 30 * U, L2 = layoutRich(c, h.note, nfs, 700, nw - 48 * U), nh = L2.lines.length * nfs * 1.3 + 44 * U;
    const nx = wx + ww - nw - 30 * U, ny = clamp(gy + (h.l0 - 1) * lh - fs * 1.05, wy + top + 10 * U, wy + wh - nh - 10 * U);
    c.save(); c.globalAlpha = clamp(a); c.translate(nx + nw / 2, ny + nh / 2); c.scale(.85 + .15 * a, .85 + .15 * a); c.translate(-(nx + nw / 2), -(ny + nh / 2));
    shadow(c, true, 30, 10, 'rgba(0,0,0,.45)'); rrect(c, nx, ny, nw, nh, 16 * U); c.fillStyle = '#FFF8E6'; c.fill(); shadow(c, false); c.fillStyle = P.ambar; c.fillRect(nx, ny + 14 * U, 6 * U, nh - 28 * U); c.restore();
    const dk = DARKBG; DARKBG = false; c.save(); c.globalAlpha = clamp(a);
    richText(c, h.note, nx + 26 * U, ny + 22 * U + nfs, t, { size: nfs, weight: 700, color: '#0F172A', maxW: nw - 48 * U, t0: h.t + .35, step: .03, lh: 1.3 });
    c.restore(); DARKBG = dk; });
  c.restore(); if (sc.title) titleCard(c, sc, t);
}
DRAW.code = drawCode;
