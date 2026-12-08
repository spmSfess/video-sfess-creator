#!/usr/bin/env python3
"""Tiempos palabra por palabra para subtítulos y sincronía.

Uso:
  python3 timing.py guion.txt --estimate            -> words.json estimado (sin audio, para previsualizar)
  python3 timing.py guion.txt --audio voz.mp3        -> words.json alineado a pausas reales del audio
  python3 timing.py guion.txt --audio voz.mp3 --alignment alignment.json
                                                     -> words.json exacto (alineación por caracteres de ElevenLabs)
Formato de guion.txt: un párrafo = una escena. Las etiquetas [excited] se ignoran.
{texto que dice la voz|texto en pantalla}: la voz lee lo de la izquierda; el subtítulo muestra lo de la derecha.
Líneas que empiezan con # son comentarios.
"""
import argparse, json, re, subprocess, sys, unicodedata
import numpy as np

def norm(s):
    s = unicodedata.normalize('NFD', s.lower())
    s = ''.join(ch for ch in s if unicodedata.category(ch) != 'Mn')
    return re.sub(r'[^a-z0-9ñ]+', '', s)

def parse(path):
    raw = open(path, encoding='utf-8').read()
    paras = [p for p in re.split(r'\n\s*\n', raw) if p.strip()]
    out = []
    for p in paras:
        lines = [l for l in p.splitlines() if not l.strip().startswith('#')]
        p = ' '.join(lines)
        p = re.sub(r'\[[^\]]*\]', ' ', p)  # audio tags
        units = []
        for m in re.finditer(r'\{([^|}]*)\|([^}]*)\}|(\S+)', p):
            if m.group(3):
                w = m.group(3)
                if not norm(w) and units:  # puntuación suelta: pégala a la anterior
                    units[-1]['d'] += w; units[-1]['v'] += w; continue
                if not norm(w): continue
                units.append({'v': w, 'd': w})
            else:
                v, d = m.group(1).strip(), m.group(2).strip()
                units.append({'v': v, 'd': d})
        if units: out.append(units)
    return out

def chars(u):
    return max(1, len(norm(u['v'])))

def pause_after(w):
    if w.endswith(('…', '...')): return .45
    if w.endswith(('.', '?', '!')): return .35
    if w.endswith((',', ';', ':')): return .15
    return 0

def estimate(paras, cps=14.0):
    t = .25; words = []; P = []
    for i, units in enumerate(paras):
        s0 = t
        for u in units:
            d = chars(u) / cps + .02
            words.append({'w': u['d'], 'v': u['v'], 's': round(t, 3), 'e': round(t + d, 3), 'p': i})
            t += d + pause_after(u['v'])
        P.append({'i': i, 's': round(s0, 3), 'e': round(t, 3)})
        t += .6
    return {'duration': round(t, 3), 'estimated': True, 'paragraphs': P, 'words': words}

def load_audio(path, sr=16000):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32), sr

def pauses(x, sr, min_len=.12):
    hop = int(sr * .01); n = len(x) // hop
    rms = np.sqrt(np.mean(x[:n * hop].reshape(n, hop) ** 2, axis=1) + 1e-12)
    db = 20 * np.log10(rms)
    k = np.ones(5) / 5; db = np.convolve(db, k, mode='same')
    thr = np.percentile(db, 95) - 28
    sil = db < thr
    out = []; i = 0
    while i < n:
        if sil[i]:
            j = i
            while j < n and sil[j]: j += 1
            if (j - i) * .01 >= min_len: out.append((i * .01, j * .01))
            i = j
        else: i += 1
    return out, n * .01

