#!/usr/bin/env python3
"""Sonidos de interfaz de beUI (beui.dev, MIT) para los videos: clics, toques, deslizar, abrir, enviar, éxito...

  python3 scripts/beui_sonidos.py --render          # recetas.json -> assets/sonidos/beui/<id>-<n>.wav (48 kHz, mono)
  python3 scripts/beui_sonidos.py --lista           # nombres disponibles
  python3 scripts/beui_sonidos.py --muestra out.wav # todos seguidos, para escucharlos

Desde código (sfx.py lo usa así):
  from beui_sonidos import sonido
  x = sonido('tap')          # numpy float, 48 kHz; cada llamada rota entre las variantes para que no suene a sello
  x = sonido('swipe', 2)     # variante fija

beUI sintetiza cada sonido con Web Audio en el navegador (sin archivos). Aquí se reproduce el mismo motor
(lib/sounds/engine.ts): osciladores con ataque lineal y caída exponencial, glide y "bend", ruido con filtro
biquad que barre, golpes con los parciales de cada material y la salita de 0,3 s del convolver. Las recetas
salen de beui_extraer.mjs. Licencia en LICENCIA-beUI.txt.
"""
import json, os, sys, wave, itertools
import numpy as np
SR = 48000
SK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIR = os.path.join(SK, 'assets', 'sonidos', 'beui')
MASTER_GAIN, SILENT, SETTLE, ROOM_LENGTH, ROOM_GAIN, CEIL = .16, 1e-4, .015, .3, 6, 12000.0

def _exp_seg(v0, v1, n):
    return v0 * (v1 / v0) ** (np.arange(n) / max(1, n))

def _param(events, n):
    """events: lista (t, valor, 'set'|'lin'|'exp') en segundos relativos al inicio del buffer -> curva por muestra."""
    out = np.zeros(n); cur_t, cur_v = 0.0, events[0][1]; i0 = 0
    for t, v, kind in events:
        i1 = min(n, int(round(t * SR)))
        if kind == 'set' or i1 <= i0:
            out[i0:i1] = cur_v
        elif kind == 'lin':
            out[i0:i1] = np.linspace(cur_v, v, i1 - i0, endpoint=False)
        else:
            out[i0:i1] = _exp_seg(max(cur_v, 1e-9), max(v, 1e-9), i1 - i0)
        i0, cur_v = max(i0, i1), v
    out[i0:] = cur_v
    return out

def _env(start, attack, decay, peak, n):
    return _param([(start, 0, 'set'), (start + attack, max(peak, SILENT), 'lin'), (start + attack + decay, SILENT, 'exp')], n) * (np.arange(n) >= int(start * SR))

def _osc(kind, freq):
    ph = np.cumsum(freq / SR) % 1.0
    if kind == 'sine': return np.sin(2 * np.pi * ph)
    if kind == 'square': return np.where(ph < .5, 1.0, -1.0)
    if kind == 'triangle': return 4 * np.abs(ph - .5) - 1
    # sawtooth con polyBLEP (Web Audio la da sin aliasing)
    dt = freq / SR; y = 2 * ph - 1
    m = ph < dt; t = ph[m] / dt[m]; y[m] -= t + t - t * t - 1
    m = ph > 1 - dt; t = (ph[m] - 1) / dt[m]; y[m] -= t * t + t + t + 1
    return y

def _biquad(x, kind, f, q):
    """biquad de Web Audio con frecuencia por muestra (lowpass/highpass: Q en dB; bandpass: Q lineal, 0 dB en el pico)."""
    w0 = 2 * np.pi * np.clip(f, 10, SR * .49) / SR; cw, sw = np.cos(w0), np.sin(w0)
    if kind == 'bandpass':
        a = sw / (2 * q); b0, b1, b2 = a, 0 * a, -a
    else:
        a = sw / (2 * 10 ** (q / 20))
        if kind == 'lowpass': b0 = b2 = (1 - cw) / 2; b1 = 1 - cw
        else: b0 = b2 = (1 + cw) / 2; b1 = -(1 + cw)
    a0 = 1 + a; a1 = -2 * cw; a2 = 1 - a
    b0, b1, b2, a1, a2 = b0 / a0, b1 / a0, b2 / a0, a1 / a0, a2 / a0
    y = np.zeros_like(x); x1 = x2 = y1 = y2 = 0.0
    B0, B1, B2, A1, A2, X = b0.tolist(), (b1 if np.ndim(b1) else np.full(len(x), b1)).tolist(), b2.tolist(), a1.tolist(), a2.tolist(), x.tolist()
    Y = [0.0] * len(X)
    for i in range(len(X)):
        xi = X[i]; yi = B0[i] * xi + B1[i] * x1 + B2[i] * x2 - A1[i] * y1 - A2[i] * y2
        x2, x1, y2, y1 = x1, xi, y1, yi; Y[i] = yi
    return np.array(Y)

