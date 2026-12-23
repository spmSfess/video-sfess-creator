#!/usr/bin/env python3
"""Sonido sintetizado (sin descargas) + mezcla final.

  python3 sfx.py <proyecto> [--voice voz.mp3] [--no-music]
Lee <proyecto>/events.json (lo escribe build.py) y genera:
  <proyecto>/audio/music.wav, sfx.wav  y  <proyecto>/audio/mix.wav (voz + música con ducking + efectos, -14 LUFS)
Niveles objetivo (RMS medido): voz ≈ -19 dB, música (jazz suave, baja) ≈ -32 dB, efectos ≈ -30 dB. Mídelos con el paso de verificación.
"""
import json, os, subprocess, sys, wave
import numpy as np
SR = 48000
rng = np.random.default_rng(7)
UI_GAIN = 2.4  # beUI está hecho para el navegador a -20 dB de pico: esto lo deja junto a los demás efectos (≈ -30 dB RMS en la mezcla)

def write(path, x):
    x = np.clip(x, -1, 1); y = (x * 32767).astype(np.int16)
    with wave.open(path, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(y.tobytes())

def band(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X[(f < lo) | (f > hi)] = 0; return np.fft.irfft(X, len(x))

def env(n, a, r):
    e = np.ones(n); ka = max(1, int(a * SR)); kr = max(1, int(r * SR)); e[:ka] = np.linspace(0, 1, ka); e[-kr:] *= np.linspace(1, 0, kr) ** 2; return e

def add(buf, x, t, g=1.0):
    i = int(t * SR)
    if i >= len(buf) or i + len(x) <= 0: return
    j = min(len(buf), i + len(x)); s = max(0, i)
    buf[s:j] += x[s - i:j - i] * g

def whoosh(d=.7, lo=250, hi=3500):
    n = int(d * SR); x = band(rng.standard_normal(n), lo, hi)
    t = np.linspace(0, 1, n); e = np.sin(np.pi * t) ** 2.2
    sw = np.sin(2 * np.pi * np.cumsum(np.linspace(90, 40, n)) / SR) * .35
    return (x / (np.abs(x).max() + 1e-9) * .8 + sw) * e

def click():
    n = int(.012 * SR); x = np.diff(rng.standard_normal(n + 1)) * np.exp(-np.linspace(0, 9, n)); return band(x, 1500, 9000) * .9

def pop(f=880):
    n = int(.09 * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * f * t * (1 + .4 * np.exp(-t * 60))) * np.exp(-t * 38)

def impact():
    n = int(.7 * SR); t = np.arange(n) / SR; f = 80 * np.exp(-t * 3) + 32
    sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 5); nz = band(rng.standard_normal(n), 100, 2500) * np.exp(-t * 30) * .4
    return (sub + nz / (np.abs(nz).max() + 1e-9) * .5)

def bell(f=880, d=2.2):
    n = int(d * SR); t = np.arange(n) / SR; m = np.sin(2 * np.pi * f * 1.4 * t) * 2.2 * np.exp(-t * 3)
    return np.sin(2 * np.pi * f * t + m) * np.exp(-t * 2.4) * .8

def paint_swell(d=1.9):
    n = int(d * SR); x = band(rng.standard_normal(n), 600, 7000); t = np.linspace(0, 1, n)
    return x / (np.abs(x).max() + 1e-9) * np.sin(np.pi * t) ** 1.5 * .5

def rhodes(f, d, vel=1.0):
    """piano eléctrico suave (FM): ataque de campana corto, cuerpo cálido y trémolo leve"""
    n = int(d * SR); t = np.arange(n) / SR
    mod = np.sin(2 * np.pi * f * t) * (1.3 * np.exp(-t * 6) + .15)
    x = np.sin(2 * np.pi * f * t + mod) * np.exp(-t * 1.6) + .25 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 4)
    return x * (1 + .12 * np.sin(2 * np.pi * 4.5 * t)) * env(n, .006, .25) * vel

def upright(f, d):
    """contrabajo pulsado: fundamental + armónicos que se apagan rápido"""
    n = int(d * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * f * t) + .35 * np.sin(4 * np.pi * f * t) * np.exp(-t * 9) + .12 * np.sin(6 * np.pi * f * t) * np.exp(-t * 14)
    return x * np.exp(-t * 2.2) * env(n, .008, .08)

def music(dur, start_drums=3.0):
    """jazz suave (lo-fi): ii-V-I-vi en Fa con piano eléctrico, contrabajo caminando y escobillas, en swing"""
    n = int(dur * SR); out = np.zeros(n); bpm = 84; beat = 60 / bpm; bar = beat * 4; sw = beat * 2 / 3  # corchea con swing
    hz = lambda m: 440 * 2 ** ((m - 69) / 12)
    # acordes sin fundamental (voicings de jazz) y notas del bajo caminando
    prog = [([58, 62, 65, 69], [43, 46, 50, 49]),   # Gm9
            ([58, 62, 64, 69], [48, 52, 55, 54]),   # C13
            ([57, 60, 64, 67], [41, 45, 48, 50]),   # Fmaj9
            ([57, 60, 64, 65], [38, 41, 45, 44])]   # Dm9
    comp = [(0, 1.0), (1 + 2 / 3 * 0 + .667, .7), (2.667, .55)]  # golpes del piano: 1, "y" del 2, "y" del 3
    nb = int(dur / bar) + 1
    for b in range(nb):
        ch, bs = prog[b % 4]; t0 = b * bar
        for pos, vel in comp[: (3 if b % 2 else 2)]:
            for k, m in enumerate(ch): add(out, rhodes(hz(m), beat * 2.2, vel * .05), t0 + pos * beat + k * .012)
        for k, m in enumerate(bs): add(out, upright(hz(m), beat * 1.05), t0 + k * beat, .16)
        if t0 >= start_drums:
            for k in range(4):  # ride suave con swing + escobilla en 2 y 4
                tt = np.arange(int(.18 * SR)) / SR; ride = band(rng.standard_normal(len(tt)), 5000, 12000) * np.exp(-tt * 22)
                add(out, ride, t0 + k * beat, .018)
                if k % 2 == 1:
                    add(out, ride * .8, t0 + k * beat + sw, .012)
                    m2 = int(.22 * SR); br = band(rng.standard_normal(m2), 1200, 7000) * np.sin(np.pi * np.linspace(0, 1, m2)) ** 2
                    add(out, br, t0 + k * beat, .02)
    out = band(out, 40, 9000)  # cálido, sin brillo de más
    fade = np.ones(n); k = int(1.5 * SR); fade[:k] = np.linspace(0, 1, k); fade[-int(2.5 * SR):] = np.linspace(1, 0, int(2.5 * SR))
    return out / (np.abs(out).max() + 1e-9) * .5 * fade

