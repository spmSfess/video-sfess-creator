/** @componente phone
 *  @tipo escena
 *  @que Teléfono realista genérico (marco de aluminio, cámara perforada, botones, barra de estado, indicador de inicio, reflejo). Mismo visor que browser: typing, cam, highlight; el cursor es un dedo con onda al tocar.
 *  @cuando Apps y webs móviles; videos verticales. Captura con capture.js --mobile.
 *  @ejemplo {"type":"phone","img":"caps/movil.png","typing":[{"at":0.3,"target":"buscador","text":"ripgrep"}],"cursor":[{"at":"toca","target":"boton","click":true}]}
 */
/** @componente laptop
 *  @tipo escena
 *  @que Laptop realista (tapa con bisel y lente, cubierta de aluminio con muesca) con navegador adentro. Mismo visor que browser.
 *  @cuando Demos de producto y webs de escritorio con un toque más real que la ventana sola.
 *  @ejemplo {"type":"laptop","img":"caps/web.png","cam":[{"at":"palabra","focus":"objetivo"}]}
 */
/** @componente monitor
 *  @tipo escena
 *  @que Monitor de escritorio con pie, navegador adentro. Mismo visor que browser.
 *  @cuando Dashboards, herramientas de escritorio.
 *  @ejemplo {"type":"monitor","img":"caps/web.png"}
 */
/** @componente DEVICES
 *  @tipo ayuda
 *  @que Registro de aparatos: cada uno define layout(sc), chrome() y glass(). Para un aparato nuevo (tablet, reloj, TV) agrega una entrada aquí y una línea DRAW.nombre.
 *  @cuando Crear un aparato nuevo reutilizable.
 *  @ejemplo DEVICES.tablet = { layout(sc){…}, chrome(c,L,sc,t){…}, glass(c,L,sc,t){…} }
 */
/** @componente browserBar
 *  @tipo ayuda
 *  @que Barra de navegador (pestaña, candado, URL que se puede escribir) para dentro de cualquier pantalla.
 *  @cuando Al crear aparatos que muestran una web.
 *  @ejemplo browserBar(c, x, y, w, escala, sc, t)
 */
/* ---------- DISPOSITIVOS reutilizables: navegador, teléfono, laptop, monitor ----------
   Cada dispositivo define:
     layout(sc)            -> { im, dsf, vw, bx, by, bw, bh, cy, ch, scale, ... }  (bx/cy/bw/ch = área donde va la página)
     chrome(c, L, sc, t)   -> dibuja el cuerpo del aparato ANTES del contenido
     glass(c, L, sc, t)    -> reflejos, barra de estado, etc. DESPUÉS del contenido (opcional)
   Los usa components/browser.js (visor de páginas): typing, cam, highlight y cursor funcionan igual en todos.
   Diseños genéricos: no imitan la marca de ningún fabricante. */

const DEV_DARK = () => S.theme === 'oscuro';
function metal(c, x, y, w, h, base = '#3A3F49', hi = '#8A919D') {
  const g = c.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, hi); g.addColorStop(.18, base); g.addColorStop(.5, mix(base, hi, .35)); g.addColorStop(.82, base); g.addColorStop(1, hi); return g;
}
/* barra de navegador (pestaña + URL) reutilizable dentro de cualquier pantalla */
function browserBar(c, x, y, w, k, sc, t) {
  const h = 104 * U * k, dark = DEV_DARK();
  c.fillStyle = dark ? '#1C2333' : '#EEF0F4'; c.fillRect(x, y, w, h);
  ['#FF5F57', '#FEBC2E', '#28C840'].forEach((col, i) => { c.fillStyle = col; c.beginPath(); c.arc(x + (28 + i * 24) * U * k, y + 28 * U * k, 7 * U * k, 0, 7); c.fill(); });
  const tabW = Math.min(420 * U * k, w * .4); rrect(c, x + 116 * U * k, y + 10 * U * k, tabW, 40 * U * k, 9 * U * k); c.fillStyle = dark ? '#2A3245' : '#FFFFFF'; c.fill();
  type(c, 500, 17 * U * k, SANS, 0); c.fillStyle = P.sub; c.textBaseline = 'middle'; c.textAlign = 'left';
  c.save(); c.beginPath(); c.rect(x + 128 * U * k, y + 10 * U * k, tabW - 24 * U * k, 40 * U * k); c.clip(); c.fillText(sc.tab || sc.url || '', x + 134 * U * k, y + 31 * U * k); c.restore();
  rrect(c, x + 18 * U * k, y + 58 * U * k, w - 36 * U * k, 36 * U * k, 18 * U * k); c.fillStyle = dark ? '#0F1524' : '#FFFFFF'; c.fill();
  // candado dibujado (sin emoji)
  const lx = x + 40 * U * k, ly = y + 76 * U * k; c.strokeStyle = P.sub; c.lineWidth = 1.6 * U * k; c.beginPath(); c.arc(lx, ly - 4 * U * k, 4 * U * k, Math.PI, 0); c.stroke(); c.fillStyle = P.sub; c.fillRect(lx - 6 * U * k, ly - 4 * U * k, 12 * U * k, 9 * U * k);
  const url = sc.url || '', un = sc.urlType ? typedAt(url, t - (sc.urlType.t || 0), 18) : url.length;
  type(c, 400, 18 * U * k, SANS, 0); c.fillStyle = dark ? '#E2E8F0' : P.ink; c.fillText(url.slice(0, un), x + 58 * U * k, y + 77 * U * k);
  c.fillStyle = dark ? '#2A3245' : '#DCE0E6'; c.fillRect(x, y + h - 1, w, 1);
  return h;
}
function pageFit(sc, sx, sy, sw, sh) { const im = img(sc.img), dsf = sc.dsf || 2, vw = sc.vw || (im ? im.width / dsf : 1440); return { im, dsf, vw, scale: sw / vw, bx: sx, cy: sy, bw: sw, ch: sh }; }

