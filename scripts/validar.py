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
                elif k == 'pieza' and not os.path.exists(os.path.join(SK, 'assets', 'piezas', v + '.json')): err(f'escena {where}: pieza "{v}" no existe (bájala con scripts/pieza.py)')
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
    # huecos: segundos sin que aparezca nada nuevo en una escena (con words.json, aproximado por posición de la palabra)
    wj = os.path.join(proj, 'words.json')
    if os.path.exists(wj):
        PD = {q['i']: q['e'] - q['s'] for q in json.load(open(wj, encoding='utf-8')).get('paragraphs', [])}
        for n, s in enumerate(S):
            i = s.get('p'); dur = PD.get(i)
            if dur is None or i is None or not (0 <= i < len(paras)): continue
            ws = txt[i].split(); ts = [0.0, dur]
            def tiempos(o):
                if isinstance(o, dict):
                    for k, v in o.items():
                        if (k == 'at' or k.endswith('At')) and isinstance(v, str):
                            q = norm(v.split('+')[0]).split()
                            for j in range(len(ws)):
                                if ws[j:j + len(q)] == q: ts.append(dur * j / max(1, len(ws))); break
                        elif (k == 'at' or k == 't') and isinstance(v, (int, float)): ts.append(float(v))
                        else: tiempos(v)
                elif isinstance(o, list):
                    for x in o: tiempos(x)
            tiempos(s); ts = sorted(ts); gap = max(b - a for a, b in zip(ts, ts[1:]))
            if gap > 5 and s.get('type') not in ('terminal', 'code'): avi(f'escena {n} ({s.get("type")}): ~{gap:.0f} s sin nada nuevo; agrega un inset, un resaltado, un movimiento de cámara o divide la escena')
    # retención en los primeros 15 s
    if os.path.exists(wj):
        PP = {q['i']: q for q in json.load(open(wj, encoding='utf-8')).get('paragraphs', [])}
        if S and S[0].get('p') in PP and PP[S[0]['p']]['e'] - PP[S[0]['p']]['s'] > 8: avi('la portada dura más de 8 s: cumple la promesa del título en los primeros 3 s y pasa a la prueba')
        for n, s in enumerate(S):
            if s.get('type') == 'roadmap' and s.get('p') in PP:
                q = PP[s['p']]
                if q['e'] - q['s'] > 7: avi(f'escena {n}: el "en este video" dura {q["e"] - q["s"]:.0f} s; déjalo en ~6 s')
                if q['s'] > 15: avi(f'escena {n}: el "en este video" empieza en el segundo {q["s"]:.0f}; muévelo antes del 15 o quítalo')
        ev = 0
        for s in S:
            q = PP.get(s.get('p'))
            if not q or q['s'] >= 15: continue
            ev += 1; txt_p = txt[s['p']].split(); dur = q['e'] - q['s']
            def cuenta(o):
                global_ev = 0
                if isinstance(o, dict):
                    for k, v in o.items():
                        if (k == 'at' or k.endswith('At')) and isinstance(v, str): global_ev += 1
                        elif k == 't' and isinstance(v, (int, float)): global_ev += 1
                        else: global_ev += cuenta(v)
                elif isinstance(o, list):
                    for x in o: global_ev += cuenta(x)
                return global_ev
            ev += cuenta(s)
        if ev < 5: avi(f'solo {ev} cambios visuales en los primeros 15 s: agrega zoom, resaltados o datos cada 2-3 s')
    if S and S[0].get('type') == 'hook' and not S[0].get('visual'): avi('la portada no tiene "visual" temático')
    if iso_total and iso_cubos == iso_total: avi('el isométrico usa solo cubos: pon "shape" con objetos del tema')
    if ctas > 2: avi(f'{ctas} CTA: máximo 2 (uno al inicio y otro al final)')
    if len(paras) >= 12 and not any(s.get('type') == 'roadmap' for s in S): avi('video largo sin escena "roadmap" (lo que vas a ver) al inicio')
    if any(s.get('type') == 'roadmap' for s in S) and not any(s.get('step') for s in S): avi('hay roadmap pero ninguna escena tiene "step"')
    # --- creatividad: comparar con el historial y con las plantillas (son ejemplos, no moldes) ---
    try:
        sys.path.insert(0, os.path.join(SK, 'scripts')); from registrar import huella
        import difflib
        yo = huella(proj); H = json.load(open(os.path.join(SK, 'assets', 'historial.json'), encoding='utf-8')) if os.path.exists(os.path.join(SK, 'assets', 'historial.json')) else []
        H = [h for h in H if h['id'] != yo['id']]
        base = os.path.join(SK, 'templates', 'proyectos')
        tpl = [huella(os.path.join(base, d)) for d in sorted(os.listdir(base)) if os.path.exists(os.path.join(base, d, 'spec.json'))] if os.path.isdir(base) else []
        if os.path.abspath(proj).startswith(os.path.abspath(base)): tpl = []
        if not spec.get('idea'): avi('agrega "idea" al spec: la metáfora visual de ESTE video, en una frase (no la de un video anterior)')
        for h in H + tpl:
            r = difflib.SequenceMatcher(None, yo['tipos'], h['tipos']).ratio()
            if r >= .9 and h in tpl: err(f'copiaste la plantilla "{h["id"]}" ({int(r * 100)}% igual): las plantillas son ejemplos; inventa tu propia secuencia')
            elif r >= .7: avi(f'la secuencia de escenas se parece {int(r * 100)}% a "{h["id"]}": inventa otro orden u otras escenas')
        if H:
            u = H[-1]
            if yo['look'] == u['look']: avi(f'mismo look que el video anterior ({u["look"]}): elige otro')
            if yo['portada'] == u['portada']: avi(f'misma portada que el video anterior ({u["portada"]}): cambia layout o visual')
            if yo['art'] == u['art'] and len(H) >= 2 and H[-2]['art'] == u['art']: avi(f'tres videos seguidos con art "{u["art"]}": prueba el otro')
            usado = set()
            for h in H: usado |= set(h['tipos']) | set(h['personajes']) | set(h['formas']) | set(h['props'])
            nuevo = (set(yo['tipos']) | set(yo['personajes']) | set(yo['formas']) | set(yo['props'])) - usado
            if not nuevo: avi('nada nuevo respecto a videos anteriores: crea al menos un componente, forma, prop o personaje nuevo (y súbelo al motor)')
            else: print('NOVEDAD', ', '.join(sorted(nuevo)))
    except Exception as e:
        avi(f'no pude comparar con el historial ({e})')
    for m in E: print('ERROR ', m)
    for m in A: print('AVISO ', m)
    print(f'{len(E)} errores, {len(A)} avisos · {len(S)} escenas · {len(paras)} párrafos')
    sys.exit(1 if E else 0)


if __name__ == '__main__':
    main(sys.argv[1])
