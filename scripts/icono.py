#!/usr/bin/env python3
"""Iconos OFICIALES de marcas (nunca dibujados a mano ni inventados).

  python3 icono.py <proyecto> <marca> [<marca> ...] [--color original|blanco|negro|#hex]
  python3 icono.py --buscar <texto>

Fuente: Simple Icons (CC0, más de 3000 marcas, con el color oficial y la fuente de cada una).
Se descarga una vez con npm en <skill>/vendor. Copia el SVG a <proyecto>/icons/<slug>.svg
con su color de marca, listo para usar como "img" en escenas, insets o el prop "logo" de story.
Si la marca no está en Simple Icons, usa el press kit oficial de la empresa (ver references/iconos.md).
"""
import json, os, subprocess, sys

SK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VEN = os.path.join(SK, 'vendor')
SI = os.path.join(VEN, 'node_modules', 'simple-icons')


def ensure():
    if not os.path.isdir(SI):
        os.makedirs(VEN, exist_ok=True)
        print('Instalando simple-icons (una sola vez)…', file=sys.stderr)
        subprocess.run(['npm', 'i', '--prefix', VEN, '--silent', '--no-audit', '--no-fund', 'simple-icons'], check=True)
    d = json.load(open(os.path.join(SI, 'data', 'simple-icons.json')))
    return d if isinstance(d, list) else d.get('icons', [])


def norm(s):
    return ''.join(ch for ch in s.lower() if ch.isalnum())


def find(icons, q):
    q2 = norm(q)
    for x in icons:
        if x.get('slug') == q or norm(x['title']) == q2:
            return x
    return None


def main():
    a = sys.argv[1:]
    icons = ensure()
    if a and a[0] == '--buscar':
        q = norm(' '.join(a[1:]))
        for x in icons:
            if q in norm(x['title']) or q in x.get('slug', ''):
                print(f"{x.get('slug'):24} {x['title']:30} #{x['hex']}")
        return
    if len(a) < 2:
        print(__doc__); sys.exit(1)
    color = 'original'
    if '--color' in a:
        i = a.index('--color'); color = a[i + 1]; del a[i:i + 2]
    proj, names = a[0], a[1:]
    out = os.path.join(proj, 'icons'); os.makedirs(out, exist_ok=True)
    logos = os.path.join(SK, 'assets', 'logos')
    for n in names:
        if os.path.exists(os.path.join(logos, n + '.svg')):   # logos oficiales guardados (marcas que Simple Icons no tiene)
            import shutil; shutil.copy(os.path.join(logos, n + '.svg'), os.path.join(out, n + '.svg')); print(f'icons/{n}.svg  (assets/logos, oficial)'); continue
        x = find(icons, n)
        if not x:
            print(f'NO ENCONTRADO: {n}. Prueba --buscar {n} o usa el press kit oficial de la marca.'); continue
        slug = x.get('slug') or norm(x['title'])
        svg = open(os.path.join(SI, 'icons', slug + '.svg'), encoding='utf-8').read()
        fill = {'original': '#' + x['hex'], 'blanco': '#FFFFFF', 'negro': '#000000'}.get(color, color)
        svg = svg.replace('<svg ', f'<svg width="512" height="512" fill="{fill}" ', 1)
        open(os.path.join(out, slug + '.svg'), 'w', encoding='utf-8').write(svg)
        print(f'icons/{slug}.svg  ({x["title"]}, #{x["hex"]}, fuente: {x.get("source", "")})')


if __name__ == '__main__':
    main()
