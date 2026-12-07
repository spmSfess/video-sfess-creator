/** @componente thumbnail
 *  @tipo escena
 *  @que Miniatura para YouTube (1920×1080, se exporta a 1280×720): fondo oscuro con cuadrícula y luz, cifra gigante con contorno, segunda línea, bloque de remate en color, antetítulo técnico y un visual de otro componente (globe, iso…) a un lado, más anillo de error opcional. Texto corto y legible en pantalla de teléfono.
 *  @cuando Al terminar cada video: la miniatura sale del mismo motor y con la misma estética.
 *  @ejemplo {"type":"thumbnail","theme":"oscuro","kicker":"Física + GPS","big":"11 KM","line2":"AL DÍA","block":"SIN EINSTEIN","visual":{"type":"globe","radius":150,"orbits":{"planes":6,"perPlane":4,"ratio":3.2}},"ring":{"label":"error"}}
 */
function drawThumbnail(c, sc, t) {
  // fondo: degradado profundo + resplandor detrás del visual
  const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, sc.bg0 || '#060A18'); g.addColorStop(1, sc.bg1 || '#101B3D'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const vx = W * (sc.visualX ?? .7), vy = H * (sc.visualY ?? .5);
  const r = c.createRadialGradient(vx, vy, 0, vx, vy, H * .7); r.addColorStop(0, alpha(sc.glow || '#2F5BEA', .45)); r.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = r; c.fillRect(0, 0, W, H);
  c.strokeStyle = 'rgba(255,255,255,0.05)'; c.lineWidth = 1; c.beginPath(); for (let x = 0; x < W; x += 60) { c.moveTo(x + .5, 0); c.lineTo(x + .5, H); } for (let y = 0; y < H; y += 60) { c.moveTo(0, y + .5); c.lineTo(W, y + .5); } c.stroke();
  // visual reutilizado de otro componente, sin fondo ni títulos
  if (sc.visual && DRAW[sc.visual.type]) { const v = { ...sc.visual, idx: 0, _dur: 99, _lt: t, cx: sc.visualX ?? .7, cy: sc.visualY ?? .5, title: null, kicker: null, notes: [] };
    const nb = NOBG; NOBG = true; c.save(); DRAW[v.type](c, v, t); c.restore(); NOBG = nb; }
  // anillo de error: posición real vs. posición equivocada
  if (sc.ring) { const R = sc.ring, x = W * (R.x ?? .62), y = H * (R.y ?? .42), rad = (R.r || 120);
    c.save(); c.strokeStyle = '#FF4D4F'; c.lineWidth = 7; c.setLineDash([22, 14]); c.beginPath(); c.arc(x, y, rad, 0, 7); c.stroke(); c.setLineDash([]);
    c.fillStyle = '#FF4D4F'; c.beginPath(); c.arc(x + rad * .62, y - rad * .62, 13, 0, 7); c.fill();
    c.lineWidth = 4; c.beginPath(); c.moveTo(x, y); c.lineTo(x + rad * .62, y - rad * .62); c.stroke();
    if (R.label) { type(c, 700, 40, LABEL, .1); c.fillStyle = '#FF4D4F'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(R.label.toUpperCase(), x + rad + 24, y - rad * .3); }
    c.restore(); c.letterSpacing = '0px'; }
  // textos: grandes, con contorno y sombra para leerse en un teléfono
  const x0 = sc.textX ?? 90; let y = sc.textY ?? 200;
  if (sc.kicker) { type(c, 700, 34, LABEL, .18); c.fillStyle = '#9DB4FF'; c.textBaseline = 'alphabetic'; c.fillText(sc.kicker.toUpperCase(), x0, y); c.fillRect(x0, y + 18, 90, 5); y += 40; }
  const big = (txt, size, col, yy) => { type(c, 700, size, SANS, -.04); c.lineJoin = 'round'; c.lineWidth = size * .09; c.strokeStyle = '#050814'; shadow(c, true, 40, 12, 'rgba(0,0,0,.6)'); c.strokeText(txt, x0, yy); shadow(c, false); c.fillStyle = col; c.fillText(txt, x0, yy); c.letterSpacing = '0px'; };
  if (sc.big) { y += (sc.bigSize || 300) * .9; big(sc.big, sc.bigSize || 300, sc.bigColor || '#FBBF24', y); }
  if (sc.line2) { y += (sc.line2Size || 150) * 1.0; big(sc.line2, sc.line2Size || 150, '#FFFFFF', y); }
  if (sc.block) { type(c, 700, sc.blockSize || 92, SANS, -.02); const tw = c.measureText(sc.block).width, h = (sc.blockSize || 92) * 1.35; y += 40;
    c.save(); c.translate(x0, y); c.rotate(-.025); shadow(c, true, 30, 10, 'rgba(0,0,0,.5)'); c.fillStyle = sc.blockColor || '#E5484D'; c.fillRect(-14, 0, tw + 52, h); shadow(c, false);
    c.fillStyle = '#FFFFFF'; c.textBaseline = 'middle'; c.fillText(sc.block, 12, h / 2 + 4); c.restore(); c.letterSpacing = '0px'; }
  if (sc.brand !== false) { type(c, 700, 26, LABEL, .25); c.fillStyle = 'rgba(255,255,255,.55)'; c.textAlign = 'right'; c.textBaseline = 'alphabetic'; c.fillText('SFESS', W - 50, H - 44); c.textAlign = 'left'; c.letterSpacing = '0px'; }
}
DRAW.thumbnail = drawThumbnail;
