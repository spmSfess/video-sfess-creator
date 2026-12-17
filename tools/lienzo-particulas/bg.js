// Fondo shader "seda líquida" en CPU: fbm con domain warp, paleta de marca, brillos tipo Stripe.
const { createCanvas } = require('@napi-rs/canvas');
const PERM = new Uint8Array(512); { const p = []; for (let i = 0; i < 256; i++) p.push(i); let s = 1337; for (let i = 255; i > 0; i--) { s = (s * 16807) % 2147483647; const j = s % (i + 1); [p[i], p[j]] = [p[j], p[i]]; } for (let i = 0; i < 512; i++) PERM[i] = p[i & 255]; }
const GR = new Float32Array(512); for (let i = 0; i < 256; i++) { GR[i * 2] = Math.cos(i / 256 * 6.2832); GR[i * 2 + 1] = Math.sin(i / 256 * 6.2832); }
function noise(x, y) { // gradient noise -1..1
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, X = xi & 255, Y = yi & 255;
  const u = xf * xf * xf * (xf * (xf * 6 - 15) + 10), v = yf * yf * yf * (yf * (yf * 6 - 15) + 10);
  const g = (h, dx, dy) => GR[h * 2] * dx + GR[h * 2 + 1] * dy;
  const a = g(PERM[X + PERM[Y]], xf, yf), b = g(PERM[X + 1 + PERM[Y]], xf - 1, yf), c = g(PERM[X + PERM[Y + 1]], xf, yf - 1), d = g(PERM[X + 1 + PERM[Y + 1]], xf - 1, yf - 1);
  return (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v) * 1.4;
}
function fbm(x, y, o = 4) { let s = 0, a = .5; for (let i = 0; i < o; i++) { s += a * noise(x, y); const nx = x * 1.9 + y * .6 + 3.1, ny = -x * .6 + y * 1.9 + 1.7; x = nx; y = ny; a *= .5; } return s; }
const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const PAL = ['#060815', '#1A0F4A', '#3A1C9E', '#8A2AA8', '#D23A8A', '#1FB6C9', '#0B2A6B', '#060815'].map(hex);
const PAL_RED = ['#0A0306', '#2A0610', '#6A0F22', '#B8243A', '#F2753A', '#5A0A1E', '#1A040A', '#0A0306'].map(hex);
function pal(P, f) { f = ((f % 1) + 1) % 1; const n = P.length - 1, x = f * n, i = Math.floor(x), t = x - i, s = t * t * (3 - 2 * t); const a = P[i], b = P[i + 1]; return [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s, a[2] + (b[2] - a[2]) * s]; }
function makeBG(W, H, div = 8) {
  const w = Math.ceil(W / div), h = Math.ceil(H / div), small = createCanvas(w, h), sc = small.getContext('2d'), img = sc.createImageData(w, h), D = img.data;
  // grano
  const grain = createCanvas(256, 256), gc = grain.getContext('2d'), gi = gc.createImageData(256, 256); let s = 99;
  for (let i = 0; i < gi.data.length; i += 4) { s = (s * 16807) % 2147483647; const v = s % 255; gi.data[i] = gi.data[i + 1] = gi.data[i + 2] = v; gi.data[i + 3] = 14; } gc.putImageData(gi, 0, 0);
  return function draw(c, t, o = {}) {
    const dim = o.dim ?? 1, red = o.red ?? 0, hue = o.hue ?? 0, sp = o.speed ?? 1, T = t * sp;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const x = i / w * .95, y = j / h * 1.7;
      const qx = fbm(x + T * .045, y - T * .03, 2), qy = fbm(x + 5.2 - T * .035, y + 1.3 + T * .04, 2);
      const px = x + 1.15 * qx, py = y + 1.15 * qy;
      const f = fbm(px + T * .02, py, 3), fx = fbm(px + .03 + T * .02, py, 3), fy = fbm(px + T * .02, py + .03, 3);
      // normal de la "tela" y luz suave
      const nx = (f - fx) * 22, ny = (f - fy) * 22, nl = 1 / Math.hypot(nx, ny, 1), light = Math.max(0, (nx * -.45 + ny * -.6 + .65) * nl);
      const k = .5 + .5 * f;
      let col = pal(PAL, k * 1.1 + .25 * qx + hue + T * .01);
      if (red > 0) { const cr = pal(PAL_RED, k * 1.1 + .25 * qx); col = [col[0] + (cr[0] - col[0]) * red, col[1] + (cr[1] - col[1]) * red, col[2] + (cr[2] - col[2]) * red]; }
      const spec = Math.pow(light, 14) * .9 + Math.pow(.5 + .5 * Math.sin(f * 7 + qy * 3 + T * .35), 26) * .35;
      const lum = .45 + .85 * light;
      const vig = 1 - .5 * Math.pow(Math.hypot(i / w - .5, (j / h - .5) * 1.05), 2) * 2.4;
      const m = lum * vig * dim;
      const idx = (j * w + i) * 4;
      D[idx] = Math.min(255, col[0] * m + 235 * spec * dim); D[idx + 1] = Math.min(255, col[1] * m + 215 * spec * dim); D[idx + 2] = Math.min(255, col[2] * m + 255 * spec * dim); D[idx + 3] = 255;
    }
    sc.putImageData(img, 0, 0);
    c.save(); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(small, 0, 0, W, H);
    const ox = (Math.floor(t * 30) * 73) % 256, oy = (Math.floor(t * 30) * 151) % 256;
    c.globalCompositeOperation = 'overlay'; for (let y = -oy; y < H; y += 256) for (let x = -ox; x < W; x += 256) c.drawImage(grain, x, y);
    c.restore();
  };
}
module.exports = { makeBG, noise, fbm };