def align_audio(paras, audio, fixed=None):
    x, sr = load_audio(audio); P, dur = pauses(x, sr)
    lead = P[0][1] if P and P[0][0] < .05 else 0.0
    tail = P[-1][0] if P and P[-1][1] > dur - .05 else dur
    tot = sum(chars(u) for p in paras for u in p)
    # cortes de párrafo: proporción por caracteres, ajustada a la pausa más larga a ±2.5 s
    cuts = [lead]; acc = 0
    for p in paras[:-1]:
        acc += sum(chars(u) for u in p)
        guess = lead + (tail - lead) * acc / tot
        cand = [q for q in P if abs((q[0] + q[1]) / 2 - guess) < 2.5 and q[0] > cuts[-1] + .5]
        cuts.append(max(cand, key=lambda q: q[1] - q[0])[1] if cand else guess)
    cuts.append(tail)
    for i, v in (fixed or {}).items():  # inicios de párrafo fijados a mano (--starts)
        if 0 < i < len(cuts) - 1: cuts[i] = v
    words = []; PP = []
    for i, units in enumerate(paras):
        a, b = cuts[i], cuts[i + 1]
        if i + 1 < len(cuts) - 1:  # fin real del habla = inicio de la pausa de corte
            pend = [q for q in P if abs(q[1] - b) < .02]
            b_speech = pend[0][0] if pend else b
        else: b_speech = b
        inner = [(max(a, q[0]), min(b_speech, q[1])) for q in P if q[1] > a and q[0] < b_speech]
        speech = []; cur = a
        for q in inner:
            if q[0] > cur: speech.append((cur, q[0]))
            cur = max(cur, q[1])
        if cur < b_speech: speech.append((cur, b_speech))
        L = sum(e - s for s, e in speech) or (b_speech - a)
        def at(frac):
            r = frac * L
            for s, e in speech:
                if r <= e - s: return s + r
                r -= e - s
            return b_speech
        n = sum(chars(u) + (2 if pause_after(u['v']) else 0) for u in units); c0 = 0
        for u in units:
            w = chars(u); s, e = at(c0 / n), at((c0 + w) / n)
            words.append({'w': u['d'], 'v': u['v'], 's': round(s, 3), 'e': round(max(e, s + .08), 3), 'p': i})
            c0 += w + (2 if pause_after(u['v']) else 0)
        PP.append({'i': i, 's': round(a, 3), 'e': round(b_speech, 3)})
    # comprobación de ritmo (12-15 caracteres por segundo es lo normal)
    for p in PP:
        cs = sum(chars(u) for u in paras[p['i']]) / max(.1, p['e'] - p['s'])
        flag = '' if 10.5 <= cs <= 16.5 else '   <-- revisar corte'
        print(f"párrafo {p['i']}: {p['s']:.2f}-{p['e']:.2f}s  {cs:.1f} car/s{flag}", file=sys.stderr)
    return {'duration': round(dur, 3), 'estimated': True, 'paragraphs': PP, 'words': words}

def align_eleven(paras, audio, alignment):
    A = json.load(open(alignment)); A = A.get('alignment', A)
    ch, st, en = A['characters'], A['character_start_times_seconds'], A['character_end_times_seconds']
    toks = []; cur = ''; cs = None; ce = None; inbr = False
    for c, s, e in zip(ch, st, en):
        if c == '[': inbr = True
        if inbr:
            if c == ']': inbr = False
            continue
        if c.isspace():
            if norm(cur): toks.append((norm(cur), cs, ce))
            cur = ''; cs = None; continue
        if cs is None: cs = s
        cur += c; ce = e
    if norm(cur): toks.append((norm(cur), cs, ce))
    words = []; PP = []; k = 0
    for i, units in enumerate(paras):
        p0 = None
        for u in units:
            vs = [norm(x) for x in u['v'].split() if norm(x)]
            s = e = None
            for v in vs:
                j = k
                while j < len(toks) and j < k + 6 and toks[j][0] != v: j += 1
                if j < len(toks) and toks[j][0] == v: k = j
                if k < len(toks):
                    s = toks[k][1] if s is None else s; e = toks[k][2]; k += 1
            if s is None: s = words[-1]['e'] if words else 0; e = s + .2
            words.append({'w': u['d'], 'v': u['v'], 's': round(s, 3), 'e': round(e, 3), 'p': i})
            p0 = s if p0 is None else p0
        PP.append({'i': i, 's': round(p0, 3), 'e': round(words[-1]['e'], 3)})
    dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', audio], capture_output=True, text=True).stdout.strip())
    return {'duration': round(dur, 3), 'estimated': False, 'paragraphs': PP, 'words': words}

if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('guion'); ap.add_argument('--audio'); ap.add_argument('--alignment')
    ap.add_argument('--estimate', action='store_true'); ap.add_argument('--starts', help='fija inicios de párrafo a mano: "7=66.75,9=80.2" (segundos)'); ap.add_argument('--cps', type=float, default=14.0); ap.add_argument('-o', '--out', default='words.json')
    a = ap.parse_args(); paras = parse(a.guion)
    if a.alignment: r = align_eleven(paras, a.audio, a.alignment)
    elif a.audio: r = align_audio(paras, a.audio, {int(k): float(v) for k, v in (x.split('=') for x in a.starts.split(','))} if a.starts else None)
    else: r = estimate(paras, a.cps)
    json.dump(r, open(a.out, 'w'), ensure_ascii=False, indent=1)
    print(f"{len(r['words'])} palabras, {len(r['paragraphs'])} párrafos, {r['duration']:.1f} s -> {a.out}")
