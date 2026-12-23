// Piezas para videos de agentes de IA: cursores (y su clon), chat con el agente que usa herramientas y pide permiso,
// lienzo de diseño, conexión tipo MCP (enchufe entre dos apps), puerto USB-C, cajón que se abre y pila de mensajes.
// Todas son funciones puras del tiempo. Las formaciones (…F) devuelven partículas para reel.js; las ventanas (…Draw)
// se pasan como st.draw en una toma con ventana.
const L = require('./lib.js');
const { W, H, clamp, lerp, eo, eio, eback, spring, lin, C, rgba, rrect, hash, put, maskF, comp } = L;

/* ---------- cursor ---------- */
function cursorPath(c) { c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 30); c.lineTo(7.5, 23); c.lineTo(12.5, 34.5); c.lineTo(17.5, 32.5); c.lineTo(12.5, 21.5); c.lineTo(22, 21.5); c.closePath(); }
const cursorMask = (s, fill = '#fff') => c => { c.save(); c.translate(W / 2 - 11 * s, H / 2 - 17 * s); c.scale(s, s); cursorPath(c); c.fillStyle = fill; c.fill(); c.lineWidth = 2.4; c.strokeStyle = '#2a2f3a'; c.stroke(); c.restore(); };
// Un cursor de partículas que se parte en dos: o(lt,t) -> {cx, cy, s, split (0..1), gap, colA, colB, a}
const cursorsF = of => {
  const mk = side => maskF((lt, t) => {
    const o = of(lt, t), sp = o.split ?? 0, dx = (o.cx - W / 2) + side * (o.gap ?? 230) * sp, dy = (o.cy - H / 2) + side * 30 * Math.sin(sp * Math.PI);
    const col = side < 0 ? (o.colA || C.white) : (sp > .02 ? (o.colB || C.mint) : (o.colA || C.white));
    return { key: 'cursor' + (o.s || 14), draw: cursorMask(o.s || 14), a: (o.a ?? 1) * (side > 0 ? clamp(sp * 6) : 1), dx, dy, wob: .6, col: (x, y, j, tt) => { const edge = hash(j * 1.7) > .82; return edge ? [40, 46, 60] : col; } };
  });
  return comp([[mk(-1), 1], [mk(1), 1]]);
};

/* ---------- pila de mensajes repetidos (lo que explicas una y otra vez) ---------- */
const bubblesMask = n => c => { for (let k = 0; k < n; k++) { const y = 560 + k * 92, x = 170 + (k % 2) * 60; rrect(c, x, y, 680, 70, 30); c.fillStyle = k % 2 ? '#9fb4ff' : '#f2f4fb'; c.fill(); c.fillStyle = 'rgba(20,24,40,.55)'; [0, 1].forEach(r => c.fillRect(x + 34, y + 22 + r * 18, (r ? 380 : 560) - (k * 23 % 120), 8)); } };
const bubblesF = of => maskF((lt, t) => { const o = of(lt, t); return { key: 'bubbles' + (o.n || 8), draw: bubblesMask(o.n || 8), a: o.a ?? 1, dot: .9, xf: (x, y, j) => { const k = Math.floor((y - 560) / 92), p = eback(clamp((lt - k * .12) / .35)); return [x + (1 - p) * (k % 2 ? 420 : -420), y + (o.squash ? (y - 900) * -o.squash * .8 : 0)]; } }; });

/* ---------- conexión tipo MCP: dos apps y un cable con enchufe ---------- */
// o(lt,t) -> {a, p (cable 0..1), plug (0..1 encaje), imgR (logo derecha), labelL, labelR}
const tilesMask = (imgR) => c => {
  // izquierda: la IA (chispa de cuatro puntas)
  rrect(c, 120, 760, 300, 300, 70); c.fillStyle = '#1b1f2e'; c.fill(); c.lineWidth = 6; c.strokeStyle = '#a78bfa'; c.stroke();
  c.save(); c.translate(270, 910); c.fillStyle = '#c4b5fd'; c.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 26 : 92, a = i * Math.PI / 4 - Math.PI / 2; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); c.restore();
  // derecha: la app (logo oficial)
  rrect(c, 660, 760, 300, 300, 70); c.fillStyle = '#F3E9DD'; c.fill();
  if (imgR) { const w = 230, h = w * imgR.height / imgR.width; c.drawImage(imgR, 810 - w / 2, 910 - h / 2, w, h); }
};
const plugF = of => {
  const tiles = maskF((lt, t) => { const o = of(lt, t); return { key: 'tiles', draw: tilesMask(o.imgR), a: o.a ?? 1, dot: .85 }; });
  const cable = (t, lt, F, i0, n) => {
    const o = of(lt, t), p = o.p ?? 0, plug = o.plug ?? 0;
    const P = u => { const x0 = 420, x1 = 660 - (1 - plug) * 70, y = 910, sag = 150 * (1 - plug * .7); return [lerp(x0, x1, u), y + Math.sin(u * Math.PI) * sag * (1 - u * .2)]; };
    for (let j = 0; j < n; j++) {
      const u = j / n, vis = u <= p ? 1 : 0, [x, y] = P(u), pulse = .5 + .5 * Math.sin(u * 30 - t * 12);
      const col = plug > .9 ? L.mixc(C.mint, C.white, pulse * .6) : L.mixc(C.violet, C.cyan, u);
      put(F, i0 + j, x + (hash(j) - .5) * 6, y + (hash(j * 2) - .5) * 6, col, plug > .9 ? 4.6 : 3.6, vis * (o.a ?? 1));
    }
  };
  return comp([[tiles, 2400], [cable, 800]]);
};

