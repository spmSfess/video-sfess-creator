#!/usr/bin/env python3
"""Voz con ElevenLabs + alineación por caracteres (subtítulos exactos).

  python3 tts_elevenlabs.py <proyecto>/guion.txt <proyecto> --voice VOICE_ID [--model eleven_v3] [--speed 1.0] [--stability 0.5]
  python3 tts_elevenlabs.py --models          # lista los modelos vigentes de tu cuenta (elige el más nuevo con etiquetas)

Escribe <proyecto>/voz.mp3 y <proyecto>/alignment.json. Luego make_video.sh los usa solos.
- Divide el guion en tramos de párrafos completos (≤ --chunk caracteres) para no pasar el límite del modelo,
  genera cada tramo con el texto vecino como contexto y une audio y tiempos.
- La llave: variable ELEVENLABS_API_KEY, o la que inyecta el proxy del entorno para api.elevenlabs.io.
"""
import argparse, base64, json, os, re, subprocess, sys, tempfile, urllib.request

API = 'https://api.elevenlabs.io/v1'
KEY = os.environ.get('ELEVENLABS_API_KEY', 'proxy-injects-it')

def call(path, body=None):
    req = urllib.request.Request(API + path, data=json.dumps(body).encode() if body else None,
                                 headers={'xi-api-key': KEY, 'Content-Type': 'application/json'})
    return json.load(urllib.request.urlopen(req, timeout=300))

def paragraphs(path):
    raw = open(path, encoding='utf-8').read()
    ps = [' '.join(l for l in p.splitlines() if not l.strip().startswith('#')) for p in re.split(r'\n\s*\n', raw) if p.strip()]
    return [re.sub(r'\{([^|}]*)\|[^}]*\}', r'\1', p).strip() for p in ps if p.strip()]

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('guion', nargs='?'); ap.add_argument('proj', nargs='?')
    ap.add_argument('--voice'); ap.add_argument('--model', default='eleven_v3'); ap.add_argument('--speed', type=float, default=1.0)
    ap.add_argument('--stability', type=float, default=0.5); ap.add_argument('--chunk', type=int, default=2400); ap.add_argument('--models', action='store_true')
    a = ap.parse_args()
    if a.models:
        for m in call('/models'): print(f"{m['model_id']:28s} {m.get('name','')}")
        return
    ps = paragraphs(a.guion); chunks = []; cur = []
    for p in ps:
        if cur and len('\n\n'.join(cur + [p])) > a.chunk: chunks.append(cur); cur = []
        cur.append(p)
    if cur: chunks.append(cur)
    tmp = tempfile.mkdtemp(); files = []; A = {'characters': [], 'character_start_times_seconds': [], 'character_end_times_seconds': []}; off = 0.0
    for i, ch in enumerate(chunks):
        text = '\n\n'.join(ch)
        body = {'text': text, 'model_id': a.model, 'voice_settings': {'stability': a.stability, 'similarity_boost': 0.8, 'speed': a.speed}}
        if i > 0: body['previous_text'] = chunks[i - 1][-1]
        if i + 1 < len(chunks): body['next_text'] = chunks[i + 1][0]
        try: r = call(f'/text-to-speech/{a.voice}/with-timestamps', body)
        except Exception as e:
            if 'previous_text' in body or 'next_text' in body:  # algunos modelos no aceptan contexto
                body.pop('previous_text', None); body.pop('next_text', None); r = call(f'/text-to-speech/{a.voice}/with-timestamps', body)
            else: sys.exit(f'ElevenLabs no respondió ({e}). Pide el MP3 a la persona o configura la credencial de api.elevenlabs.io.')
        f = os.path.join(tmp, f'{i:02d}.mp3'); open(f, 'wb').write(base64.b64decode(r['audio_base64'])); files.append(f)
        al = r.get('alignment') or r.get('normalized_alignment')
        A['characters'] += al['characters'] + [' ', ' ']
        A['character_start_times_seconds'] += [t + off for t in al['character_start_times_seconds']] + [None, None]
        A['character_end_times_seconds'] += [t + off for t in al['character_end_times_seconds']] + [None, None]
        dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout)
        off += dur; print(f'tramo {i + 1}/{len(chunks)}: {len(text)} car, {dur:.1f} s')
    # rellena huecos de tiempo de los separadores
    st, en = A['character_start_times_seconds'], A['character_end_times_seconds']
    for k in range(len(st)):
        if st[k] is None: st[k] = en[k] = en[k - 1] if k else 0.0
    os.makedirs(a.proj, exist_ok=True)
    lst = os.path.join(tmp, 'l.txt'); open(lst, 'w').write(''.join(f"file '{f}'\n" for f in files))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lst, '-c', 'copy', os.path.join(a.proj, 'voz.mp3')], check=True)
    json.dump(A, open(os.path.join(a.proj, 'alignment.json'), 'w'))
    print(f'voz.mp3 ({off:.1f} s) y alignment.json listos en {a.proj}')

if __name__ == '__main__':
    main()
