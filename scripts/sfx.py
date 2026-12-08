#!/usr/bin/env python3
"""Sonido sintetizado (sin descargas) + mezcla final.

  python3 sfx.py <proyecto> [--voice voz.mp3] [--no-music]
Lee <proyecto>/events.json (lo escribe build.py) y genera:
  <proyecto>/audio/music.wav, sfx.wav  y  <proyecto>/audio/mix.wav (voz + música con ducking + efectos, -14 LUFS)
Niveles objetivo (RMS medido): voz ≈ -19 dB, música ≈ -28 dB, efectos ≈ -30 dB. Mídelos con el paso de verificación.
"""
import json, os, subprocess, sys, wave
import numpy as np
SR = 48000
rng = np.random.default_rng(7)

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

def music(dur, start_drums=4.0):
    n = int(dur * SR); out = np.zeros(n); bpm = 100; beat = 60 / bpm; bar = beat * 4
    chords = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]  # Am F C G
    hz = lambda m: 440 * 2 ** ((m - 69) / 12)
    nb = int(dur / bar) + 1
    for b in range(nb):
        ch = chords[b % 4]; t0 = b * bar; seg = int(bar * SR) + int(.4 * SR); t = np.arange(seg) / SR
        pad = sum(sum(np.sin(2 * np.pi * hz(m) * (1 + det) * t) / (k + 1) ** 1.6 for k, det in enumerate([0, .003, -.004])) for m in ch)
        pad *= env(seg, .5, .6) * .09
        bass = np.sin(2 * np.pi * hz(ch[0] - 24) * t) * env(seg, .02, .3) * .16
        add(out, pad + bass, t0)
        for s in range(8):  # arpegio pluck suave
            m = ch[s % 3] + (12 if s >= 4 else 0); tt = np.arange(int(.35 * SR)) / SR
            add(out, np.sin(2 * np.pi * hz(m) * tt) * np.exp(-tt * 12) * .05, t0 + s * beat / 2)
        if t0 >= start_drums:
            for k in range(4):
                tt = np.arange(int(.25 * SR)) / SR
                if k % 2 == 0: add(out, np.sin(2 * np.pi * (55 * np.exp(-tt * 18) + 40) * tt) * np.exp(-tt * 14) * .22, t0 + k * beat)
                add(out, band(rng.standard_normal(int(.05 * SR)), 6000, 14000) * np.exp(-np.linspace(0, 8, int(.05 * SR))) * .03, t0 + k * beat + beat / 2)
    fade = np.ones(n); k = int(1.5 * SR); fade[:k] = np.linspace(0, 1, k); fade[-int(2.5 * SR):] = np.linspace(1, 0, int(2.5 * SR))
    return out * fade

def main(proj, voice=None, with_music=True):
    E = json.load(open(os.path.join(proj, 'events.json'))); dur = E['duration']; n = int(dur * SR) + SR
    ad = os.path.join(proj, 'audio'); os.makedirs(ad, exist_ok=True)
    fx = np.zeros(n)
    # las transiciones van en silencio: solo voz y música (los whooshes sonaban mal)
    for t in E['impacts']: add(fx, impact(), t, .6)
    for t in E['pops']: add(fx, pop(), t, .25)
    for a, b, cps in E['typing']:
        t = a
        while t < b and t < E['outro']: add(fx, click(), t, .22 + .1 * rng.random()); t += (1 / cps) * (.6 + .8 * rng.random())
    o = E['outro']; add(fx, paint_swell(), o, .5)
    for L in range(5): add(fx, whoosh(.45, 1200, 7000), o + 1.0 + L * .34, .22)  # un brochazo por letra de SFESS
    add(fx, bell(880), o + 3.05, .22); add(fx, bell(1318.5, 1.8), o + 3.9, .12)       # logo completo y QR
    write(os.path.join(ad, 'sfx.wav'), fx * .7)
    write(os.path.join(ad, 'music.wav'), music(dur) * .9 if with_music else np.zeros(n))
    mix = os.path.join(ad, 'mix.wav')
    if voice:
        fc = ('[0:a]aresample=48000,highpass=f=70,loudnorm=I=-16:TP=-2,asplit=2[v][sc];'
              '[1:a]volume=0.55[m];[m][sc]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=400[md];'
              '[2:a]volume=0.9[f];[v][md][f]amix=inputs=3:normalize=0,loudnorm=I=-14:TP=-1.5[o]')
        cmd = ['ffmpeg', '-y', '-v', 'error', '-i', voice, '-i', os.path.join(ad, 'music.wav'), '-i', os.path.join(ad, 'sfx.wav'), '-filter_complex', fc, '-map', '[o]', '-ar', '48000', '-t', str(dur), mix]
    else:
        fc = '[0:a]volume=0.8[m];[1:a]volume=0.9[f];[m][f]amix=inputs=2:normalize=0,loudnorm=I=-18:TP=-1.5[o]'
        cmd = ['ffmpeg', '-y', '-v', 'error', '-i', os.path.join(ad, 'music.wav'), '-i', os.path.join(ad, 'sfx.wav'), '-filter_complex', fc, '-map', '[o]', '-ar', '48000', '-t', str(dur), mix]
    subprocess.run(cmd, check=True); print('->', mix, '(sin voz: solo música y efectos)' if not voice else '')

if __name__ == '__main__':
    a = sys.argv[1:]; v = a[a.index('--voice') + 1] if '--voice' in a else None
    main(a[0], v, '--no-music' not in a)