/* ---------- puerto USB-C con enchufe que entra ---------- */
// o(lt,t) -> {a, plug (0..1), cy}
const portMask = c => { rrect(c, 290, 980, 500, 190, 95); c.lineWidth = 22; c.strokeStyle = '#cfd6e6'; c.stroke(); rrect(c, 380, 1050, 320, 50, 25); c.fillStyle = '#7c98ff'; c.fill(); };
const plugMask = c => { rrect(c, 330, 520, 420, 150, 75); c.fillStyle = '#e8ecf6'; c.fill(); rrect(c, 470, 300, 140, 230, 30); c.fillStyle = '#9aa6c2'; c.fill(); };
const usbF = of => comp([
  [maskF((lt, t) => { const o = of(lt, t); return { key: 'port', draw: portMask, a: o.a ?? 1, dot: .85 }; }), 1700],
  [maskF((lt, t) => { const o = of(lt, t), p = eio(o.plug ?? 0); return { key: 'plug', draw: plugMask, a: o.a ?? 1, dot: .85, dy: p * 480, col: (x, y) => p > .97 ? L.mixc([232, 236, 246], C.mint, .5) : [232, 236, 246] }; }), 1500],
]);

/* ---------- cajón que se abre ---------- */
// o(lt,t) -> {a, open (0..1)}
const cabinetMask = c => { rrect(c, 190, 700, 700, 620, 40); c.fillStyle = '#2a3044'; c.fill(); rrect(c, 230, 1030, 620, 250, 24); c.fillStyle = '#3a4260'; c.fill(); rrect(c, 470, 1140, 140, 30, 15); c.fillStyle = '#cfd6e6'; c.fill(); };
const drawerMask = c => { rrect(c, 230, 760, 620, 250, 24); c.fillStyle = '#5b6aa0'; c.fill(); rrect(c, 470, 870, 140, 30, 15); c.fillStyle = '#e8ecf6'; c.fill(); rrect(c, 300, 700, 200, 90, 14); c.fillStyle = '#FBBF24'; c.fill(); rrect(c, 540, 690, 220, 100, 14); c.fillStyle = '#F3E9DD'; c.fill(); };
const drawerF = of => comp([
  [maskF((lt, t) => { const o = of(lt, t); return { key: 'cabinet', draw: cabinetMask, a: o.a ?? 1, dot: .85 }; }), 1600],
  [maskF((lt, t) => { const o = of(lt, t), p = eback(clamp(o.open ?? 0)); return { key: 'drawer', draw: drawerMask, a: o.a ?? 1, dot: .85, dy: 260 - p * 330, xf: (x, y) => [540 + (x - 540) * (1 + .08 * p), y] }; }), 1600],
]);

/* ---------- texto grande de partículas (p. ej. "?") ---------- */
const bigTextF = of => maskF((lt, t) => { const o = of(lt, t); return { key: 'big' + o.txt + o.size, draw: L.textDraw(o.txt, o.size || 700, W / 2, o.cy || 980, '#fff'), a: o.a ?? 1, dot: .9, col: (x, y, j, tt) => L.mixc(o.c0 || C.mint, o.c1 || C.cyan, .5 + .5 * Math.sin(y / 140 + tt * 2)) }; });

