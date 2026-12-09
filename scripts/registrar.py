#!/usr/bin/env python3
"""Registra un video terminado en assets/historial.json (memoria de la máquina para no repetirse).

  python3 registrar.py <proyecto>        (lo llama make_video.sh final)
  python3 registrar.py --huella <proyecto>   -> imprime la huella sin guardar

Huella: formato, look, arte, portada, secuencia de tipos de escena y transiciones, personajes, formas iso, props y la "idea".
Sin datos personales: solo el nombre de la carpeta, el título de la portada y la estructura.
"""
import json, os, re, sys, datetime

SK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HIST = os.path.join(SK, 'assets', 'historial.json')


def huella(proj):
    sp = json.load(open(os.path.join(proj, 'spec.json'), encoding='utf-8')); S = sp.get('scenes', [])
    chars, shapes, props = set(), set(), set()
    def walk(o):
        if isinstance(o, dict):
            if o.get('char'): chars.add(o['char'])
            if o.get('shape'): shapes.add(o['shape'])
            if o.get('pieza'): shapes.add('pieza:' + o['pieza'])
            if o.get('kind') and o.get('kind') != 'person' and ('x' in o or 'y' in o): props.add(o['kind'])
            for v in o.values(): walk(v)
        elif isinstance(o, list):
            for x in o: walk(x)
    walk(S)
    h0 = S[0] if S else {}
    return {'id': os.path.basename(os.path.abspath(proj)), 'fecha': (os.path.basename(os.path.abspath(proj))[:10] if re.match(r'\d{4}-\d\d-\d\d', os.path.basename(os.path.abspath(proj))) else datetime.date.today().isoformat()),
            'titulo': re.sub(r'[*~^]', '', h0.get('title', '')), 'idea': sp.get('idea', ''),
            'format': sp.get('format', 'horizontal'), 'look': sp.get('look', 'ingenieria'), 'art': sp.get('art', 'motion'),
            'portada': f"{h0.get('type')}:{h0.get('layout', '')}:{(h0.get('visual') or {}).get('type', '')}",
            'tipos': [s.get('type') for s in S], 'trans': [s.get('tr', '') for s in S[1:]],
            'personajes': sorted(chars), 'formas': sorted(shapes), 'props': sorted(props)}


def main():
    a = sys.argv[1:]
    if a and a[0] == '--huella': print(json.dumps(huella(a[1]), ensure_ascii=False, indent=1)); return
    h = huella(a[0]); H = json.load(open(HIST, encoding='utf-8')) if os.path.exists(HIST) else []
    H = [x for x in H if x['id'] != h['id']] + [h]
    json.dump(H, open(HIST, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(f"historial: {len(H)} videos (registrado {h['id']})")


if __name__ == '__main__':
    main()
