/** @componente browser
 *  @tipo escena
 *  @que Visor de páginas reales (captura de capture.js) dentro de una ventana de navegador: zoom con cámara a objetivos, scroll, escritura con la cámara siguiendo cada letra, resaltado con anotación y cursor con clic.
 *  @cuando Mostrar una web, repo, documentación o anuncio real.
 *  @ejemplo {"type":"browser","img":"caps/x.png","cam":[{"at":"palabra","focus":"objetivo"}],"typing":[{"at":0.3,"target":"buscador","text":"ripgrep"}],"highlight":[{"at":"palabra","target":"objetivo","label":"Qué hace"}],"cursor":[{"at":"clic","target":"boton","click":true}]}
 */
/* ---------- ventana de navegador con captura real ---------- */
/* visor de páginas: la captura real dentro de un aparato (devices.js: browser | phone | laptop | monitor) */
const devOf = sc => DEVICES[sc.device] ? sc.device : 'browser';
function browserLayout(sc) { if (!sc._L) sc._L = DEVICES[devOf(sc)].layout(sc); return sc._L; }
function pageToScene(L, r, scroll) { return [L.bx + r[0] * L.scale, L.cy + (r[1] - scroll) * L.scale, r[2] * L.scale, r[3] * L.scale]; }
function tgt(sc, x) { if (!x) return null; if (Array.isArray(x)) return x; const T = (sc.targets || {})[x]; if (!T) { console.warn('target?', x); return null; } return [T.x, T.y, T.w, T.h]; }
function browserCam(sc, L) {
  const def = { x: W / 2, y: L.by + L.bh / 2, z: VERT ? 1 : .98, s: sc.scroll0 || 0 };
  if (!sc._kfs) {
    sc._kfs = (sc.cam || []).map(k => {
      const s = k.scroll ?? null; const out = { t: k.t, d: k.d || .9 };
      const scroll = s ?? undefined;
      const r = k.focus === 'full' || !k.focus ? null : tgt(sc, k.focus);
      if (r) { const sr = pageToScene(L, r, scroll ?? 0); const f = frameRect(sr, k.pad ?? .25, k.zmax || (VERT ? 3.6 : 2.8)); Object.assign(out, f); if (k.z) out.z = k.z; }
      else Object.assign(out, { x: def.x, y: def.y, z: k.z || def.z });
      out.s = scroll ?? NaN; return out;
    });
    // rellenar scroll heredado
    let last = def.s; sc._kfs.forEach(k => { if (isNaN(k.s)) k.s = last; else last = k.s; });
    // recalcular foco con el scroll vigente
    sc._kfs.forEach((k, i) => { const src = (sc.cam || [])[i]; const r = src.focus && src.focus !== 'full' ? tgt(sc, src.focus) : null; if (r) { const f = frameRect(pageToScene(L, r, k.s), src.pad ?? .25, src.zmax || (VERT ? 3.6 : 2.8)); k.x = f.x; k.y = f.y; if (!src.z) k.z = f.z; } });
  }
  return camAt(sc._kfs, sc._lt, def);
}
function caretFollow(fn, t, win = .35, n = 8) { let x = 0, y = 0, a = 0; for (let i = 0; i < n; i++) { const r = fn(t - win * i / (n - 1)); x += r.x; y += r.y; a += r.a; } return { x: x / n, y: y / n, a: a / n }; }
function typedAt(txt, t, cps = 16) { if (t <= 0) return 0; let n = 0, acc = 0; for (let i = 0; i < txt.length; i++) { acc += (1 / cps) * (.55 + hash(i * 3.7) * .9) * (txt[i] === ' ' ? 1.4 : 1); if (acc > t) break; n++; } return n; }
function typeDur(txt, cps = 16) { let acc = 0; for (let i = 0; i < txt.length; i++) acc += (1 / cps) * (.55 + hash(i * 3.7) * .9) * (txt[i] === ' ' ? 1.4 : 1); return acc; }