/* ---------- ventana: lienzo de diseño (lo creativo) ---------- */
// st: {x,y,w,h, p (trazo 0..1), shapes (0..1), title}
function designDraw(c, st, t) {
  const { x, y, w, h } = st, BAR = 52; c.save();
  c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 60; c.shadowOffsetY = 24; rrect(c, x, y, w, h, 24); c.fillStyle = '#15171f'; c.fill(); c.shadowColor = 'transparent';
  c.save(); rrect(c, x, y, w, h, 24); c.clip();
  c.fillStyle = '#1c1f2a'; c.fillRect(x, y, w, BAR); [['#FF5F57', 0], ['#FEBC2E', 1], ['#28C840', 2]].forEach(([col, k]) => { c.beginPath(); c.arc(x + 28 + k * 24, y + BAR / 2, 7.5, 0, 6.283); c.fillStyle = col; c.fill(); });
  c.font = '20px NunitoS'; c.fillStyle = '#c9d1d9'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(st.title || 'Lienzo', x + w / 2, y + BAR / 2 + 1);
  // herramientas
  const tx = x + 18; [0, 1, 2, 3].forEach(k => { rrect(c, tx, y + BAR + 20 + k * 54, 40, 40, 10); c.fillStyle = k === 1 ? '#7c98ff' : '#252a38'; c.fill(); });
  // mesa de trabajo
  const ax = x + 80, ay = y + BAR + 18, aw = w - 100, ah = h - BAR - 36; rrect(c, ax, ay, aw, ah, 14); c.fillStyle = '#f6f3ee'; c.fill();
  c.save(); rrect(c, ax, ay, aw, ah, 14); c.clip();
  // formas que entran
  const sp = st.shapes ?? 1;
  [[.22, .38, 70, '#FB923C'], [.5, .62, 54, '#7C98FF'], [.78, .34, 62, '#6EE7B7']].forEach(([u, v, r, col], k) => { const p = eback(clamp(sp * 3 - k)); if (p <= 0) return; c.beginPath(); c.arc(ax + aw * u, ay + ah * v, r * p, 0, 6.283); c.fillStyle = col; c.fill(); });
  // trazo de pluma que se dibuja
  const p = clamp(st.p ?? 1); if (p > 0) {
    const pt = u => [ax + aw * (.08 + .84 * u), ay + ah * (.55 + .25 * Math.sin(u * 6.283 * 1.2 + .6) * (1 - u * .3))];
    c.lineWidth = 10; c.lineCap = 'round'; c.lineJoin = 'round'; const g = c.createLinearGradient(ax, 0, ax + aw, 0); g.addColorStop(0, '#A78BFA'); g.addColorStop(1, '#F472B6'); c.strokeStyle = g;
    c.beginPath(); const n = 80; for (let i = 0; i <= n * p; i++) { const [px, py] = pt(i / n); i ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke();
    const [ex, ey] = pt(p); c.beginPath(); c.arc(ex, ey, 9, 0, 6.283); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#7c98ff'; c.stroke();
    st._tip = [ex, ey];
  }
  c.restore(); c.restore();
  rrect(c, x, y, w, h, 24); c.strokeStyle = 'rgba(255,255,255,.14)'; c.lineWidth = 1.5; c.stroke(); c.restore();
}

/* ---------- ventana: chat con el agente ---------- */
// st: {x,y,w,h, icon (img), name, input:{text, p, sent}, tools:[{name,label,p,done}], confirm:{p, q, yes, no, press}}
const K = { bg: '#F7F3EE', card: '#FFFFFF', ink: '#14161c', dim: '#6b7080', line: '#E7E1D8', mint: '#2FB37A' };
function wrap(c, txt, maxw) { const ws = txt.split(' '), out = []; let cur = ''; ws.forEach(w => { const s = cur ? cur + ' ' + w : w; if (c.measureText(s).width > maxw && cur) { out.push(cur); cur = w; } else cur = s; }); if (cur) out.push(cur); return out; }
function chatDraw(c, st, t) {
  const { x, y, w, h } = st; c.save();
  c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 70; c.shadowOffsetY = 28; rrect(c, x, y, w, h, 30); c.fillStyle = K.bg; c.fill(); c.shadowColor = 'transparent';
  c.save(); rrect(c, x, y, w, h, 30); c.clip();
  // cabecera
  const HB = 96; c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(x, y, w, HB); c.fillStyle = K.line; c.fillRect(x, y + HB - 1, w, 1);
  if (st.icon) { const iw = 76, ih = iw * st.icon.height / st.icon.width; c.drawImage(st.icon, x + 28, y + HB / 2 - ih / 2, iw, ih); }
  c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = '30px NunitoX'; c.fillStyle = K.ink; c.fillText(st.name || 'Agente', x + 122, y + HB / 2 - 12);
  c.font = '20px NunitoS'; c.fillStyle = K.dim; c.fillText(st.sub || 'conoce tu negocio', x + 122, y + HB / 2 + 20);
  // entrada de texto y burbuja (la entrada se convierte en el mensaje enviado)
  const inp = st.input || {}, sent = eio(clamp(inp.sent ?? 0)), pad = 26;
  c.font = '30px NunitoS'; const full = inp.text || '', typed = full.slice(0, Math.round(full.length * clamp(inp.p ?? 1)));
  const IB = { x: x + pad, y: y + h - 110, w: w - pad * 2, h: 80 };
  const lines = wrap(c, full, w * .62 - 50), bw = Math.min(w * .7, Math.max(...lines.map(l => c.measureText(l).width)) + 56), bh = lines.length * 42 + 34;
  const BB = { x: x + w - pad - bw, y: y + HB + 30, w: bw, h: bh };
  const R = { x: lerp(IB.x, BB.x, sent), y: lerp(IB.y, BB.y, sent), w: lerp(IB.w, BB.w, sent), h: lerp(IB.h, BB.h, sent) };
  // caja de entrada vacía debajo cuando ya se envió
  if (sent > 0) { c.globalAlpha = sent; rrect(c, IB.x, IB.y, IB.w, IB.h, 40); c.fillStyle = K.card; c.fill(); c.strokeStyle = K.line; c.lineWidth = 2; c.stroke(); c.font = '26px NunitoS'; c.fillStyle = '#a0a4b0'; c.fillText('Escríbele a tu agente…', IB.x + 30, IB.y + IB.h / 2); c.globalAlpha = 1; }
  c.save(); c.shadowColor = `rgba(0,0,0,${.08 + .12 * sent})`; c.shadowBlur = 24; c.shadowOffsetY = 8; rrect(c, R.x, R.y, R.w, R.h, lerp(40, 28, sent)); c.fillStyle = sent > .5 ? K.ink : K.card; c.fill(); c.restore();
  if (sent < .5) { rrect(c, R.x, R.y, R.w, R.h, 40); c.strokeStyle = K.line; c.lineWidth = 2; c.stroke(); }
  c.font = '30px NunitoS'; c.fillStyle = sent > .5 ? '#fff' : K.ink;
  if (sent < .02) { c.fillText(typed || 'Escríbele a tu agente…', R.x + 30, R.y + R.h / 2); if (!typed) { } else if ((inp.p ?? 1) < 1) { const tw = c.measureText(typed).width; c.fillRect(R.x + 32 + tw, R.y + R.h / 2 - 18, 3, 36); }
    // botón de enviar
    c.beginPath(); c.arc(R.x + R.w - 42, R.y + R.h / 2, 26, 0, 6.283); c.fillStyle = (inp.p ?? 0) >= 1 ? K.ink : '#d9d4cc'; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.moveTo(R.x + R.w - 42, R.y + R.h / 2 + 11); c.lineTo(R.x + R.w - 42, R.y + R.h / 2 - 11); c.moveTo(R.x + R.w - 52, R.y + R.h / 2 - 2); c.lineTo(R.x + R.w - 42, R.y + R.h / 2 - 12); c.lineTo(R.x + R.w - 32, R.y + R.h / 2 - 2); c.stroke(); }
  else { c.globalAlpha = clamp((sent - .4) / .4); lines.forEach((l, k) => c.fillText(l, R.x + 28, R.y + 17 + 21 + k * 42)); c.globalAlpha = 1; }
  // herramientas que usa el agente
  let ty = BB.y + BB.h + 34; const RW = w - pad * 2 - 60, RX = x + pad;
  (st.tools || []).forEach((tl, k) => {
    const p = eback(clamp(tl.p ?? 0)); if (p <= 0) return; const rh = 92;
    c.save(); c.globalAlpha = clamp((tl.p ?? 0) * 3); c.translate(RX, ty + rh / 2); c.scale(.9 + .1 * p, .9 + .1 * p); c.translate(-RX, -(ty + rh / 2));
    c.shadowColor = 'rgba(0,0,0,.06)'; c.shadowBlur = 18; c.shadowOffsetY = 6; rrect(c, RX, ty, RW, rh, 22); c.fillStyle = K.card; c.fill(); c.shadowColor = 'transparent'; c.strokeStyle = K.line; c.lineWidth = 2; c.stroke();
    const done = clamp(tl.done ?? 0), cx = RX + 46, cy = ty + rh / 2;
    if (done < 1) { c.strokeStyle = '#cfc8bd'; c.lineWidth = 5; c.beginPath(); c.arc(cx, cy, 17, t * 7, t * 7 + 4.2); c.stroke(); }
    if (done > 0) { const q = eback(done); c.beginPath(); c.arc(cx, cy, 21 * q, 0, 6.283); c.fillStyle = K.mint; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(cx - 9, cy); c.lineTo(cx - 2, cy + 7); c.lineTo(cx + 10, cy - 7); c.stroke(); }
    c.textAlign = 'left'; c.font = '19px GeistR'; c.fillStyle = K.dim; c.fillText(tl.name, RX + 86, ty + 30);
    c.font = '29px NunitoS'; c.fillStyle = K.ink; c.fillText(tl.label, RX + 86, ty + 62);
    c.restore(); tl._r = [RX, ty, RW, rh]; ty += rh + 16;
  });
  // respuesta del agente (burbuja clara a la izquierda)
  const rp = st.reply; if (rp && (rp.p ?? 0) > 0) { const q = eback(clamp(rp.p)); c.font = '28px NunitoS'; const ls = wrap(c, rp.text, w * .62), bw2 = Math.max(...ls.map(l => c.measureText(l).width)) + 56, bh2 = ls.length * 40 + 32;
    c.save(); c.globalAlpha = clamp(rp.p * 3); c.translate(RX, ty); c.scale(.85 + .15 * q, .85 + .15 * q); c.translate(-RX, -ty); c.shadowColor = 'rgba(0,0,0,.06)'; c.shadowBlur = 16; rrect(c, RX, ty, bw2, bh2, 26); c.fillStyle = '#EDE6DC'; c.fill(); c.shadowColor = 'transparent';
    c.fillStyle = K.ink; c.textAlign = 'left'; ls.forEach((l, k) => c.fillText(l, RX + 28, ty + 16 + 20 + k * 40)); c.restore(); ty += bh2 + 16; }
  // tarjeta que pide permiso: crece desde el último renglón
  const cf = st.confirm; if (cf && (cf.p ?? 0) > 0) {
    const last = (st.tools || []).filter(tl => tl._r).slice(-1)[0], from = last ? last._r : [RX, ty, RW, 92], p = spring(cf.p, 1.1), q = clamp(cf.p * 2.5);
    const to = [x + pad, ty + 10, w - pad * 2, 250], r = from.map((v, i) => lerp(v, to[i], clamp(p)));
    c.save(); c.globalAlpha = q; c.shadowColor = 'rgba(0,0,0,.18)'; c.shadowBlur = 40; c.shadowOffsetY = 14; rrect(c, r[0], r[1], r[2], r[3], 28); c.fillStyle = K.ink; c.fill(); c.shadowColor = 'transparent';
    const tq = clamp((cf.p - .35) / .4); c.globalAlpha = q * tq; c.fillStyle = '#fff'; c.font = '34px NunitoX'; c.textAlign = 'left'; c.fillText(cf.q || '¿Lo cobro?', r[0] + 36, r[1] + 62);
    c.font = '24px NunitoS'; c.fillStyle = 'rgba(255,255,255,.7)'; c.fillText(cf.sub || 'Espera tu sí', r[0] + 36, r[1] + 104);
    const by = r[1] + r[3] - 96, b1 = [r[0] + 36, by, 250, 66], b2 = [r[0] + 306, by, 230, 66];
    const press = clamp(cf.press ?? 0), ps = 1 - .06 * Math.sin(press * Math.PI);
    c.save(); c.translate(b1[0] + b1[2] / 2, by + 33); c.scale(ps, ps); c.translate(-(b1[0] + b1[2] / 2), -(by + 33)); rrect(c, ...b1, 33); c.fillStyle = '#fff'; c.fill(); c.fillStyle = K.ink; c.font = '27px NunitoX'; c.textAlign = 'center'; c.fillText(cf.yes || 'Cobrar', b1[0] + b1[2] / 2, by + 34); c.restore();
    rrect(c, ...b2, 33); c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 2; c.stroke(); c.fillStyle = '#fff'; c.font = '27px NunitoS'; c.textAlign = 'center'; c.fillText(cf.no || 'Ahora no', b2[0] + b2[2] / 2, by + 34);
    c.restore(); st._yes = [b1[0] + b1[2] / 2, by + 33];
  }
  c.restore();
  rrect(c, x, y, w, h, 30); c.strokeStyle = 'rgba(0,0,0,.08)'; c.lineWidth = 1.5; c.stroke(); c.restore();
}

/* ---------- tachar una palabra de un título de U.titleDraw ---------- */
// mismo acomodo que titleDraw: línea li de n, centrada; tacha `word` dentro de `line`
function strike(c, line, word, li, n, p, o = {}) {
  if (p <= 0) return; const size = o.size || 92, cy = o.y || 320; c.save(); c.font = `${size}px NunitoX`;
  const clean = line.replace(/\*/g, ''), tw = c.measureText(clean).width, i = clean.indexOf(word), x0 = W / 2 - tw / 2 + c.measureText(clean.slice(0, i)).width, x1 = x0 + c.measureText(word).width;
  const y = cy + (li - (n - 1) / 2) * size * 1.08 + size * .35 - size * .32, e = eo(p);
  c.strokeStyle = rgba(o.col || C.coral); c.lineWidth = size * .09; c.lineCap = 'round'; c.shadowColor = rgba(o.col || C.coral, .8); c.shadowBlur = 16;
  c.beginPath(); c.moveTo(x0 - 8, y + 6); c.lineTo(lerp(x0 - 8, x1 + 8, e), y + 6 - 12 * e); c.stroke(); c.restore();
}

/* ---------- firma de cierre ---------- */
// "Contenido de <marca>" con su logo, y la firma abajo (p. ej. SPM · CPM)
function creditos(c, p, o = {}) {
  if (p <= 0) return; const a = eo(p), y = o.y || 1690; c.save(); c.globalAlpha = a; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = '30px NunitoS'; c.fillStyle = 'rgba(255,255,255,.82)'; c.fillText(o.texto || 'Contenido de', W / 2 - (o.logo ? 120 : 0), y + (1 - a) * 20);
  if (o.logo) { const lw = 220, lh = lw * o.logo.height / o.logo.width; c.drawImage(o.logo, W / 2 - 120 + c.measureText(o.texto || 'Contenido de').width / 2 + 18, y - lh / 2 + (1 - a) * 20, lw, lh); }
  c.font = '24px GeistB'; c.letterSpacing = '4px'; c.fillStyle = 'rgba(255,255,255,.6)'; c.fillText(o.firma || 'SPM · CPM', W / 2, y + 70 + (1 - a) * 20); c.restore();
}


/* ---------- apps con candado (la IA no puede tocarlas) ---------- */
// o(lt,t) -> {a, shake (0..1), open (0..1: los candados se abren)}
const APPC = ['#FB923C', '#7C98FF', '#6EE7B7', '#F472B6', '#FBBF24', '#67E8F9'];
const lockGlyph = (c, x, y, s, open) => { c.save(); c.translate(x, y); c.scale(s, s); c.lineWidth = 10; c.lineCap = 'round'; c.strokeStyle = '#fff'; const up = open ? -16 : 0; c.beginPath(); c.moveTo(-17, -14 + up); c.arc(0, -30 + up, 17, Math.PI, 0); c.lineTo(17, open ? -40 : -14); c.stroke(); rrect(c, -30, -16, 60, 48, 11); c.fillStyle = '#fff'; c.fill(); c.fillStyle = 'rgba(10,12,20,.55)'; c.beginPath(); c.arc(0, 4, 6, 0, 6.283); c.fill(); c.fillRect(-2.5, 4, 5, 14); c.restore(); };
const appsMask = open => c => { for (let k = 0; k < 6; k++) { const x = 230 + (k % 3) * 310, y = 860 + Math.floor(k / 3) * 300; rrect(c, x - 110, y - 110, 220, 220, 52); c.fillStyle = APPC[k]; c.fill(); rrect(c, x - 110, y - 110, 220, 220, 52); c.fillStyle = 'rgba(10,12,20,.45)'; c.fill(); lockGlyph(c, x, y + 6, 1.5, open); } };
const locksF = of => maskF((lt, t) => { const o = of(lt, t); return { key: 'apps' + (o.open > .5 ? 1 : 0), draw: appsMask(o.open > .5), a: o.a ?? 1, dot: .88,
  xf: (x, y, j) => { const k = Math.min(5, Math.max(0, Math.floor((x - 120) / 310) + 3 * Math.floor((y - 750) / 300))), p = eback(clamp((lt - k * .07) / .35)), sh = (o.shake || 0) * Math.sin(t * 60 + k) * 10;
    return [530 + (x - 530) * p + sh, 1010 + (y - 1010) * p]; } }; });

/* ---------- un enchufe al centro y varias apps que se conectan ---------- */
// o(lt,t) -> {a, on:[p0,p1,p2] (cada cable 0..1), labels}
const ICONS = {
  agenda: c => { rrect(c, -70, -60, 140, 130, 18); c.fillStyle = '#f3f4f8'; c.fill(); c.fillStyle = '#FB7185'; c.fillRect(-70, -60, 140, 34); for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) { c.fillStyle = r === 1 && k === 2 ? '#FB7185' : '#9aa3b5'; c.fillRect(-52 + k * 30, -12 + r * 26, 18, 16); } },
  correo: c => { rrect(c, -75, -50, 150, 100, 14); c.fillStyle = '#f3f4f8'; c.fill(); c.strokeStyle = '#7C98FF'; c.lineWidth = 10; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-62, -36); c.lineTo(0, 10); c.lineTo(62, -36); c.stroke(); },
  tienda: c => { c.fillStyle = '#f3f4f8'; c.fillRect(-62, -10, 124, 80); for (let k = 0; k < 5; k++) { c.fillStyle = k % 2 ? '#f3f4f8' : '#6EE7B7'; c.beginPath(); c.moveTo(-75 + k * 30, -55); c.lineTo(-45 + k * 30, -55); c.lineTo(-45 + k * 30, -10); c.arc(-60 + k * 30, -10, 15, 0, Math.PI); c.closePath(); c.fill(); } c.fillStyle = '#6EE7B7'; c.fillRect(-18, 20, 36, 50); },
};
const HUBP = [[220, 1330], [540, 1380], [860, 1330]];
const hubMask = names => c => {
  rrect(c, 420, 700, 240, 240, 60); c.fillStyle = '#1b1f2e'; c.fill(); c.lineWidth = 6; c.strokeStyle = '#a78bfa'; c.stroke();
  c.save(); c.translate(540, 820); c.fillStyle = '#c4b5fd'; c.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 22 : 76, a = i * Math.PI / 4 - Math.PI / 2; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); c.restore();
  names.forEach((n, k) => { const [x, y] = HUBP[k]; rrect(c, x - 110, y - 110, 220, 220, 52); c.fillStyle = '#262b3d'; c.fill(); c.save(); c.translate(x, y); ICONS[n](c); c.restore(); });
};
const hubF = of => {
  const tiles = maskF((lt, t) => { const o = of(lt, t); return { key: 'hub' + o.names.join(), draw: hubMask(o.names), a: o.a ?? 1, dot: .85,
    xf: (x, y, j) => { if (y < 960) return [x, y]; const k = x < 380 ? 0 : x < 700 ? 1 : 2, p = eback(clamp((lt - .1 - k * .1) / .4)); return [540 + (x - 540) * p, 820 + (y - 820) * p]; } }; });
  const cables = (t, lt, F, i0, n) => { const o = of(lt, t), per = Math.floor(n / 3);
    for (let j = 0; j < n; j++) { const k = Math.min(2, Math.floor(j / per)), u = (j - k * per) / per, p = clamp(o.on[k] ?? 0), [x1, y1] = HUBP[k];
      const x = lerp(540, x1, u), y = lerp(940, y1 - 110, u) + Math.sin(u * Math.PI) * 30, pulse = .5 + .5 * Math.sin(u * 24 - t * 10);
      put(F, i0 + j, x + (hash(j) - .5) * 5, y + (hash(j * 3) - .5) * 5, p >= 1 ? L.mixc(C.mint, C.white, pulse * .5) : C.violet, 4, (u <= p ? 1 : 0) * (o.a ?? 1)); } };
  return comp([[tiles, 2500], [cables, 700]]);
};