def main(proj, voice=None, with_music=True):
    E = json.load(open(os.path.join(proj, 'events.json'))); dur = E['duration']; n = int(dur * SR) + SR
    ad = os.path.join(proj, 'audio'); os.makedirs(ad, exist_ok=True)
    fx = np.zeros(n)
    # las transiciones van en silencio: solo voz y música (los whooshes sonaban mal)
    # kit "beui" (por defecto): sonidos de interfaz de beUI (assets/sonidos/beui, ver beui_sonidos.py); "clasico": los sintetizados de antes
    BEUI = E.get('kit', 'beui') == 'beui'
    if BEUI:
        sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from beui_sonidos import sonido
        ui = lambda name, t, g=1.0: add(fx, sonido(name), t, g * UI_GAIN)
    else:
        ui = lambda name, t, g=1.0: add(fx, pop() if name != 'type' else click(), t, g * .25)
    for t in E['impacts']: add(fx, impact(), t, .6)
    for t in E['pops']: ui('pop', t) if BEUI else add(fx, pop(), t, .25)
    for a, b, cps in E['typing']:
        t = a
        while t < b and t < E['outro']:
            ui('type', t, .7 + .3 * rng.random()) if BEUI else add(fx, click(), t, .22 + .1 * rng.random()); t += (1 / cps) * (.6 + .8 * rng.random())
    for t, name, g in E.get('ui', []): ui(name, t, g)
    o = E['outro']
    if E.get('outroKind') == 'promo':   # cierre de anuncio: tecleo de la URL, clic y campanita al aparecer el QR
        t = o + .7
        while t < o + 2.3:
            ui('type', t, .8) if BEUI else add(fx, click(), t, .3 + .1 * rng.random()); t += .07 + .05 * rng.random()
        if BEUI: ui('tap', o + 2.6); ui('chime', o + 5.0, .8)
        else: add(fx, pop(1100), o + 2.6, .35); add(fx, bell(1318.5, 1.8), o + 5.0, .14)
    elif E.get('outroKind') != 'ninguno':   # 'ninguno': sin cierre de marca (videos de tools/lienzo-particulas)
        add(fx, paint_swell(), o, .5)
        for L in range(5): add(fx, whoosh(.45, 1200, 7000), o + 1.0 + L * .34, .22)  # un brochazo por letra de SFESS
        add(fx, bell(880), o + 3.05, .22); add(fx, bell(1318.5, 1.8), o + 3.9, .12)       # logo completo y QR
    write(os.path.join(ad, 'sfx.wav'), fx * .7)
    write(os.path.join(ad, 'music.wav'), music(dur) * .9 if with_music else np.zeros(n))
    mix = os.path.join(ad, 'mix.wav')
    if voice:
        fc = ('[0:a]aresample=48000,apad=pad_dur=30,highpass=f=70,loudnorm=I=-16:TP=-2,asplit=2[v][sc];'  # apad: loudnorm mira 3 s adelante y sin relleno se comía el final de la voz
              '[1:a]volume=0.32[m];[m][sc]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=400[md];'
              '[2:a]volume=0.9[f];[v][md][f]amix=inputs=3:normalize=0:duration=longest,volume=1.45,alimiter=limit=0.85:level=false[o]')  # sin loudnorm final: su lookahead dejaba en silencio los últimos 3 s
        cmd = ['ffmpeg', '-y', '-v', 'error', '-i', voice, '-i', os.path.join(ad, 'music.wav'), '-i', os.path.join(ad, 'sfx.wav'), '-filter_complex', fc, '-map', '[o]', '-ar', '48000', '-t', str(dur), mix]
    else:
        fc = '[0:a]volume=0.8[m];[1:a]volume=0.9[f];[m][f]amix=inputs=2:normalize=0,volume=1.4,alimiter=limit=0.85:level=false[o]'
        cmd = ['ffmpeg', '-y', '-v', 'error', '-i', os.path.join(ad, 'music.wav'), '-i', os.path.join(ad, 'sfx.wav'), '-filter_complex', fc, '-map', '[o]', '-ar', '48000', '-t', str(dur), mix]
    subprocess.run(cmd, check=True); print('->', mix, '(sin voz: solo música y efectos)' if not voice else '')

if __name__ == '__main__':
    a = sys.argv[1:]; v = a[a.index('--voice') + 1] if '--voice' in a else None
    main(a[0], v, '--no-music' not in a)
