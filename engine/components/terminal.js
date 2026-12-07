/** @componente terminal
 *  @tipo escena
 *  @que Terminal simulada: comandos que se escriben con la cámara (resorte) siguiendo el cursor y salida coloreada; se aleja al salir el resultado. Fondo shader detrás.
 *  @cuando Instalar y usar herramientas. Rotula "(ejemplo)" si la salida es ilustrativa.
 *  @ejemplo {"type":"terminal","title":"Terminal (ejemplo)","lines":[{"cmd":"cargo install ripgrep","at":"cargo"},{"out":"Installed package ripgrep"}]}
 */
/* ---------- terminal (simulada) y editor de código: la cámara sigue lo que se escribe ---------- */
function termModel(sc) {
  if (sc._tm) return sc._tm;
  const lines = []; let tt = 0;
  (sc.lines || []).forEach((l, i) => {
    if (l.cmd != null) { const st = l.t ?? (tt + .35); const d = typeDur(l.cmd, l.cps || 17); lines.push({ kind: 'cmd', text: l.cmd, t: st, d, cps: l.cps || 17 }); tt = st + d + .15; }
    else { const st = l.t ?? (tt + .18); String(l.out).split('\n').forEach((o, j) => lines.push({ kind: 'out', text: o, t: st + j * .07, color: l.color })); tt = st + String(l.out).split('\n').length * .07; }
  });
  return (sc._tm = { lines, end: tt });
}
function outColor(s, c0) {
  if (c0) return COL(c0);
  if (/^\s*(✔|✓|done|ok\b|success|listo)/i.test(s)) return '#3FB950'; if (/(error|✗|failed|fatal)/i.test(s)) return '#F85149';
  if (/^\s*(warn|!|⚠)/i.test(s)) return '#D29922'; if (/^\s*#/.test(s)) return '#8B949E'; if (/https?:\/\//.test(s)) return '#79C0FF'; return '#C9D1D9';
}
function drawTerminal(c, sc, t) {
  const M = termModel(sc), fs = (sc.size || (VERT ? 34 : 30)) * U, lh = fs * 1.5, cw = fs * .6;
  const ww = VERT ? W * .92 : W * .8, wx = (W - ww) / 2, wy = VERT ? H * .18 : H * .1, wh = VERT ? H * .6 : H * .78, top = 52 * U;
  const maxRows = Math.floor((wh - top - 40 * U) / lh);
  const prompt = sc.prompt || '~/proyecto ❯';
  const visible = M.lines.filter(l => t >= l.t);
  const scrollRows = Math.max(0, visible.length - maxRows);
  const rowY = i => wy + top + 30 * U + (i - scrollRows) * lh + fs;
  const caretAt = tt => {
    const vis = M.lines.filter(l => tt >= l.t), i = vis.length - 1; if (i < 0) return { x: wx + 40 * U, y: wy + top + 40 * U, a: 0 };
    const l = vis[i], sr = Math.max(0, vis.length - maxRows), y = wy + top + 30 * U + (i - sr) * lh + fs * .6;
    if (l.kind === 'cmd') { const n = typedAt(l.text, tt - l.t, l.cps); const typing = tt < l.t + l.d + .25 ? 1 : 0; return { x: wx + 36 * U + (prompt.length + 1 + n) * cw, y, a: typing }; }
    return { x: wx + 36 * U + l.text.length * cw * .5, y, a: 0 };
  };
  // cámara con resorte: mientras se escribe sigue el cursor (con aire por delante); con la salida, se aleja al plano general
  const zt = sc.zoom || (VERT ? 2.0 : 1.75), base = { x: W / 2, y: wy + wh / 2, z: 1 };
  const cam = springCam(sc, 'term', t, tt => { const r = caretAt(tt);
    return r.a ? { x: clamp(r.x + cw * 4, wx + W / (2 * zt), wx + ww - W / (2 * zt)), y: r.y, z: zt, w: 7 } : { ...base, w: 4.5 }; });
  background(c, sc, t, cam); c.save(); applyCam(c, cam, t, sc);
  const ent = eo(lin(t, 0, .5)); c.globalAlpha = ent; c.translate(0, (1 - ent) * 40);
  shadow(c, true, 60, 22, 'rgba(0,0,0,0.35)'); rrect(c, wx, wy, ww, wh, 18 * U); c.fillStyle = '#0D1117'; c.fill(); shadow(c, false);
  c.fillStyle = '#161B22'; rrect(c, wx, wy, ww, top, 18 * U); c.fill(); c.fillRect(wx, wy + top - 18 * U, ww, 18 * U);
  ['#FF5F57', '#FEBC2E', '#28C840'].forEach((col, i) => { c.fillStyle = col; c.beginPath(); c.arc(wx + (28 + i * 24) * U, wy + top / 2, 7.5 * U, 0, 7); c.fill(); });
  c.font = font(400, 19 * U, MONO); c.fillStyle = '#8B949E'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(sc.wtitle || 'terminal — zsh', wx + ww / 2, wy + top / 2); c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  c.save(); c.beginPath(); c.rect(wx, wy + top, ww, wh - top); c.clip();
  visible.forEach((l, i) => {
    const y = rowY(i), x0 = wx + 36 * U; if (y < wy + top) return;
    c.font = font(l.kind === 'cmd' ? 700 : 400, fs, MONO);
    if (l.kind === 'cmd') {
      c.fillStyle = '#3FB950'; c.fillText(prompt, x0, y);
      const n = typedAt(l.text, t - l.t, l.cps); c.fillStyle = '#F0F6FC'; c.fillText(l.text.slice(0, n), x0 + (prompt.length + 1) * cw, y);
      const last = i === visible.length - 1;
      if (last) { c.fillStyle = '#F0F6FC'; c.fillRect(x0 + (prompt.length + 1 + n) * cw, y - fs * .85, cw * .9, fs * 1.05); }
    } else {
      const a = eo(lin(t, l.t, .2)); c.globalAlpha = a; c.fillStyle = outColor(l.text, l.color); c.fillText(l.text, x0, y); c.globalAlpha = 1;
    }
  });
  if (visible.length && visible[visible.length - 1].kind === 'out') { const y = rowY(visible.length); c.font = font(700, fs, MONO); c.fillStyle = '#3FB950'; c.fillText(prompt, wx + 36 * U, y); }
  c.restore(); c.restore();
  if (sc.title) titleCard(c, sc, t);
}
DRAW.terminal = drawTerminal;