def _room(rng):
    n = int(np.ceil(ROOM_LENGTH * SR)); chans = []
    for _ in range(2):
        d = np.zeros(n); smooth = 0.0; r = rng.random(n) * 2 - 1
        for i in range(int(.004 * SR), n):
            t = i / SR; b = .7 * np.exp(-t / .08) + .08; smooth += b * (r[i] - smooth); d[i] = smooth * np.exp(-t / .043)
        for k in range(8):
            d[int((.005 + rng.random() * .022) * SR)] += (-1 if rng.random() < .5 else 1) * (.5 - k * .05)
        chans.append(d)
    ir = np.array(chans)
    # normalización "equal power" del ConvolverNode (spec de Web Audio)
    p = np.sqrt(max((ir ** 2).sum() / ir.size, 0)); p = max(p, .000125)
    return ir * (1 / p) * .00125 * (44100 / SR)

def render(rec, var, mats=None):
    v = rec['variantes'][var]; pitch = v['pitch']; rng = np.random.default_rng(v['noiseSeed'])
    n = int((rec['duracion'] + ROOM_LENGTH + .05) * SR) + int(.2 * SR)
    n = max(n, int((max([s.get('at', 0) + s.get('attack', .002) + s['decay'] for _, s in v['voces']] + [0]) + ROOM_LENGTH + .05) * SR))
    dry = np.zeros(n)
    for kind, s in v['voces']:
        at, attack, decay, gain = s.get('at', 0), s.get('attack', .002), s['decay'], s['gain']
        stop = at + attack + decay + .02; m = np.arange(n) < int(stop * SR)
        if kind == 'tone':
            base = s['freq'] * pitch; bend = s.get('bend')
            if 'ceilingRatio' in s and base * (bend or 1) > CEIL: continue
            ev = [(at, base * (bend if bend is not None else 1), 'set')]
            if bend is not None: ev.append((at + SETTLE, base, 'exp'))
            if s.get('to') is not None:
                g = s.get('glide'); ev.append((at + max(g if g is not None else attack + decay, SETTLE), s['to'] * pitch, 'exp'))
            f = _param(ev, n); x = _osc(s.get('type', 'sine'), f)
            dry += x * _env(at, attack, decay, gain, n) * m
        else:
            i0, i1 = int(at * SR), min(n, int(stop * SR) + 1)
            ev = [(0, s['freq'] * pitch, 'set')]
            if s.get('to') is not None: ev.append((attack + decay, s['to'] * pitch, 'exp'))
            f = _param(ev, i1 - i0); nz = rng.random(i1 - i0) * 2 - 1
            y = _biquad(nz, s.get('filter', 'bandpass'), f, s.get('q', 1))
            seg = np.zeros(n); seg[i0:i1] = y
            dry += seg * _env(at, attack, decay, gain, n) * m
    dry *= MASTER_GAIN
    out = dry.copy()
    if rec['room'] > 0:
        ir = _room(rng); wet = sum(np.convolve(dry * rec['room'] * ROOM_GAIN, ir[c])[:n] for c in range(2)) / 2
        out += wet
    return out

def _write(path, x):
    y = (np.clip(x, -1, 1) * 32767).astype(np.int16)
    with wave.open(path, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(y.tobytes())

def _read(path):
    with wave.open(path) as w: return np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float64) / 32767

def recetas(): return json.load(open(os.path.join(DIR, 'recetas.json')))

_ciclos = {}
def sonido(nombre, variante=None):
    """Devuelve el sonido como numpy (48 kHz). Sin variante, rota entre las que hay."""
    vs = sorted(f for f in os.listdir(DIR) if f.startswith(nombre + '-') and f[len(nombre) + 1:-4].isdigit() and f.endswith('.wav'))
    if not vs: raise KeyError(f'sonido beUI desconocido: {nombre} (mira --lista)')
    if variante is None: variante = next(_ciclos.setdefault(nombre, itertools.cycle(range(len(vs)))))
    return _read(os.path.join(DIR, vs[variante % len(vs)]))

def nombres():
    return sorted({f.rsplit('-', 1)[0] for f in os.listdir(DIR) if f.endswith('.wav')})

if __name__ == '__main__':
    a = sys.argv[1:]
    if '--render' in a:
        R = recetas()
        for k, rec in R['sonidos'].items():
            for i in range(len(rec['variantes'])):
                x = render(rec, i); x = x[:max(int(.02 * SR), np.nonzero(np.abs(x) > 1e-4)[0].max() + 1 if np.any(np.abs(x) > 1e-4) else 1)]
                _write(os.path.join(DIR, f'{k}-{i}.wav'), x)
            print(f'{k:12s} {rec["nombre"]:12s} {rec["duracion"]*1000:4.0f} ms  pico {20*np.log10(np.abs(x).max()+1e-9):5.1f} dB')
    elif '--lista' in a: print('\n'.join(nombres()))
    elif '--muestra' in a:
        out = a[a.index('--muestra') + 1]; buf = []
        for k in nombres(): buf += [sonido(k, 0), np.zeros(int(.35 * SR))]
        _write(out, np.concatenate(buf)); print('->', out)
    else: print(__doc__)
