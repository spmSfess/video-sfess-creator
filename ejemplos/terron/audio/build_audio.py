#!/usr/bin/env python3
# Audio del video Terrón: suspenso en el gancho, golpe en el corte, música electrónica suave, sonidos de beUI.
# python3 build_audio.py [voz.mp3]  -> /home/user/vid/out/audio.wav
import json, sys, wave, subprocess, os
import numpy as np
sys.path.insert(0, '/home/user/video-sfess-creator/scripts')
from sfx import band, env, add, impact, write, SR, whoosh
rng = np.random.default_rng(11)
TL = json.load(open('/home/user/vid/r/timeline.json')); DUR = TL['dur']; P = TL['paras']
SFX = json.load(open('/home/user/vid/out/sfx.json'))
n = int(DUR * SR) + SR
BEUI = '/home/user/video-sfess-creator/assets/sonidos/beui/'
def wav(path):
    with wave.open(path) as w:
        x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
        if w.getnchannels() == 2: x = x.reshape(-1, 2).mean(1)
        if w.getframerate() != SR: x = np.interp(np.linspace(0, len(x), int(len(x) * SR / w.getframerate()), endpoint=False), np.arange(len(x)), x)
    return x
cache = {}; cnt = {}
def beui(name):
    k = cnt.get(name, 0); cnt[name] = k + 1; f = f'{BEUI}{name}-{k % 4}.wav'
    if f not in cache: cache[f] = wav(f)
    return cache[f]
hz = lambda m: 440 * 2 ** ((m - 69) / 12)

# --- gancho: drone + riser + latidos ---
def riser(d):
    m = int(d * SR); t = np.linspace(0, 1, m); x = rng.standard_normal(m)
    out = np.zeros(m); seg = SR // 10
    for i in range(0, m, seg):  # ruido con filtro que sube
        k = i / m; lo, hi = 200 + 1800 * k ** 2, 900 + 9000 * k ** 2; y = band(x[i:i + seg * 2], lo, hi)[:seg]; out[i:i + len(y)] += y
    out = out / (np.abs(out).max() + 1e-9) * t ** 2.2 * .55
    tone = np.sin(2 * np.pi * np.cumsum(220 + 660 * t ** 2.5) / SR) * t ** 3 * .12
    return out + tone
def drone(d):
    m = int(d * SR); t = np.arange(m) / SR
    x = (np.sin(2 * np.pi * 55 * t) + .5 * np.sin(2 * np.pi * 82.4 * t + .3) + .25 * np.sin(2 * np.pi * 110.2 * t)) * (0.75 + .25 * np.sin(2 * np.pi * .7 * t))
    return x * env(m, 1.2, .15) * .22
def thump():
    m = int(.35 * SR); t = np.arange(m) / SR; return np.sin(2 * np.pi * np.cumsum(70 * np.exp(-t * 9) + 38) / SR) * np.exp(-t * 11)
def growl():
    m = int(1.1 * SR); t = np.arange(m) / SR; f = 70 + 18 * np.sin(2 * np.pi * 5 * t)
    x = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * .5 + band(rng.standard_normal(m), 80, 600)
    return band(x, 40, 900) * env(m, .08, .5) * .5

fx = np.zeros(n); hook = np.zeros(n); mus = np.zeros(n)
cut = P[1]['s']
for e in SFX:
    s, t, g = e['s'], e['t'], e['g']
    if s == 'riser': add(hook, riser(cut - .05), 0, 1.0)
    elif s == 'drone': add(hook, drone(cut - t + .05), t, 1.0)
    elif s == 'impact': add(fx, impact(), t, .9); add(fx, whoosh(.5, 400, 7000)[::-1] * .4, t - .45, 1)
    elif s == 'growl': add(fx, growl(), t, .7)
    else:
        try: add(fx, beui(s), t, g * 2.4)
        except FileNotFoundError: print('sin sonido', s)
k = 0.0
while k < cut - .6:  # latidos que se aceleran
    add(hook, thump(), k + .4, .55); add(hook, thump(), k + .62, .35); k += max(.55, 1.15 - k * .09)
# corte seco del gancho
hook[int(cut * SR):] = 0; f = int(.05 * SR); i0 = int(cut * SR); hook[i0 - f:i0] *= np.linspace(1, 0, f)