/* ---------- ventana: conectores (agregar una app a tu IA) ---------- */
// st: {x,y,w,h, icon, app, add (0..1 aparece el botón), press (0..1), row (0..1), done (0..1)}
function connectorsDraw(c, st, t) {
  const { x, y, w, h } = st; c.save();
  c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 70; c.shadowOffsetY = 28; rrect(c, x, y, w, h, 30); c.fillStyle = K.bg; c.fill(); c.shadowColor = 'transparent';
  c.save(); rrect(c, x, y, w, h, 30); c.clip();
  c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = '46px NunitoX'; c.fillStyle = K.ink; c.fillText(st.title || 'Conectores', x + 50, y + 80);
  c.font = '24px NunitoS'; c.fillStyle = K.dim; c.fillText(st.sub || 'Las apps que tu IA puede usar', x + 50, y + 128);
  c.fillStyle = K.line; c.fillRect(x + 50, y + 170, w - 100, 2);
  // botón agregar
  const ap = eback(clamp(st.add ?? 1)), pr = clamp(st.press ?? 0), bs = ap * (1 - .07 * Math.sin(pr * Math.PI)), bx = x + 50, by = y + 210, bw = 380, bh = 84;
  c.save(); c.translate(bx + bw / 2, by + bh / 2); c.scale(bs, bs); c.translate(-(bx + bw / 2), -(by + bh / 2)); rrect(c, bx, by, bw, bh, 42); c.fillStyle = K.ink; c.fill();
  c.fillStyle = '#fff'; c.font = '30px NunitoX'; c.textAlign = 'center'; c.fillText('+  Agregar conector', bx + bw / 2, by + bh / 2 + 1); c.restore(); st._btn = [bx + bw / 2, by + bh / 2];
  // renglón de la app
  const rp = eback(clamp(st.row ?? 0)); if (rp > 0) { const ry = y + 340, rh = 150; c.save(); c.globalAlpha = clamp((st.row ?? 0) * 3); c.translate(x + w / 2, ry + rh / 2); c.scale(.9 + .1 * rp, .9 + .1 * rp); c.translate(-(x + w / 2), -(ry + rh / 2));
    c.shadowColor = 'rgba(0,0,0,.08)'; c.shadowBlur = 24; c.shadowOffsetY = 8; rrect(c, x + 50, ry, w - 100, rh, 28); c.fillStyle = K.card; c.fill(); c.shadowColor = 'transparent'; c.strokeStyle = K.line; c.lineWidth = 2; c.stroke();
    if (st.icon) { const iw = 110, ih = iw * st.icon.height / st.icon.width; c.drawImage(st.icon, x + 86, ry + rh / 2 - ih / 2, iw, ih); }
    c.textAlign = 'left'; c.font = '36px NunitoX'; c.fillStyle = K.ink; c.fillText(st.app || 'App', x + 230, ry + 58);
    const d = clamp(st.done ?? 0); c.font = '24px NunitoS'; c.fillStyle = d > .5 ? K.mint : K.dim; c.fillText(d > .5 ? 'Conectado: ve pedidos e inventario' : 'Conectando…', x + 230, ry + 100);
    const cx = x + w - 120, cy = ry + rh / 2; if (d < 1) { c.strokeStyle = '#cfc8bd'; c.lineWidth = 6; c.beginPath(); c.arc(cx, cy, 24, t * 7, t * 7 + 4.2); c.stroke(); }
    if (d > 0) { const q = eback(d); c.beginPath(); c.arc(cx, cy, 30 * q, 0, 6.283); c.fillStyle = K.mint; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(cx - 12, cy); c.lineTo(cx - 3, cy + 10); c.lineTo(cx + 14, cy - 10); c.stroke(); }
    c.restore(); }
  c.restore(); rrect(c, x, y, w, h, 30); c.strokeStyle = 'rgba(0,0,0,.08)'; c.lineWidth = 1.5; c.stroke(); c.restore();
}


