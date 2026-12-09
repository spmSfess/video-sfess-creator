#!/usr/bin/env python3
"""Piezas electrónicas REALES para la escena "circuit" (vista de protoboard de Fritzing, CC BY-SA 3.0).

  python3 pieza.py --buscar "raspberry pi"          -> lista piezas (archivo .fzp y título)
  python3 pieza.py "Raspberry_Pi_Zero_1.fzp" [--como raspberry-pi-zero]
  python3 pieza.py --adafruit --buscar pca9685      -> piezas de la librería de Adafruit (github.com/adafruit/Fritzing-Library)
  python3 pieza.py --adafruit "Adafruit PCA9685 PWM Servo Breakout.fzpz" --como pca9685
      -> assets/piezas/<nombre>.svg + <nombre>.json  (tamaño, pines con nombre y posición, fuente y licencia)

Descarga solo lo necesario de github.com/fritzing/fritzing-parts (clon parcial en <skill>/vendor).
Las piezas guardadas se reutilizan en todos los videos: súbelas al repo. Nunca dibujes a mano una pieza que exista aquí.
Si una pieza no existe (p. ej. un variador de coche RC), usa "kind":"box" en la escena (caja realista con nombre) o busca su SVG oficial.
"""
import json, os, re, subprocess, sys

SK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FZ = os.path.join(SK, 'vendor', 'fritzing-parts')
OUT = os.path.join(SK, 'assets', 'piezas')


def git(*a):
    return subprocess.run(['git', '-C', FZ, *a], capture_output=True, text=True)


def ensure():
    if not os.path.isdir(FZ):
        os.makedirs(os.path.dirname(FZ), exist_ok=True)
        subprocess.run(['git', 'clone', '-q', '--depth', '1', '--filter=blob:none', '--sparse', 'https://github.com/fritzing/fritzing-parts.git', FZ], check=True)
        git('sparse-checkout', 'set', '--no-cone', '/core/', '/LICENSE.txt')


def add_path(p):
    cur = git('sparse-checkout', 'list').stdout.split()
    if p not in cur: git('sparse-checkout', 'set', '--no-cone', *cur, p)


def slug(s):
    return re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')


AF = os.path.join(SK, 'vendor', 'adafruit-fritzing')


def adafruit(a):
    if not os.path.isdir(AF):
        subprocess.run(['git', 'clone', '-q', '--depth', '1', '--filter=blob:none', '--sparse', 'https://github.com/adafruit/Fritzing-Library.git', AF], check=True)
    if a[0] == '--buscar':
        q = ' '.join(a[1:]).lower(); ls = subprocess.run(['git', '-C', AF, 'ls-tree', '-r', '--name-only', 'HEAD'], capture_output=True, text=True).stdout.split('\n')
        for f in ls:
            if f.startswith('parts/') and f.endswith('.fzpz') and q in f.lower(): print(f[6:])
        return
    import zipfile, tempfile
    fz = a[0]; cur = subprocess.run(['git', '-C', AF, 'sparse-checkout', 'list'], capture_output=True, text=True).stdout.split('\n')
    subprocess.run(['git', '-C', AF, 'sparse-checkout', 'set', '--no-cone', *[c for c in cur if c], '/parts/' + fz], check=True)
    z = zipfile.ZipFile(os.path.join(AF, 'parts', fz)); tmp = tempfile.mkdtemp()
    fzp = [n for n in z.namelist() if n.endswith('.fzp')][0]; ftxt = z.read(fzp).decode('utf-8', 'ignore')
    img = re.search(r'<breadboardView>\s*<layers image="([^"]+)"', ftxt).group(1); base = os.path.basename(img)
    svgn = [n for n in z.namelist() if n.endswith(base)][0]; svgp = os.path.join(tmp, 'p.svg'); open(svgp, 'wb').write(z.read(svgn))
    procesar(ftxt, svgp, a[a.index('--como') + 1] if '--como' in a else None, f'Adafruit Fritzing Library · parts/{fz}')


def main():
    a = sys.argv[1:]
    if a and a[0] == '--adafruit': adafruit(a[1:]); return
    ensure()
    if not a: print(__doc__); return
    if a[0] == '--buscar':
        q = ' '.join(a[1:]).lower()
        for f in sorted(os.listdir(os.path.join(FZ, 'core'))):
            if not f.endswith('.fzp'): continue
            s = open(os.path.join(FZ, 'core', f), encoding='utf-8', errors='ignore').read(); m = re.search(r'<title>([^<]*)', s)
            if m and q in m.group(1).lower() and re.search(r'<breadboardView>\s*<layers image="breadboard/', s): print(f'{f:60} {m.group(1)}')
        return
    fzp = a[0]; name = a[a.index('--como') + 1] if '--como' in a else None
    s = open(os.path.join(FZ, 'core', fzp), encoding='utf-8', errors='ignore').read()
    img = re.search(r'<breadboardView>\s*<layers image="([^"]+)"', s).group(1)
    rel = '/svg/core/' + img; add_path(rel); svgp = os.path.join(FZ, 'svg', 'core', img)
    if not os.path.exists(svgp): print('no se pudo bajar', rel); sys.exit(1)
    procesar(s, svgp, name, f'Fritzing parts · core/{fzp}')


def procesar(s, svgp, name, fuente):
    title = re.search(r'<title>([^<]*)', s).group(1).strip()
    conns = []
    descs = {}
    for m in re.finditer(r'<connector ([^>]*)>(.*?)</connector>', s, re.S):
        at = dict(re.findall(r'(\w+)="([^"]*)"', m.group(1))); cid, nm = at.get('id', ''), (at.get('name') or '').strip() or at.get('id', '')
        bb = re.search(r'<breadboardView>.*?svgId="([^"]+)"', m.group(2), re.S); d = re.search(r'<description>([^<]*)', m.group(2))
        if bb: conns.append((nm, bb.group(1))); descs[nm] = (d.group(1).strip() if d else '')
    r = json.loads(subprocess.run(['node', os.path.join(SK, 'scripts', 'pines.js'), svgp, ','.join(c[1] for c in conns)], capture_output=True, text=True, check=True).stdout)
    pins, seen = {}, {}
    for n, sid in conns:
        if sid not in r['pins']: continue
        k = n; seen[n] = seen.get(n, 0) + 1
        if seen[n] > 1: k = f'{n}#{seen[n]}'
        pins[k] = r['pins'][sid] + ([descs[n]] if descs.get(n) and descs[n] != n else [])
    name = name or slug(title); os.makedirs(OUT, exist_ok=True)
    svg = open(svgp, encoding='utf-8', errors='ignore').read()
    open(os.path.join(OUT, name + '.svg'), 'w', encoding='utf-8').write(svg)
    meta = {'nombre': name, 'titulo': title, 'aspect': round(r['w'] / r['h'], 4), 'pins': pins, '_pins': 'nombre: [x, y, descripción] en fracción del dibujo',
            'fuente': fuente, 'licencia': 'CC BY-SA 3.0 (Fritzing / Adafruit)'}
    json.dump(meta, open(os.path.join(OUT, name + '.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(f'assets/piezas/{name}.svg  ({title}, {len(pins)} pines: {", ".join(list(pins)[:12])}{"…" if len(pins) > 12 else ""})')




if __name__ == '__main__':
    main()
