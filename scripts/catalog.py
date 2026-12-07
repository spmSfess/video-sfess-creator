#!/usr/bin/env python3
"""Genera el DICCIONARIO de componentes (engine/components/CATALOGO.md) a partir de las fichas
/** @componente ... */ que hay al inicio de cada archivo de engine/components/ y de engine/core.js.

  python3 scripts/catalog.py          # regenera CATALOGO.md (build.py lo corre solo)
  python3 scripts/catalog.py --check  # avisa de componentes registrados en DRAW sin ficha

Ficha (cópiala al crear un componente nuevo):
/** @componente nombre
 *  @tipo escena | ayuda
 *  @que qué es y qué hace (una o dos frases)
 *  @cuando cuándo conviene usarlo
 *  @ejemplo {"type":"nombre", ...}   (o la llamada, si es ayuda)
 */
"""
import os, re, sys
SK = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); E = os.path.join(SK, 'engine'); CD = os.path.join(E, 'components')

def fichas():
    out = []
    files = [os.path.join(E, 'core.js')] + sorted(os.path.join(CD, f) for f in os.listdir(CD) if f.endswith('.js'))
    for p in files:
        s = open(p, encoding='utf-8').read()
        for m in re.finditer(r'/\*\*\s*@componente\s+(\S+)(.*?)\*/', s, re.S):
            d = {'nombre': m.group(1), 'archivo': os.path.relpath(p, SK)}
            for k, v in re.findall(r'@(tipo|que|cuando|ejemplo)\s+(.*?)(?=\n\s*\*\s*@|\n\s*\*/|\Z)', m.group(2), re.S):
                d[k] = re.sub(r'\s*\n\s*\*\s*', ' ', v).strip()
            out.append(d)
    return out, files

def main():
    F, files = fichas()
    if '--check' in sys.argv:
        reg = set()
        for p in files: reg |= set(re.findall(r'DRAW\.(\w+)\s*=', open(p, encoding='utf-8').read())); reg |= set(re.findall(r'(\w+): draw\w+', open(p, encoding='utf-8').read()))
        sin = sorted(reg - {f['nombre'] for f in F})
        print('sin ficha:', ', '.join(sin) if sin else 'ninguno'); return
    esc = [f for f in F if f.get('tipo') == 'escena']; ay = [f for f in F if f.get('tipo') != 'escena']
    L = ['# Diccionario de componentes', '',
         'Generado por `scripts/catalog.py` a partir de las fichas `@componente` de cada archivo. **No lo edites a mano**: edita la ficha y vuelve a correr el script (build.py lo hace solo).',
         '', 'Antes de crear algo nuevo, busca aquí: si ya existe, reutilízalo. Si creas un componente reutilizable, ponlo en `engine/components/`, con su ficha, y regístralo con `DRAW.nombre = …`.', '',
         '## Escenas (`"type"` en spec.json)', '', '| Componente | Qué es | Cuándo | Archivo |', '|---|---|---|---|']
    L += [f"| `{f['nombre']}` | {f.get('que', '')} | {f.get('cuando', '')} | `{f['archivo']}` |" for f in esc]
    L += ['', '## Ayudas para construir componentes', '', '| Función | Qué es | Cuándo | Archivo |', '|---|---|---|---|']
    L += [f"| `{f['nombre']}` | {f.get('que', '')} | {f.get('cuando', '')} | `{f['archivo']}` |" for f in ay]
    L += ['', '## Ejemplos', '']
    for f in F: L += [f"### {f['nombre']}", '', '```' + ('json' if f.get('ejemplo', '').startswith('{') else 'js'), f.get('ejemplo', ''), '```', '']
    open(os.path.join(CD, 'CATALOGO.md'), 'w', encoding='utf-8').write('\n'.join(L))
    print(f'CATALOGO.md: {len(esc)} escenas, {len(ay)} ayudas')

if __name__ == '__main__':
    main()
