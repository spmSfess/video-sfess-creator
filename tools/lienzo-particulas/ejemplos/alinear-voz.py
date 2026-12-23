# Ejemplo: alinea words.json a la voz real por pausas (ffmpeg silencedetect). Uso: python3 alinear-voz.py voz.mp3 words.json
# words.json desde la voz real: cada tramo entre silencios (ffmpeg silencedetect) se empareja con un trozo del guion
# y las palabras se reparten dentro por sílabas (con peso extra en comas y puntos).
import json, re, subprocess, sys
audio, out = sys.argv[1], sys.argv[2]
CH = ['Tu IA sabe muchísimo...', 'pero no puede tocar nada de tu negocio.', 'Hasta que le das esto.', 'Se llama MCP: un estándar abierto, como un USB-C para la IA.',
 'Tu app le enseña sus botones: crear una venta, ver el inventario, editar tu página.', 'Y la IA decide cuál apretar.', 'Ya lo usan Claude, ChatGPT, VS Code y Cursor.',
 'Yo conecté Workenta y le pregunté:', '"¿qué se me está acabando?".', 'Revisó el inventario y me dejó la tarea de surtir.',
 'Pero el MCP son las manos. Lo que le falta es saber hacer: eso es una skill.', 'Una carpeta con un SKILL.md. Al inicio solo lee el nombre y la descripción;', 'lo demás lo abre cuando lo necesita.',
 'Y con MCP ya hay IAs que diseñan en Blender y lo mandan a una impresora 3D.', '¿Tú qué le conectarías? Comenta "MCP" y te digo cómo conectar el tuyo.']
SYL = {'MCP': 4, 'USB-C': 5, 'ChatGPT': 5, 'VS': 3, 'SKILL.md': 5, '3D': 2, 'IA': 2, 'IAs': 3, 'Workenta': 3, 'Claude': 1, 'Cursor': 2, 'Blender': 2, 'app': 1, 'skill': 1}
log = subprocess.run(['ffmpeg', '-hide_banner', '-i', audio, '-af', 'silencedetect=noise=-35dB:d=0.25', '-f', 'null', '-'], capture_output=True, text=True).stderr
ss = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', log)]; se = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', log)]
dur = float(re.findall(r'Duration: (\d+):(\d+):([\d.]+)', log)[0][2]) + 60 * float(re.findall(r'Duration: (\d+):(\d+):([\d.]+)', log)[0][1])
starts = [0.08] + se; ends = ss + [dur]
segs = [(a, b) for a, b in zip(starts, ends) if b - a > .3]
if len(segs) != len(CH): sys.exit(f'tramos {len(segs)} != trozos {len(CH)}: revisar a mano')
# micro pausas medidas a -30 dB dentro de tres tramos (31.24, 34.34 y 39.49 s): se parte el trozo ahí
SPLIT = {10: ('manos.', 31.24, 31.46), 11: ('SKILL.md.', 34.34, 34.57), 12: ('abre', 39.49, 39.74)}
pairs = []
for i, ((a, b), txt) in enumerate(zip(segs, CH)):
    if i in SPLIT:
        w, x0, x1 = SPLIT[i]; tk = txt.split(); j = tk.index(w) + 1; pairs += [((a, x0), ' '.join(tk[:j])), ((x1, b), ' '.join(tk[j:]))]
    else: pairs.append(((a, b), txt))
words = []
for (a, b), txt in pairs:
    toks = txt.split(); ws = []
    for tk in toks:
        k = re.sub(r'[¿?¡!,.:;…"]+$', '', tk.strip('"¿¡')); k2 = re.sub(r'[^\w\-.]', '', k)
        syl = SYL.get(k2) or max(1, len(re.findall(r'[aeiouáéíóúü]+', k.lower())))
        extra = 1.4 if re.search(r'[.?!…]"?\.?$', tk) else .7 if re.search(r'[,:;]$', tk) else 0
        ws.append((tk, syl, extra))
    tot = sum(s + e for _, s, e in ws); t = a; k = (b - a) / tot
    for tk, s, e in ws:
        d = s * k; words.append({'v': tk, 's': round(t, 3), 'e': round(t + d * .92, 3)}); t += d + e * k
json.dump({'words': words, 'duration': round(dur, 2)}, open(out, 'w'), ensure_ascii=False, indent=0)
print(len(words), 'palabras;', len(segs), 'tramos; dura', round(dur, 2))