function drawBrowser(c, sc, t) {
  const L = browserLayout(sc);
  // ¿se está escribiendo? → la cámara sigue el cursor de texto
  const types = (sc.typing || []);
  const typingCam = tt => {
    for (const ty of types) {
      const r = tgt(sc, ty.target); if (!r) continue; const dur = typeDur(ty.text, ty.cps || 14);
      if (tt >= ty.t - .2 && tt <= ty.t + dur + (ty.hold ?? .9)) {
        const sc0 = camAt(sc._kfs || [], tt, { s: sc.scroll0 || 0, x: 0, y: 0, z: 1 }).s;
        const sr = pageToScene(L, r, sc0); c.font = font(400, (ty.size || r[3] * .45) * L.scale, SANS);
        const n = typedAt(ty.text, tt - ty.t, ty.cps || 14); const tw = c.measureText(ty.text.slice(0, n)).width;
        return { x: sr[0] + (ty.pad || 12) * L.scale + tw, y: sr[1] + sr[3] / 2, a: 1 };
      }
    }
    return { x: 0, y: 0, a: 0 };
  };
  let cam = browserCam(sc, L);
  if (types.length) {
    // objetivo: el keyframe vigente o, mientras se escribe, el cursor de texto (con aire por delante); el resorte suaviza todo
    const zz = sc.typeZoom || (L.touch ? 2.2 : VERT ? 3.2 : 2.4), sp = springCam(sc, 'type', t, tt => {
      const base = camAt(sc._kfs, tt, { x: W / 2, y: L.by + L.bh / 2, z: VERT ? 1 : .98, s: sc.scroll0 || 0 }), f = typingCam(tt);
      return f.a ? { x: f.x + 90 * U / zz, y: f.y, z: zz, w: 7 } : { x: base.x, y: base.y, z: base.z, w: 5 };
    });
    cam = { x: sp.x, y: sp.y, z: sp.z, s: cam.s };
  }
  const scroll = cam.s || 0;
  background(c, sc, t, cam);
  c.save(); applyCam(c, cam, t, sc);
  const ent = eo(lin(t, 0, .6));
  c.globalAlpha = ent; c.translate(0, (1 - ent) * 40);
  // cuerpo del aparato (navegador, teléfono, laptop o monitor)
  const D = DEVICES[devOf(sc)]; D.chrome(c, L, sc, t);
  // contenido: captura real
  c.save(); c.beginPath(); c.rect(L.bx, L.cy, L.bw, L.ch); c.clip();
  c.fillStyle = '#FFFFFF'; c.fillRect(L.bx, L.cy, L.bw, L.ch);
  if (L.im) {
    const sy = scroll * L.dsf, sh = Math.min(L.ch / L.scale * L.dsf, L.im.height - sy);
    if (sh > 0) c.drawImage(L.im, 0, sy, L.im.width, sh, L.bx, L.cy, L.bw, sh / L.dsf * L.scale);
  }
  // escritura dentro de la página
  types.forEach(ty => {
    const r = tgt(sc, ty.target); if (!r || t < ty.t - .1) return;
    const sr = pageToScene(L, r, scroll), n = typedAt(ty.text, t - ty.t, ty.cps || 14);
    c.fillStyle = ty.bg || '#FFFFFF'; c.fillRect(sr[0] + 3, sr[1] + 3, sr[2] - 6, sr[3] - 6);
    c.font = font(400, (ty.size || r[3] * .45) * L.scale, SANS); c.fillStyle = '#111827'; c.textBaseline = 'middle';
    const txt = ty.text.slice(0, n); c.fillText(txt, sr[0] + (ty.pad || 12) * L.scale, sr[1] + sr[3] / 2);
    if (t < ty.t + typeDur(ty.text, ty.cps || 14) + .8) { const tw = c.measureText(txt).width; c.fillRect(sr[0] + (ty.pad || 12) * L.scale + tw + 2, sr[1] + sr[3] * .25, 2.5, sr[3] * .5); }
  });
  // resaltados: foco (oscurece alrededor), caja que se dibuja y etiqueta
  (sc.highlight || []).forEach(h => {
    const r = tgt(sc, h.target); if (!r) return; const d = h.d || 2.6; const a = eo(lin(t, h.t, .4)) * (1 - eio(lin(t, h.t + d, .4)));
    if (a <= 0) return; const sr = pageToScene(L, r, scroll), pad = 8 * L.scale;
    const R = [sr[0] - pad, sr[1] - pad, sr[2] + pad * 2, sr[3] + pad * 2];
    if (h.spot !== false) { c.save(); c.beginPath(); c.rect(L.bx, L.cy, L.bw, L.ch); rrect(c, ...R, 10, true); c.fillStyle = `rgba(15,23,42,${.42 * a})`; c.fill('evenodd'); c.restore(); }
    const col = COL(h.color || 'ambar'), per = 2 * (R[2] + R[3]), dp = eo(lin(t, h.t, .6));
    c.save(); c.strokeStyle = h.color ? col : P.ambar; c.lineWidth = 5; c.globalAlpha = a; c.setLineDash([per * dp, per]); rrect(c, ...R, 10); c.stroke(); c.restore();
    if (h.label) { c.save(); c.globalAlpha = a; const fs = (h.size || 20) * U / Math.max(1, cam.z * .75); type(c, 500, fs, LABEL, .1); const txt = h.label.toUpperCase(), lw = c.measureText(txt).width + fs * 1.4, lh = fs * 2;
      let lx = R[0] + R[2] + 40 * U / cam.z, ly = R[1] - lh - 26 * U / cam.z; if (lx + lw > L.bx + L.bw) lx = R[0] - lw - 40 * U / cam.z; if (lx < L.bx) { lx = R[0]; } if (ly < L.cy) ly = R[1] + R[3] + 26 * U / cam.z;
      const ax = lx < R[0] ? R[0] : (lx > R[0] + R[2] - 2 ? R[0] + R[2] : lx + 10), ay = ly > R[1] ? R[1] + R[3] : R[1], lp = eio(lin(t, h.t + .2, .4));
      c.strokeStyle = h.color ? col : P.ambar; c.lineWidth = 2 * U / cam.z; c.beginPath(); c.moveTo(ax, ay); c.lineTo(lerp(ax, lx + (lx < R[0] ? lw : 0), lp), lerp(ay, ly + lh / 2, lp)); c.stroke();
      if (lp > .9) { c.fillStyle = '#0F172A'; c.fillRect(lx, ly, lw, lh); c.fillStyle = h.color ? col : P.ambar; c.fillRect(lx, ly, 4 * U / cam.z, lh); c.fillStyle = '#F8FAFC'; c.textBaseline = 'middle'; c.fillText(txt, lx + fs * .8, ly + lh / 2 + 1); }
      c.restore(); c.letterSpacing = '0px'; }
  });
  // puntero del mouse
  const curs = sc.cursor || [];
  if (curs.length && t >= curs[0].t - .5) {
    let pos = null, prev = null;
    curs.forEach(k => { const r = tgt(sc, k.target); if (!r) return; const sr = pageToScene(L, r, scroll); const p = [sr[0] + sr[2] * (k.fx ?? .5), sr[1] + sr[3] * (k.fy ?? .5)];
      if (!prev) { pos = p; prev = p; return; } if (t >= k.t - .7) { const e = eio(lin(t, k.t - .7, .7)); pos = [lerp(prev[0], p[0], e), lerp(prev[1], p[1], e)]; } prev = t >= k.t ? p : prev; });
    if (pos && L.touch) {   // en teléfono: dedo (círculo suave) en lugar de flecha, con onda al tocar
      const s = 1 / Math.max(1, cam.z * .6), tap = curs.some(k => k.click && t > k.t - .08 && t < k.t + .25);
      curs.forEach(k => { if (k.click && t > k.t && t < k.t + .6) { const d = (t - k.t) / .6; c.strokeStyle = `rgba(255,255,255,${.8 * (1 - d)})`; c.lineWidth = 3 * s; c.beginPath(); c.arc(pos[0], pos[1], (22 + d * 50) * U * s, 0, 7); c.stroke(); } });
      c.save(); shadow(c, true, 18, 4, 'rgba(0,0,0,.3)'); c.fillStyle = `rgba(255,255,255,${tap ? .75 : .5})`; c.beginPath(); c.arc(pos[0], pos[1], (tap ? 20 : 24) * U * s, 0, 7); c.fill(); shadow(c, false);
      c.strokeStyle = 'rgba(15,23,42,.35)'; c.lineWidth = 1.5 * s; c.stroke(); c.restore();
    } else if (pos) {
      curs.forEach(k => { if (k.click && t > k.t && t < k.t + .6) { const d = (t - k.t) / .6; c.strokeStyle = alpha(P.azul, 1 - d); c.lineWidth = 4; c.beginPath(); c.arc(pos[0], pos[1], 10 + d * 40, 0, 7); c.stroke(); } });
      const s = 1.4 * U / Math.max(1, cam.z * .6); c.save(); c.translate(pos[0], pos[1]); c.scale(s, s); shadow(c, true, 8, 3);
      c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 30); c.lineTo(8, 23); c.lineTo(14, 36); c.lineTo(19, 34); c.lineTo(13, 21); c.lineTo(23, 21); c.closePath();
      c.fillStyle = '#111'; c.fill(); shadow(c, false); c.strokeStyle = '#FFF'; c.lineWidth = 2; c.stroke(); c.restore();
    }
  }
  c.restore(); // contenido
  if (D.glass) D.glass(c, L, sc, t);
  c.restore(); // cámara
  if (sc.title) titleCard(c, sc, t);
}
/* rótulo fijo de escena: etiqueta técnica arriba a la izquierda (sin pastilla) */
function titleCard(c, sc, t) {
  const x = (VERT ? 60 : 70) * U, y = (VERT ? 140 : 50) * U, a = 1 - eio(lin(t, sc._dur - .5, .4)); if (a <= 0) return;
  c.save(); c.globalAlpha = a; const dk = DARKBG; DARKBG = SCREENS.has(sc.type); pill(c, sc.title, x, y, t, .2, { rule: 36, color: DARKBG ? '#E2E8F0' : P.ink }); DARKBG = dk; c.restore();
}
DRAW.browser = drawBrowser;
