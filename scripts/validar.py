#!/usr/bin/env python3
"""Revisa un proyecto ANTES de gastar en voz o render. Pensado para que cualquier IA (también una barata) se corrija sola.

  python3 validar.py <proyecto>          -> lista ERRORES (bloquean) y AVISOS (calidad); sale con código 1 si hay errores

Comprueba:
  - spec.json válido; cada escena con "p" que exista en guion.txt; tipos de escena que existan en el catálogo
  - anclas "at" (y claves ...At) que aparezcan en el texto de su párrafo
  - imágenes, capturas, iconos y codeFile que existan (y líneas dentro del archivo)
  - formas iso, personajes "char", tipos de insets, transiciones válidas
  - variedad: look elegido, portada con visual, sin 3 escenas seguidas del mismo tipo, sin transición repetida seguida,
    formas iso temáticas (no solo cubos), máximo 2 CTA, roadmap + "step" en videos largos, datos con fuente
"""
import json, os, re, sys, unicodedata

SK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_JS = ''.join(open(os.path.join(SK, 'engine', 'components', f), encoding='utf-8').read() for f in os.listdir(os.path.join(SK, 'engine', 'components')) if f.endswith('.js'))
TIPOS = set(re.findall(r"DRAW\.(\w+)\s*=", _JS)) | {k for blk in re.findall(r"Object\.assign\(DRAW,\s*\{([^}]*)\}", _JS) for k in re.findall(r"(\w+)\s*:", blk)}
FORMAS = set(re.findall(r"^\s{2}(\w+):\s*\(c, v", open(os.path.join(SK, 'engine', 'components', 'iso.js'), encoding='utf-8').read(), re.M))
TRANS = {'rise', 'portal', 'slide', 'fade', 'zoom', 'whip', 'wipe', 'iris'}
INSETS = {'doc', 'stat', 'list', 'quote', 'image', 'link'}
LOOKS = {'ingenieria', 'editorial', 'noche', 'natural', 'tecno'}
PERS = {f[:-5] for f in os.listdir(os.path.join(SK, 'assets', 'personajes')) if f.endswith('.json')}


def norm(s):
    s = unicodedata.normalize('NFD', s.lower()); s = ''.join(ch for ch in s if unicodedata.category(ch) != 'Mn')
    return re.sub(r'[^a-z0-9ñ ]+', ' ', s)


def voz(p):  # lo que se dice: sin etiquetas y con la parte hablada de {voz|pantalla}
    return re.sub(r'\{([^|}]*)\|[^}]*\}', r'\1 \1', re.sub(r'\[[^\]]*\]', '', p))


def main(proj):
    E, A = [], []
    err = lambda m: E.append(m); avi = lambda m: A.append(m)
    try:
        spec = json.load(open(os.path.join(proj, 'spec.json'), encoding='utf-8'))
    except Exception as e:
        print('ERROR spec.json no es JSON válido:', e); sys.exit(1)
    paras = [x.strip() for x in open(os.path.join(proj, 'guion.txt'), encoding='utf-8').read().split('\n\n') if x.strip()]
    txt = [norm(voz(p)) for p in paras]
    S = spec.get('scenes', [])
    if not S: err('spec sin escenas')
    if spec.get('look') not in LOOKS: avi(f'elige un "look" ({", ".join(sorted(LOOKS))}) distinto al del video anterior')
    if len(paras) != len({s.get('p') for s in S if 'p' in s}): avi(f'{len(paras)} párrafos en el guion y {len({s.get("p") for s in S})} escenas con "p": cada párrafo debería tener su escena')

    def anclas(o, i, where):
        if isinstance(o, dict):
            for k, v in o.items():
                if (k == 'at' or k.endswith('At')) and isinstance(v, str):
                    q = norm(v.split('+')[0]).strip()
                    if q and q not in txt[i]: err(f'escena {where}: el ancla "{v}" no aparece en el párrafo {i}')
                else: anclas(v, i, where)
        elif isinstance(o, list):
            for x in o: anclas(x, i, where)

    def archivos(o, where):
        if isinstance(o, dict):
            for k, v in o.items():
                if k in ('img', 'avatar', 'codeFile') and isinstance(v, str) and not v.startswith(('http', 'data:')):
                    if not os.path.exists(os.path.join(proj, v)): err(f'escena {where}: no existe {v} (captúralo, descárgalo con icono.py o créalo)')
                elif k == 'shape' and v not in FORMAS: err(f'escena {where}: forma iso "{v}" no existe ({", ".join(sorted(FORMAS))})')
                elif k == 'char' and v not in PERS: err(f'escena {where}: personaje "{v}" no existe en assets/personajes (créalo y guárdalo)')
                else: archivos(v, where)
        elif isinstance(o, list):
            for x in o: archivos(x, where)

    ctas, prev_tr, iso_cubos, iso_total = 0, None, 0, 0
    for n, s in enumerate(S):
        t, i = s.get('type'), s.get('p')
        if t not in TIPOS: err(f'escena {n}: tipo "{t}" no existe (mira engine/components/CATALOGO.md)')
        if i is None or not (0 <= i < len(paras)): err(f'escena {n}: "p" {i} fuera del guion ({len(paras)} párrafos)'); continue
        anclas(s, i, n); archivos(s, n)
        tr = s.get('tr')
        if n and tr and tr not in TRANS: err(f'escena {n}: transición "{tr}" no existe')
        if n and tr and tr == prev_tr: avi(f'escena {n}: misma transición "{tr}" dos veces seguidas')
        prev_tr = tr
        if n >= 2 and S[n - 1].get('type') == t == S[n - 2].get('type'): avi(f'escena {n}: tres escenas "{t}" seguidas; alterna con otra cosa')
        for o in s.get('insets', []):
            if o.get('kind', 'doc') not in INSETS: err(f'escena {n}: inset "{o.get("kind")}" no existe')
            if o.get('kind') == 'stat' and not o.get('source'): avi(f'escena {n}: dato sin fuente')
        if t == 'stat' and not s.get('source'): avi(f'escena {n}: cifra sin fuente')
        ctas += len(s.get('ctas', []))
        if t == 'iso':
            for b in s.get('blocks', []): iso_total += 1; iso_cubos += not b.get('shape')
        if s.get('codeFile') and s.get('lines') and os.path.exists(os.path.join(proj, s['codeFile'])):
            nl = len(open(os.path.join(proj, s['codeFile']), encoding='utf-8').read().splitlines())
            if s['lines'][1] > nl: err(f'escena {n}: lines {s["lines"]} pero {s["codeFile"]} tiene {nl} líneas')
    if S and S[0].get('type') == 'hook' and not S[0].get('visual'): avi('la portada no tiene "visual" temático')
    if iso_total and iso_cubos == iso_total: avi('el isométrico usa solo cubos: pon "shape" con objetos del tema')
    if ctas > 2: avi(f'{ctas} CTA: máximo 2 (uno al inicio y otro al final)')
    if len(paras) >= 12 and not any(s.get('type') == 'roadmap' for s in S): avi('video largo sin escena "roadmap" (lo que vas a ver) al inicio')
    if any(s.get('type') == 'roadmap' for s in S) and not any(s.get('step') for s in S): avi('hay roadmap pero ninguna escena tiene "step"')
    for m in E: print('ERROR ', m)
    for m in A: print('AVISO ', m)
    print(f'{len(E)} errores, {len(A)} avisos · {len(S)} escenas · {len(paras)} párrafos')
    sys.exit(1 if E else 0)


if __name__ == '__main__':
    main(sys.argv[1])
