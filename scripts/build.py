#!/usr/bin/env python3
"""Arma la carpeta de render a partir de spec.json + words.json.

Uso: python3 build.py <proyecto>
  <proyecto>/spec.json   escenas (ver templates/spec-ejemplo.json)
  <proyecto>/words.json  salida de timing.py
Crea <proyecto>/render/ (engine.html, engine.js, fuentes, spec.js) y <proyecto>/events.json (para sfx.py).

Anclas de tiempo: cualquier clave "at" (o que termine en "At", o la lista "punch") acepta
  número  -> segundos desde el inicio de la escena
  "palabra" / "dos palabras" / "palabra#2" / "palabra+0.4" -> el segundo en que la voz dice eso (dentro de la escena)
"""
import json, shutil, os, re, shutil, sys, unicodedata
HERE = os.path.dirname(os.path.abspath(__file__)); SKILL = os.path.dirname(HERE)

def norm(s):
    s = unicodedata.normalize('NFD', s.lower()); s = ''.join(c for c in s if unicodedata.category(c) != 'Mn')
    return re.sub(r'[^a-z0-9ñ]+', '', s)

def hashf(n):
    import math
    s = math.sin(n * 127.1 + 311.7) * 43758.5453; return s - math.floor(s)

def type_dur(txt, cps):
    return sum((1 / cps) * (.55 + hashf(i * 3.7) * .9) * (1.4 if c == ' ' else 1) for i, c in enumerate(txt))