/* ---------- chispa de la IA (estrella de cuatro puntas) ---------- */
const sparkMask = c => { c.save(); c.translate(W / 2, 1000); const g = c.createLinearGradient(-300, -300, 300, 300); g.addColorStop(0, '#c4b5fd'); g.addColorStop(1, '#67e8f9'); c.fillStyle = g; c.beginPath();
  for (let i = 0; i < 8; i++) { const r = i % 2 ? 70 : 300, a = i * Math.PI / 4 - Math.PI / 2, r2 = i % 2 ? 70 : 300; const ax = Math.cos(a) * r, ay = Math.sin(a) * r2; i ? c.lineTo(ax, ay) : c.moveTo(ax, ay); } c.closePath(); c.fill();
  [[220, -210, 60], [-230, 190, 40]].forEach(([x, y, r]) => { c.beginPath(); for (let i = 0; i < 8; i++) { const rr = i % 2 ? r * .25 : r, a = i * Math.PI / 4 - Math.PI / 2; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath(); c.fill(); }); c.restore(); };
const sparkF = of => maskF((lt, t) => { const o = of(lt, t); return { key: 'spark', draw: sparkMask, a: o.a ?? 1, dot: .9, xf: (x, y, j) => { const s = 1 + .04 * Math.sin(t * 3), a = t * .25; const dx = x - W / 2, dy = y - 1000; return [W / 2 + (dx * Math.cos(a * .2) - dy * Math.sin(a * .2)) * s, 1000 + (dx * Math.sin(a * .2) + dy * Math.cos(a * .2)) * s]; } }; });


/* ---------- ventana: los botones que una app le enseña a la IA por MCP ---------- */
// st: {x,y,w,h, icon, app, tools:[{name,label,p}], pick (índice), pickP (0..1)}
function toolsDraw(c, st, t) {
  const { x, y, w, h } = st; c.save();
  c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 70; c.shadowOffsetY = 28; rrect(c, x, y, w, h, 30); c.fillStyle = '#12141c'; c.fill(); c.shadowColor = 'transparent';
  c.save(); rrect(c, x, y, w, h, 30); c.clip();
  if (st.icon) { const iw = 90, ih = iw * st.icon.height / st.icon.width; c.drawImage(st.icon, x + 40, y + 52 - ih / 2, iw, ih); }
  c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = '34px NunitoX'; c.fillStyle = '#F5F7FF'; c.fillText(st.app || 'App', x + 150, y + 40);
  c.font = '20px GeistR'; c.fillStyle = '#8b93a7'; c.fillText(st.sub || 'servidor MCP · herramientas', x + 150, y + 74);
  c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(x + 40, y + 108, w - 80, 2);
  const cols = 2, gw = (w - 80 - 20) / cols, gh = 104;
  (st.tools || []).forEach((tl, k) => {
    const p = eback(clamp(tl.p ?? 0)); if (p <= 0) return; const cx = x + 40 + (k % cols) * (gw + 20), cy = y + 136 + Math.floor(k / cols) * (gh + 18);
    const hot = st.pick === k ? clamp(st.pickP ?? 0) : 0, dim = st.pick != null && (st.pickP ?? 0) > 0 && st.pick !== k ? .45 : 1;
    c.save(); c.globalAlpha = clamp((tl.p ?? 0) * 3) * dim; c.translate(cx + gw / 2, cy + gh / 2); const sc = (.86 + .14 * p) * (1 + .04 * Math.sin(hot * Math.PI)); c.scale(sc, sc); c.translate(-(cx + gw / 2), -(cy + gh / 2));
    rrect(c, cx, cy, gw, gh, 22); c.fillStyle = hot > 0 ? rgba(L.mixc([30, 34, 48], C.mint, .25 * hot)) : '#1d2130'; c.fill();
    c.lineWidth = 2.5; c.strokeStyle = hot > 0 ? rgba(C.mint, .4 + .6 * hot) : 'rgba(255,255,255,.1)'; if (hot > 0) { c.shadowColor = rgba(C.mint, .8 * hot); c.shadowBlur = 24; } c.stroke(); c.shadowColor = 'transparent';
    c.font = '30px NunitoX'; c.fillStyle = '#F5F7FF'; c.fillText(tl.label, cx + 26, cy + 40); c.font = '19px GeistR'; c.fillStyle = hot > 0 ? rgba(C.mint) : '#8b93a7'; c.fillText(tl.name, cx + 26, cy + 74);
    c.restore(); tl._c = [cx + gw - 40, cy + gh / 2];
  });
  c.restore(); rrect(c, x, y, w, h, 30); c.strokeStyle = 'rgba(255,255,255,.14)'; c.lineWidth = 1.5; c.stroke(); c.restore();
}

/* ---------- manos contra saber hacer: enchufe (MCP) y carpeta (skill) ---------- */
// o(lt,t) -> {a, right (0..1: aparece la carpeta)}
const plugIcon = c => { rrect(c, 140, 820, 300, 110, 55); c.fillStyle = '#e8ecf6'; c.fill(); rrect(c, 240, 640, 100, 190, 24); c.fillStyle = '#9aa6c2'; c.fill(); rrect(c, 190, 930, 200, 70, 20); c.fillStyle = '#7c98ff'; c.fill(); };
const folderIcon2 = c => { c.fillStyle = '#FBBF24'; c.beginPath(); c.moveTo(640, 700); c.lineTo(760, 700); c.lineTo(790, 740); c.lineTo(960, 740); c.lineTo(960, 1000); c.lineTo(640, 1000); c.closePath(); c.fill(); rrect(c, 680, 770, 240, 170, 10); c.fillStyle = '#fff7e6'; c.fill(); c.fillStyle = '#b7791f'; [800, 840, 880].forEach((yy, k) => c.fillRect(705, yy, 190 - k * 40, 12)); c.font = '40px GeistB'; c.fillStyle = '#7a4b0a'; c.fillText('.md', 820, 795); };
const vsF = of => comp([
  [maskF((lt, t) => { const o = of(lt, t); return { key: 'vsplug', draw: plugIcon, a: o.a ?? 1, dot: .85 }; }), 1500],
  [maskF((lt, t) => { const o = of(lt, t), p = eback(clamp(o.right ?? 1)); return { key: 'vsfolder', draw: folderIcon2, a: (o.a ?? 1) * clamp((o.right ?? 1) * 3), dot: .85, xf: (x, y) => [800 + (x - 800) * p, 850 + (y - 850) * p] }; }), 1700],
]);

module.exports = { toolsDraw, vsF, sparkF, locksF, hubF, connectorsDraw, cursorPath, cursorsF, bubblesF, plugF, usbF, drawerF, bigTextF, designDraw, chatDraw, strike, creditos };
