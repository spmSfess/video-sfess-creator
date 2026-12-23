#!/usr/bin/env node
/* Extrae las recetas de sonido de beUI (MIT, Saurabh Chauhan, beui.dev) a JSON, para renderizarlas sin navegador.
   node --experimental-strip-types scripts/beui_extraer.mjs <ruta a ui-components/lib/sounds> [variantes=4]
   -> assets/sonidos/beui/recetas.json
   Corre cada receta con una "voz" que solo anota las llamadas (tone, noise, click, strike), así la aleatoriedad
   de beUI (detune, espaciado de crujidos, variación de tono) queda fija en N variantes por sonido.
   Después: python3 scripts/beui_sonidos.py --render   (escribe los WAV) */
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { pathToFileURL } from 'node:url';
const src = path.resolve(process.argv[2] || ''), N = +(process.argv[3] || 4);
if (!fs.existsSync(path.join(src, 'engine.ts'))) { console.error('falta la carpeta lib/sounds de beUI'); process.exit(1); }
const SK = path.dirname(path.dirname(new URL(import.meta.url).pathname));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'beui-'));
// motor falso: defineSound devuelve la receta tal cual; MATERIALS se copia del original
const eng = fs.readFileSync(path.join(src, 'engine.ts'), 'utf8');
const mats = eng.match(/export const MATERIALS = (\{[\s\S]*?\n\})/)[1];
fs.writeFileSync(path.join(tmp, 'engine.ts'), `export const MATERIALS = ${mats};\nexport function defineSound(r) { return r; }\n`);
const out = { fuente: 'beUI (beui.dev), MIT, Copyright (c) 2026 Saurabh Chauhan', variantes: N, materiales: null, sonidos: {} };
for (const f of fs.readdirSync(src).filter(f => f.endsWith('.ts') && !['engine.ts', 'index.ts'].includes(f))) {
  const code = fs.readFileSync(path.join(src, f), 'utf8').replace(/from "\.\/engine"/g, 'from "./engine.ts"');
  fs.writeFileSync(path.join(tmp, f), code);
}
const E = await import(pathToFileURL(path.join(tmp, 'engine.ts')));
out.materiales = JSON.parse(JSON.stringify(E.MATERIALS));
for (const f of fs.readdirSync(tmp).filter(f => f !== 'engine.ts')) {
  const mod = await import(pathToFileURL(path.join(tmp, f)));
  for (const [k, r] of Object.entries(mod)) {
    if (!r || typeof r.build !== 'function') continue;
    const id = k.replace(/Sound$/, '').replace(/([A-Z])/g, '-$1').toLowerCase();   // toggleOnSound -> toggle-on
    const vars = [];
    for (let i = 0; i < N; i++) {
      const calls = [];
      const v = { tone: s => calls.push(['tone', s]), noise: s => calls.push(['noise', s]), click: s => calls.push(['click', s]), strike: s => calls.push(['strike', s]) };
      r.build(v);
      // click y strike también llevan azar dentro del motor: se resuelve aquí para que cada variante sea fija
      const res = [];
      for (const [kind, s] of calls) {
        if (kind === 'click') res.push(['noise', { freq: s.freq * (0.94 + Math.random() * 0.12), q: s.q ?? 2, at: s.at ?? 0, attack: 0.0005, decay: s.decay ?? 0.005, gain: s.gain }]);
        else if (kind === 'strike') {
          const m = typeof s.material === 'object' ? s.material : E.MATERIALS[s.material || 'plastic'];
          for (const [ratio, level] of m.partials) res.push(['tone', { freq: s.freq * ratio * (1 + (Math.random() * 2 - 1) * 0.003), bend: s.bend ?? 1.01, at: s.at ?? 0, attack: 0.001, decay: s.decay / ratio ** m.damping, gain: s.gain * level, ceilingRatio: ratio }]);
        } else res.push([kind, s]);
      }
      const pitch = r.vary ? 1 + (Math.random() * 2 - 1) * r.vary : 1;
      vars.push({ pitch, noiseSeed: Math.floor(Math.random() * 1e9), voces: res });
    }
    out.sonidos[id] = { nombre: r.name, duracion: r.duration, room: r.room ?? 0.12, vary: r.vary ?? 0, variantes: vars };
  }
}
fs.rmSync(tmp, { recursive: true, force: true });
const dst = path.join(SK, 'assets', 'sonidos', 'beui', 'recetas.json');
fs.writeFileSync(dst, JSON.stringify(out));
console.log(`${Object.keys(out.sonidos).length} sonidos x ${N} variantes -> ${path.relative(SK, dst)}`);