def main(proj):
    spec = json.load(open(os.path.join(proj, 'spec.json'), encoding='utf-8'))
    W = json.load(open(os.path.join(proj, 'words.json'), encoding='utf-8'))
    words, paras = W['words'], W['paragraphs']
    brand = json.load(open(os.path.join(SKILL, 'assets', 'marca.json'), encoding='utf-8'))
    brand.update(spec.get('brand', {}))
    fmt = spec.get('format', 'horizontal')
    w, h = (1080, 1920) if fmt == 'vertical' else (1920, 1080)
    scenes = spec['scenes']
    # código real: "codeFile": "repo/src/main.rs", "lines": [10, 32]  -> carga esas líneas tal cual
    for sc in scenes:
        if sc.get('type') == 'code' and sc.get('codeFile'):
            fp = os.path.join(proj, sc['codeFile']); src = open(fp, encoding='utf-8', errors='replace').read().split('\n')
            a0, a1 = sc.get('lines', [1, min(len(src), 40)])
            sc['code'] = '\n'.join(src[a0 - 1:a1]).replace('\t', '    '); sc['lineStart'] = a0
            sc.setdefault('file', os.path.basename(fp)); sc.setdefault('typed', False)
            if a1 - a0 > 30: print(f"AVISO: {sc['codeFile']} muestra {a1-a0+1} líneas; más de 30 no se leen en video", file=sys.stderr)
    # --- inicio de cada escena ---
    for i, sc in enumerate(scenes):
        if 'start' in sc: continue
        p = sc.get('p', i)
        sc['start'] = 0.0 if i == 0 else round(max(0, paras[p]['s'] - .12), 3)
    last_word = words[-1]['e'] if words else W['duration']
    outro = spec.get('outro', {}); outro.setdefault('dur', 8.0)
    if outro.get('img') and not outro['img'].startswith(('http', '../', 'data:')): outro['img'] = '../' + outro['img']
    outro['start'] = round(outro.get('start', last_word + outro.get('gap', .7)), 3)
    for i, sc in enumerate(scenes):
        sc['end'] = scenes[i + 1]['start'] if i + 1 < len(scenes) else outro['start']
        if sc['end'] - sc['start'] < 1.2: print(f"AVISO escena {i} dura {sc['end']-sc['start']:.2f}s", file=sys.stderr)
    # --- anclas ---
    def find(sc, q):
        m = re.match(r'^(.*?)(?:#(\d+))?([+-]\d+(?:\.\d+)?)?$', q.strip())
        phrase, occ, off = m.group(1), int(m.group(2) or 1), float(m.group(3) or 0)
        toks = [norm(x) for x in phrase.split() if norm(x)]
        ws = [x for x in words if sc['start'] - .3 <= x['s'] < sc['end']]
        vw = []  # expandir palabras de voz
        for x in ws:
            for v in x['v'].split():
                if norm(v): vw.append((norm(v), x['s']))
        hits = 0
        for k in range(len(vw)):
            if [v for v, _ in vw[k:k + len(toks)]] == toks:
                hits += 1
                if hits == occ: return round(vw[k][1] - sc['start'] + off, 3)
        # tolerante: prefijo
        for k in range(len(vw)):
            if vw[k][0].startswith(toks[0][:5]): return round(vw[k][1] - sc['start'] + off, 3)
        print(f"AVISO: no encontré '{q}' en la escena {scenes.index(sc)} ({sc.get('type')}); uso 0.5 s", file=sys.stderr)
        return .5
    def resolve(sc, o):
        if isinstance(o, dict):
            for k in list(o.keys()):
                v = o[k]
                if k == 'at':  # una lista en 'at' no es tiempo (en la escena ide es [línea, columna])
                    if isinstance(v, str): o['t'] = find(sc, v)
                    elif isinstance(v, (int, float)): o['t'] = v
                elif k.endswith('At') and isinstance(v, str): o[k] = find(sc, v)
                elif k == 'punch': o[k] = [find(sc, x) if isinstance(x, str) else x for x in v]
                else: resolve(sc, v)
        elif isinstance(o, list):
            for x in o: resolve(sc, x)
    # personajes guardados: {"kind":"person","char":"duena-negocio"} toma su aspecto de assets/personajes/<char>.json
    chars_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'assets', 'personajes')
    def use_chars(o):
        if isinstance(o, dict):
            if o.get('char'):
                f = os.path.join(chars_dir, o['char'] + '.json')
                if os.path.exists(f): base = json.load(open(f, encoding='utf-8')); base.pop('nombre', None); base.pop('descripcion', None); o.update({**base, **o})
                else: print(f"AVISO: personaje '{o['char']}' no existe en assets/personajes", file=sys.stderr)
            for v in o.values(): use_chars(v)
        elif isinstance(o, list):
            for x in o: use_chars(x)
    use_chars(scenes)
    for sc in scenes: resolve(sc, sc)
    # --- piezas reales de circuitos (assets/piezas): tamaño, imagen y pines por nombre o descripción ---
    PZ = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'assets', 'piezas')
    def pnorm(x):
        x = str(x).lower().replace('3.3v', '3v3').replace('3,3v', '3v3').replace('ground', 'gnd').replace('power', '')
        x = re.sub(r'gpio\s*(\d+)', r'bcm\1', x); return re.sub(r'[^a-z0-9+\-]', '', x)
    def find_pin(part, q):
        if part.get('kind') == 'box':
            v = (part.get('pins') or {}).get(q); return v and {'part': part['id'], 'px': v[0], 'py': v[1]}
        pins = part.get('_pins', {}); nq = pnorm(q)
        for k, v in pins.items():
            if k == q or pnorm(k) == nq: return {'part': part['id'], 'px': v[0], 'py': v[1]}
        for k, v in pins.items():
            d = pnorm(v[2]) if len(v) > 2 else ''
            if d and (d == nq or d.startswith(nq) or re.match(re.escape(nq) + r'(?![0-9])', d)): return {'part': part['id'], 'px': v[0], 'py': v[1]}
        return None
    for i, sc in enumerate(scenes):
        if sc.get('type') != 'circuit': continue
        P = {}
        for part in sc.get('parts', []):
            P[part['id']] = part
            if part.get('pieza'):
                f = os.path.join(PZ, part['pieza'] + '.json')
                if not os.path.exists(f): print(f"AVISO: pieza '{part['pieza']}' no existe; bájala con scripts/pieza.py", file=sys.stderr); continue
                m = json.load(open(f, encoding='utf-8')); part['aspect'] = m['aspect']; part['_pins'] = m['pins']
                os.makedirs(os.path.join(proj, 'render', 'piezas'), exist_ok=True); shutil.copy(os.path.join(PZ, part['pieza'] + '.svg'), os.path.join(proj, 'render', 'piezas', part['pieza'] + '.svg'))
                part['img'] = '../render/piezas/' + part['pieza'] + '.svg'
        def ref(r):
            if not r or ':' not in r: return None
            pid, q = r.split(':', 1); part = P.get(pid)
            out = find_pin(part, q) if part else None
            if not out: print(f"AVISO: escena {i}: no encontré el pin '{r}'", file=sys.stderr)
            return out
        for wr in sc.get('wires', []): wr['_from'] = ref(wr.get('from')); wr['_to'] = ref(wr.get('to'))
        for l in sc.get('labels', []):
            if ':' in str(l.get('to', '')): l['_to'] = ref(l['to'])
        for m in sc.get('marks', []):
            if ':' in str(m.get('on', '')): m['_on'] = ref(m['on'])
        for k in sc.get('cam', []):
            if ':' in str(k.get('focus') or ''): k['focusPin'] = ref(k['focus']); k['focus'] = None
        for part in sc.get('parts', []): part.pop('_pins', None)
    # sin etiquetas pequeñas encima de los títulos (salvo miniatura o si el spec pide "kickers": true)
    if not spec.get('kickers'):
        for sc in scenes:
            if sc.get('type') != 'thumbnail': sc.pop('kicker', None)
    # --- capturas: rutas y objetivos ---
    rd = os.path.join(proj, 'render'); os.makedirs(rd, exist_ok=True)
    for sc in scenes:
        for key in ('img', 'avatar'):
            if sc.get(key) and not sc[key].startswith(('http', '../', 'data:')):
                meta = os.path.splitext(os.path.join(proj, sc[key]))[0] + '.json'
                if key == 'img' and os.path.exists(meta):
                    M = json.load(open(meta)); sc.setdefault('targets', {}); sc['targets'] = {**M.get('targets', {}), **sc['targets']}
                    sc.setdefault('dsf', M.get('dsf', 2)); sc.setdefault('vw', M.get('vw')); sc.setdefault('url', M.get('url_display'))
                sc[key] = '../' + sc[key]
    # imágenes anidadas (insets, ctas, roadmap, logos de story, visual de portada): rutas relativas al render
    def fix_img(o, top=False):
        if isinstance(o, dict):
            for k, v in o.items():
                if k == 'img' and isinstance(v, str) and not top and not v.startswith(('http', '../', 'data:')): o[k] = '../' + v
                elif not (top and k in ('img', 'avatar')): fix_img(v)
        elif isinstance(o, list):
            for x in o: fix_img(x)
    for sc in scenes: fix_img(sc, top=True)
    # --- QR ---
    import qrcode
    q = qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_M, border=0); q.add_data(brand.get('qr_url') or 'https://' + brand['url']); q.make(fit=True)
    qr = [[1 if v else 0 for v in row] for row in q.get_matrix()]
    # QR para cualquier enlace en escenas o paneles: {"qr":"https://nodejs.org"} -> matriz en "qrm"
    def add_qr(o):
        if isinstance(o, dict):
            if isinstance(o.get('qr'), str):
                qq = qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_M, border=0); qq.add_data(o['qr']); qq.make(fit=True)
                o['qrm'] = [[1 if v else 0 for v in row] for row in qq.get_matrix()]
            for v in o.values(): add_qr(v)
        elif isinstance(o, list):
            for x in o: add_qr(x)
    add_qr(scenes)
    # --- subtítulos: grupos cortos que respetan pausas y puntuación ---
    maxc = 22 if fmt == 'vertical' else 38
    subs = []; cur = []
    def flush():
        if cur: subs.append({'s': cur[0]['s'], 'e': cur[-1]['e'] + .12, 'words': [{'w': x['w'], 's': x['s'], 'e': x['e']} for x in cur]}); cur.clear()
    for i, x in enumerate(words):
        nxt = words[i + 1] if i + 1 < len(words) else None
        if cur and (len(' '.join(c['w'] for c in cur + [x])) > maxc or x['p'] != cur[-1]['p']): flush()
        cur.append(x)
        gap = (nxt['s'] - x['e']) if nxt else 9
        if x['w'].endswith(('.', '?', '!', '…')) or gap > .3 or (x['w'].endswith((',', ';', ':')) and len(cur) >= 3): flush()
    flush()
    for i in range(len(subs) - 1): subs[i]['e'] = min(subs[i]['e'] + .25, subs[i + 1]['s'])
    for g in subs:  # limpia marcas de énfasis
        for x in g['words']: x['w'] = re.sub(r'[*~^]', '', x['w'])
    # --- eventos para el sonido ---
    ev = {'duration': round(outro['start'] + outro['dur'], 3), 'outro': outro['start'], 'outroKind': outro.get('kind', 'sfess'), 'transitions': [s['start'] for s in scenes[1:]], 'typing': [], 'pops': [], 'impacts': []}
    for sc in scenes:
        S0 = sc['start']
        for p in sc.get('punch', []): ev['impacts'].append(S0 + p)
        if sc['type'] == 'terminal':
            tt = 0
            for l in sc.get('lines', []):
                if 'cmd' in l:
                    st = l.get('t', tt + .35); d = type_dur(l['cmd'], l.get('cps', 17)); ev['typing'].append([S0 + st, S0 + st + d, l.get('cps', 17)]); tt = st + d + .15
                else: st = l.get('t', tt + .18); tt = st + .07 * len(str(l['out']).split('\n'))
        if sc['type'] == 'code' and sc.get('typed', True) is not False:
            st = sc.get('typeAt', .4); ev['typing'].append([S0 + st, S0 + st + type_dur(sc.get('code', ''), sc.get('cps', 28)), sc.get('cps', 28)])
        if sc['type'] == 'ide':  # editor tipo VS Code: teclas de terminal y de edición, clics, guardados y notas
            for l in sc.get('term', []):
                if 'cmd' in l: c = l.get('cps', 18); ev['typing'].append([S0 + l['t'], S0 + l['t'] + len(l['cmd']) / c, c])
            for d in sc.get('docs', {}).values():
                for o in d.get('ops', []):
                    if o.get('paste'): ev['typing'].append([S0 + o['t'], S0 + o['t'] + .02, 60]); continue
                    t1 = o['t'] + (o.get('selD', .55) if 'sel' in o else 0) + o.get('wait', 0); c = o.get('cps', 26)
                    ev['typing'].append([S0 + t1, S0 + t1 + len(o.get('text', '')) / c, c])
            for n in sc.get('newfile', []): c = n.get('cps', 10); ev['typing'].append([S0 + n['t0'] + .25, S0 + n['t0'] + .25 + len(n['name']) / c, c])
            for m in sc.get('mouse', []):
                if m.get('click'): ev['typing'].append([S0 + m['t'], S0 + m['t'] + .01, 100])
            for sv in sc.get('saves', []): ev['typing'].append([S0 + sv['t'], S0 + sv['t'] + .01, 100])
            for n in sc.get('notes', []): ev['pops'].append(S0 + n['t'] + .25)
        for ty in sc.get('typing', []):
            ev['typing'].append([S0 + ty['t'], S0 + ty['t'] + type_dur(ty['text'], ty.get('cps', 14)), ty.get('cps', 14)])
        for hl in (sc.get('highlight') if isinstance(sc.get('highlight'), list) else []): ev['pops'].append(S0 + hl.get('t', 0))
        for it in sc.get('items', []):
            if isinstance(it, dict) and 't' in it: ev['pops'].append(S0 + it['t'])
        if sc.get('stamp'): ev['impacts'].append(S0 + sc.get('stampAt', 1.6) + .3)
    json.dump(ev, open(os.path.join(proj, 'events.json'), 'w'), indent=1)
    # --- salida ---
    out = {'w': w, 'h': h, 'fps': spec.get('fps', 30), 'theme': spec.get('theme'), 'bg': spec.get('bg', '2d'),
           'style': spec.get('style', 'educativo'), 'subStyle': spec.get('subStyle'), 'codeBg': spec.get('codeBg', 'aurora'), 'look': spec.get('look', 'ingenieria'), 'art': spec.get('art', 'motion'), 'paperPalette': spec.get('paperPalette'), 'progress': spec.get('progress', fmt == 'vertical'), 'watermark': spec.get('watermark', True),
           'brand': brand, 'qr': qr, 'scenes': scenes, 'subs': subs if spec.get('subs', True) else [], 'outro': outro,
           'duration': ev['duration'], 'poster': spec.get('poster', 1.2)}
    open(os.path.join(rd, 'spec.js'), 'w', encoding='utf-8').write('window.SPEC=' + json.dumps(out, ensure_ascii=False) + ';')
    # motor: núcleo + TODOS los componentes de engine/components (catálogo reutilizable) + orquestador
    E = os.path.join(SKILL, 'engine')
    for f in ('core.js', 'main.js'): shutil.copy(os.path.join(E, f), rd)
    for d in ('components', 'fonts'):
        if os.path.exists(os.path.join(rd, d)): shutil.rmtree(os.path.join(rd, d))
        shutil.copytree(os.path.join(E, d), os.path.join(rd, d))
    comps = sorted(f for f in os.listdir(os.path.join(E, 'components')) if f.endswith('.js'))
    html = open(os.path.join(E, 'engine.html'), encoding='utf-8').read().replace('<!--COMPONENTS-->', '\n'.join(f'<script src="components/{f}"></script>' for f in comps))
    open(os.path.join(rd, 'engine.html'), 'w', encoding='utf-8').write(html)
    # --- diccionario de componentes siempre al día ---
    try:
        import subprocess; subprocess.run([sys.executable, os.path.join(HERE, 'catalog.py')], capture_output=True)
    except Exception: pass
    # --- línea de tiempo legible ---
    print(f"{w}x{h} · {len(scenes)} escenas · cierre en {outro['start']:.2f}s · total {ev['duration']:.2f}s · {'TIEMPOS ESTIMADOS' if W.get('estimated') else 'tiempos exactos'}")
    for i, sc in enumerate(scenes):
        print(f"  {i:2d} {sc['start']:6.2f}-{sc['end']:6.2f}  {sc['type']:9s} {sc.get('tr', '') or '':6s} {(sc.get('title') or sc.get('headline') or sc.get('repo') or sc.get('url') or '')[:60]}")

if __name__ == '__main__':
    main(sys.argv[1])