const DEVICES = {
  /* ventana de navegador de escritorio */
  browser: {
    layout(sc) { const bw = VERT ? W * .92 : W * .86, bx = (W - bw) / 2, by = VERT ? H * .14 : H * .07, bh = VERT ? H * .7 : H * .86, top = 104 * U;
      return { ...pageFit(sc, bx, by + top, bw, bh - top), by, bh, top, r: 18 * U }; },
    chrome(c, L, sc, t) { shadow(c, true, 60, 24, 'rgba(15,23,42,.28)'); rrect(c, L.bx, L.by, L.bw, L.bh, L.r); c.fillStyle = DEV_DARK() ? '#1C2333' : '#EEF0F4'; c.fill(); shadow(c, false);
      c.save(); rrect(c, L.bx, L.by, L.bw, L.bh, L.r); c.clip(); browserBar(c, L.bx, L.by, L.bw, 1, sc, t); c.restore();
      c.strokeStyle = 'rgba(15,23,42,.12)'; c.lineWidth = 1; rrect(c, L.bx + .5, L.by + .5, L.bw - 1, L.bh - 1, L.r); c.stroke(); }
  },
  /* teléfono genérico: cuerpo de aluminio, cámara perforada, botones laterales, barra de estado e indicador de inicio */
  phone: {
    layout(sc) { const ph = VERT ? H * .74 : H * .88, pw = ph * .487, px = (W - pw) / 2 + (sc.phoneX || 0) * W, py = (H - ph) / 2 + (VERT ? -H * .03 : 0);
      const b = pw * .038, sx = px + b, sy = py + b, sw = pw - 2 * b, sh = ph - 2 * b, sb = sw * .118, home = sw * .07;
      return { ...pageFit(sc, sx, sy + sb, sw, sh - sb - home), by: py, bh: ph, px, pw, sx, sy, sw, sh, sb, home, touch: true }; },
    chrome(c, L, sc, t) {
      const { px, by: py, pw, bh: ph } = L, R = pw * .16, dark = DEV_DARK();
      // sombra de contacto + sombra ambiental
      shadow(c, true, 80, 40, 'rgba(15,23,42,.35)'); rrect(c, px, py, pw, ph, R); c.fillStyle = '#16181D'; c.fill(); shadow(c, false);
      // marco metálico
      rrect(c, px, py, pw, ph, R); c.fillStyle = metal(c, px, py, pw, 0, '#2E323A', '#9AA1AC'); c.fill();
      rrect(c, px + pw * .008, py + pw * .008, pw - pw * .016, ph - pw * .016, R * .95); c.fillStyle = '#0B0C0F'; c.fill();
      // botones laterales
      c.fillStyle = metal(c, px, py, 0, ph, '#2E323A', '#7D8490');
      rrect(c, px + pw - 2, py + ph * .25, pw * .022, ph * .11, 3); c.fill();
      rrect(c, px - pw * .02 + 2, py + ph * .2, pw * .022, ph * .07, 3); c.fill(); rrect(c, px - pw * .02 + 2, py + ph * .3, pw * .022, ph * .07, 3); c.fill();
      // pantalla
      rrect(c, L.sx, L.sy, L.sw, L.sh, R * .82); c.fillStyle = dark ? '#0B1020' : '#FFFFFF'; c.fill();
    },
    glass(c, L, sc, t) {
      const { sx, sy, sw, sh, sb, home } = L, R = L.pw * .16 * .82, dark = DEV_DARK() || sc.statusDark;
      c.save(); rrect(c, sx, sy, sw, sh, R); c.clip();
      // barra de estado (hora, señal, wifi, batería dibujados con formas)
      c.fillStyle = dark ? '#0B1020' : (sc.statusBg || '#FFFFFF'); c.fillRect(sx, sy, sw, sb);
      const ink = dark ? '#F8FAFC' : '#0F172A', fy = sy + sb * .55; type(c, 700, sb * .34, SANS, 0); c.fillStyle = ink; c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillText(sc.clock || '10:24', sx + sw * .09, fy);
      const rx = sx + sw * .9; for (let i = 0; i < 4; i++) { const bh2 = sb * (.12 + i * .06); c.fillRect(rx - sw * .2 + i * sw * .018, fy + sb * .14 - bh2, sw * .011, bh2); }
      c.strokeStyle = ink; c.lineWidth = sb * .05; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(rx - sw * .1, fy + sb * .14, sb * (.08 + i * .07), -Math.PI * .75, -Math.PI * .25); c.stroke(); }
      c.lineWidth = sb * .035; rrect(c, rx - sw * .055, fy - sb * .12, sw * .06, sb * .24, sb * .06); c.stroke(); c.fillRect(rx - sw * .048, fy - sb * .07, sw * .042, sb * .14); c.fillRect(rx + sw * .007, fy - sb * .05, sw * .006, sb * .1);
      // cámara perforada al centro
      c.fillStyle = '#05060A'; c.beginPath(); c.arc(sx + sw / 2, sy + sb * .5, sb * .2, 0, 7); c.fill(); c.fillStyle = 'rgba(80,110,160,.35)'; c.beginPath(); c.arc(sx + sw / 2 - sb * .05, sy + sb * .45, sb * .06, 0, 7); c.fill();
      // indicador de inicio
      c.fillStyle = dark ? '#0B1020' : (sc.statusBg || '#FFFFFF'); c.fillRect(sx, sy + sh - home, sw, home);
      rrect(c, sx + sw * .34, sy + sh - home * .45, sw * .32, home * .12, home * .06); c.fillStyle = dark ? '#E2E8F0' : '#111827'; c.fill();
      // reflejo del vidrio
      const g = c.createLinearGradient(sx, sy, sx + sw, sy + sh * .6); g.addColorStop(0, 'rgba(255,255,255,.10)'); g.addColorStop(.35, 'rgba(255,255,255,.03)'); g.addColorStop(.36, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(sx, sy, sw, sh);
      c.restore();
    }
  },
  /* laptop: tapa con bisel negro y lente, cubierta de aluminio con muesca; dentro, navegador */
  laptop: {
    layout(sc) { const lw = VERT ? W * .96 : W * .7, sh0 = lw * .6, lx = (W - lw) / 2, ly = VERT ? H * .3 : H * .08, bz = lw * .025, top = 104 * U * .82;
      const sx = lx + bz, sy = ly + bz * 1.3, sw = lw - 2 * bz, sh = sh0 - bz * 2.3;
      return { ...pageFit(sc, sx, sy + top, sw, sh - top), by: ly, bh: sh0 + lw * .05, lx, lw, lh: sh0, sx, sy, sw, sh, top }; },
    chrome(c, L, sc, t) {
      const { lx, by: ly, lw, lh } = L;
      // cubierta inferior (trapecio) con muesca y sombra
      const dy = ly + lh, dw = lw * 1.14, dx = lx - (dw - lw) / 2, dh = lw * .035;
      shadow(c, true, 70, 30, 'rgba(15,23,42,.32)'); c.beginPath(); c.moveTo(lx - lw * .01, dy); c.lineTo(lx + lw * 1.01, dy); c.lineTo(dx + dw, dy + dh * .7); c.quadraticCurveTo(dx + dw, dy + dh, dx + dw - dh, dy + dh); c.lineTo(dx + dh, dy + dh); c.quadraticCurveTo(dx, dy + dh, dx, dy + dh * .7); c.closePath();
      c.fillStyle = metal(c, dx, dy, dw, 0, '#C3C8D0', '#EEF1F5'); c.fill(); shadow(c, false);
      c.fillStyle = 'rgba(15,23,42,.18)'; c.fillRect(dx + dh, dy + dh * .78, dw - 2 * dh, dh * .22);
      rrect(c, lx + lw * .43, dy, lw * .14, dh * .38, dh * .2); c.fillStyle = '#AEB4BD'; c.fill();
      // tapa
      shadow(c, true, 40, 10, 'rgba(15,23,42,.25)'); rrect(c, lx, ly, lw, lh, lw * .022); c.fillStyle = metal(c, lx, ly, lw, 0, '#B9BEC6', '#E6E9EE'); c.fill(); shadow(c, false);
      rrect(c, lx + lw * .004, ly + lw * .004, lw * .992, lh - lw * .006, lw * .019); c.fillStyle = '#0A0B0E'; c.fill();
      c.fillStyle = '#1B1E25'; c.beginPath(); c.arc(lx + lw / 2, ly + L.sy - ly - lw * .012, lw * .0045, 0, 7); c.fill();
      c.fillStyle = DEV_DARK() ? '#0B1020' : '#FFFFFF'; c.fillRect(L.sx, L.sy, L.sw, L.sh);
      browserBar(c, L.sx, L.sy, L.sw, .82, sc, t);
    },
    glass(c, L) { const g = c.createLinearGradient(L.sx, L.sy, L.sx + L.sw * .7, L.sy + L.sh); g.addColorStop(0, 'rgba(255,255,255,.07)'); g.addColorStop(.4, 'rgba(255,255,255,.02)'); g.addColorStop(.41, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(L.sx, L.sy, L.sw, L.sh); }
  },
  /* monitor de escritorio con pie */
  monitor: {
    layout(sc) { const mw = VERT ? W * .96 : W * .74, mh = mw * .58, mx = (W - mw) / 2, my = VERT ? H * .26 : H * .06, bz = mw * .012, top = 104 * U * .85;
      const sx = mx + bz, sy = my + bz, sw = mw - 2 * bz, sh = mh - bz * 2.6;
      return { ...pageFit(sc, sx, sy + top, sw, sh - top), by: my, bh: mh + mw * .12, mx, mw, mh, sx, sy, sw, sh, top }; },
    chrome(c, L, sc, t) {
      const { mx, by: my, mw, mh } = L, nx = mx + mw / 2;
      c.fillStyle = metal(c, nx - mw * .04, 0, mw * .08, 0, '#BFC4CC', '#E8EBEF'); c.fillRect(nx - mw * .035, my + mh - 4, mw * .07, mw * .1);
      shadow(c, true, 40, 14, 'rgba(15,23,42,.25)'); rrect(c, nx - mw * .14, my + mh + mw * .095, mw * .28, mw * .022, mw * .008); c.fillStyle = metal(c, nx - mw * .14, 0, mw * .28, 0, '#BFC4CC', '#EEF1F4'); c.fill(); shadow(c, false);
      shadow(c, true, 70, 26, 'rgba(15,23,42,.3)'); rrect(c, mx, my, mw, mh, mw * .01); c.fillStyle = '#16181D'; c.fill(); shadow(c, false);
      rrect(c, mx, my + mh - mw * .018, mw, mw * .018, mw * .008); c.fillStyle = metal(c, mx, 0, mw, 0, '#C9CDD4', '#EEF1F4'); c.fill();
      c.fillStyle = DEV_DARK() ? '#0B1020' : '#FFFFFF'; c.fillRect(L.sx, L.sy, L.sw, L.sh);
      browserBar(c, L.sx, L.sy, L.sw, .85, sc, t);
    },
    glass(c, L) { DEVICES.laptop.glass(c, L); }
  }
};
/* el teléfono, la laptop y el monitor son el mismo visor de páginas con otro aparato */
DRAW.phone = (c, sc, t) => { sc.device = 'phone'; drawBrowser(c, sc, t); };
DRAW.laptop = (c, sc, t) => { sc.device = 'laptop'; drawBrowser(c, sc, t); };
DRAW.monitor = (c, sc, t) => { sc.device = 'monitor'; drawBrowser(c, sc, t); };