# --- música: electrónica suave a 100 bpm (pad, bajo, arpegio pentatónico, bombo y hats) ---
bpm = 100; beat = 60 / bpm; bar = beat * 4
prog = [(45, [57, 60, 64, 67]), (41, [53, 57, 60, 64]), (48, [55, 60, 64, 67]), (43, [55, 59, 62, 67])]  # Am7 Fmaj7 C G
arp = [0, 2, 3, 1, 2, 3, 1, 2]
def pluck(f, d, v):
    m = int(d * SR); t = np.arange(m) / SR; x = np.sin(2 * np.pi * f * t) + .3 * np.sin(4 * np.pi * f * t) * np.exp(-t * 8) + .15 * np.sign(np.sin(2 * np.pi * f * t)) * np.exp(-t * 12)
    return x * np.exp(-t * 5.5) * env(m, .004, .05) * v
def pad(fs, d):
    m = int(d * SR); t = np.arange(m) / SR; x = sum(np.sin(2 * np.pi * f * t + np.sin(2 * np.pi * .3 * t + j)) for j, f in enumerate(fs)) / len(fs)
    return x * env(m, .6, .8)
def kick():
    m = int(.3 * SR); t = np.arange(m) / SR; return np.sin(2 * np.pi * np.cumsum(110 * np.exp(-t * 18) + 45) / SR) * np.exp(-t * 9)
start = cut; end = DUR
b = 0
while start + b * bar < end:
    t0 = start + b * bar; root, ch = prog[b % 4]
    add(mus, pad([hz(m) for m in ch], bar + .8), t0, .12)
    for k in range(4): add(mus, pluck(hz(root - 12 + 12), beat * .9, .18), t0 + k * beat)
    if b >= 1:
        for k in range(8): add(mus, pluck(hz(ch[arp[k]] + 12), beat * .6, .07), t0 + k * beat / 2)
    if b >= 2:
        for k in range(4):
            add(mus, kick(), t0 + k * beat, .34)
            hh = band(rng.standard_normal(int(.05 * SR)), 7000, 14000) * np.exp(-np.arange(int(.05 * SR)) / SR * 60)
            add(mus, hh, t0 + k * beat + beat / 2, .05)
    b += 1
mus = band(mus, 35, 11000)
fade = np.ones(n); a = int(.25 * SR); i0 = int(cut * SR); fade[:i0] = 0; fade[i0:i0 + a] = np.linspace(0, 1, a); fe = int((DUR - 2.2) * SR); fade[fe:] = np.linspace(1, 0, n - fe) if n > fe else 1
mus *= fade
def rms(x): return np.sqrt(np.mean(x[np.abs(x) > 1e-5] ** 2) + 1e-12)
mus *= 10 ** (-25 / 20) / rms(mus)  # música baja: deja espacio a la voz
hook *= 10 ** ((-25 if len(sys.argv) > 1 else -20) / 20) / rms(hook[:int(cut * SR)])  # con voz, el suspenso va más bajo para que se entienda el susurro
mix = mus + hook + fx * .9
voice = sys.argv[1] if len(sys.argv) > 1 else None
if voice:  # voz + ducking de la música
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', voice, '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout
    v = np.frombuffer(raw, np.int16).astype(np.float32) / 32768; v = np.pad(v, (0, max(0, n - len(v))))[:n]
    v *= 10 ** (-18 / 20) / rms(v)
    envl = np.convolve(np.abs(v), np.ones(SR // 10) / (SR // 10), 'same'); duck = 1 - .45 * np.clip(envl / (envl.max() * .15 + 1e-9), 0, 1)
    mix = mus * duck + hook + fx * .8 + v
if voice and os.environ.get('STEMS'):  # pistas separadas para cortes (versión corta)
    np.savez(os.environ['STEMS'], mus=mus.astype(np.float32), hook=hook.astype(np.float32), fx=(fx * .8).astype(np.float32), v=v.astype(np.float32))
peak = np.abs(mix).max(); mix = mix / peak * .89 if peak > .89 else mix
write('/home/user/vid/out/audio.wav', mix)
print('listo', round(DUR, 2), 's  pico', round(float(np.abs(mix).max()), 3), ' rms música', round(20 * np.log10(rms(mus)), 1))
