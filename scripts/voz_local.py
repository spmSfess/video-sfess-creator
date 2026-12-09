#!/usr/bin/env python3
"""Voz local gratuita y sin internet (Kokoro, Apache-2.0) cuando no hay ElevenLabs.

  python3 voz_local.py <proyecto> [--voz em_alex|ef_dora|em_santa] [--vel 0.93]

Lee <proyecto>/guion.txt y escribe <proyecto>/voz.mp3 y <proyecto>/starts.txt (cortes exactos por párrafo).
Para que suene natural:
  - aplica references/pronunciacion.json (anglicismos y siglas escritos como se dicen; amplíalo);
  - sintetiza frase por frase con pausas humanas (coma corta, punto medio, párrafo largo) y velocidad que varía un poco;
  - preguntas un poco más lentas; listas con respiración;
  - masteriza: calidez en graves, presencia, de-esser, compresión suave y una sala muy leve.
Modelo: <skill>/vendor/kokoro (kokoro-v1.0.onnx y voices-v1.0.bin; se descargan de GitHub la primera vez).
Calidad: buena para borradores. Para publicar, ElevenLabs o tu propia voz siguen sonando mejor.
"""
import json, os, re, subprocess, sys, urllib.request
import numpy as np

SK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MD = os.path.join(SK, 'vendor', 'kokoro')
REL = 'https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/'


def modelo():
    os.makedirs(MD, exist_ok=True)
    for f in ('kokoro-v1.0.onnx', 'voices-v1.0.bin'):
        p = os.path.join(MD, f)
        if not os.path.exists(p):
            print('descargando', f, file=sys.stderr); urllib.request.urlretrieve(REL + f, p)
    try:
        from kokoro_onnx import Kokoro
    except ImportError:
        subprocess.run([sys.executable, '-m', 'pip', 'install', '-q', 'kokoro-onnx', 'soundfile'], check=True); from kokoro_onnx import Kokoro
    return Kokoro(os.path.join(MD, 'kokoro-v1.0.onnx'), os.path.join(MD, 'voices-v1.0.bin'))


def limpia(p, dic):
    p = re.sub(r'\[[^\]]*\]\s*', '', p)                     # etiquetas de ElevenLabs
    p = re.sub(r'\{([^|}]*)\|[^}]*\}', r'\1', p)            # {lo que se dice|lo que se ve}
    p = p.replace('…', '...').replace('«', '').replace('»', '')
    for k in sorted(dic, key=len, reverse=True):
        if k.startswith('_'): continue
        p = re.sub(r'(?<![\wáéíóúñ])' + re.escape(k) + r'(?![\wáéíóúñ])', dic[k], p, flags=re.I)
    return p


def frases(p):
    return [x.strip() for x in re.split(r'(?<=[.!?…:])\s+', p) if x.strip()]


def main():
    a = sys.argv[1:]; proj = a[0]
    voz = a[a.index('--voz') + 1] if '--voz' in a else 'em_alex'
    vel = float(a[a.index('--vel') + 1]) if '--vel' in a else .93
    dic = json.load(open(os.path.join(SK, 'references', 'pronunciacion.json'), encoding='utf-8'))
    extra = os.path.join(proj, 'pronunciacion.json')
    if os.path.exists(extra): dic.update(json.load(open(extra, encoding='utf-8')))
    k = modelo(); import soundfile as sf
    paras = [x.strip() for x in open(os.path.join(proj, 'guion.txt'), encoding='utf-8').read().split('\n\n') if x.strip()]
    out, starts, tcur, sr, rng = [], [], 0.0, 24000, np.random.default_rng(3)
    for i, p in enumerate(paras):
        starts.append(round(tcur, 3)); fs = frases(limpia(p, dic))
        for j, fr in enumerate(fs):
            v = vel * (.94 if fr.endswith('?') else 1.0) * (1 + rng.uniform(-.025, .025))
            audio, sr = k.create(fr, voice=voz, speed=v, lang='es')
            audio = audio[np.argmax(np.abs(audio) > 1e-3):]                     # sin silencio inicial
            nz = np.nonzero(np.abs(audio) > 1e-3)[0]; audio = audio[:nz[-1] + 1] if len(nz) else audio
            fade = min(len(audio), int(.012 * sr)); audio[-fade:] *= np.linspace(1, 0, fade)
            pausa = .7 if j == len(fs) - 1 else (.42 if fr.endswith(('.', '!', '?')) else .3)
            pausa *= 1 + rng.uniform(-.12, .12)
            out += [audio, np.zeros(int(pausa * sr))]; tcur += len(audio) / sr + pausa
        print(f'párrafo {i}: {starts[-1]:.1f}s', file=sys.stderr)
    raw = os.path.join(proj, 'voz_raw.wav'); sf.write(raw, np.concatenate(out), sr)
    af = ('aresample=48000,highpass=f=75,equalizer=f=170:t=q:w=1.2:g=2.5,equalizer=f=3200:t=q:w=1.4:g=2,'
          'equalizer=f=7500:t=q:w=2:g=-2,deesser=i=0.35,acompressor=threshold=-20dB:ratio=2.5:attack=12:release=220:makeup=2,'
          'aecho=0.9:0.6:22|37:0.06|0.04,loudnorm=I=-16:TP=-2')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', raw, '-af', af, '-b:a', '192k', os.path.join(proj, 'voz.mp3')], check=True)
    open(os.path.join(proj, 'starts.txt'), 'w').write(','.join(f'{i}={s}' for i, s in enumerate(starts) if i))
    print('voz.mp3 y starts.txt listos', file=sys.stderr)


if __name__ == '__main__':
    main()
