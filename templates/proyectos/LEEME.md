# Plantillas de proyecto completas

Cada carpeta es un video real o de ejemplo con **guion.txt + spec.json** que ya pasan `scripts/validar.py`. Copia la que más se parezca, cambia el texto y las anclas, y valida.

| Plantilla | Formato | Estilo | Escenas que enseña |
|---|---|---|---|
| `tutorial-codigo/` | 16:9, ~8 min | look tecno, motion | portada iso, roadmap + pasos + CTA, capturas oficiales con QR (`insets` link), terminal, código real por archivo con notas, compare, stat, section, iso de capas, whiteboard, bullets, story con personajes |
| `explicacion-negocio/` | 16:9, 90 s | look editorial | portada con visual iso, story (personaje), iso con formas temáticas, código, panel de fechas (`insets` doc), terminal, laptop con captura |
| `historia-ciencia/` | 16:9, ~1.5 min | look natural, **acuarela** | portada full con story, roadmap con final tapado, personajes de época, pizarra, dato con fuente (`insets` stat), atardecer animado |
| `noticia-vertical/` | 9:16, 45 s | look noche | portada top, CTA temprano, news con documento fuente, bullets, iso de pasos |

## Cómo se usa (también para una IA)
1. `cp -r templates/proyectos/<plantilla> ~/videos/<fecha>-<tema>`
2. Reescribe `guion.txt` (un párrafo = una escena, con `[etiquetas]` de voz y `{lo que se dice|lo que se ve}`).
3. Ajusta `spec.json`: mismo número de escenas que párrafos; cada `"at"` debe ser una palabra de su párrafo.
4. Capturas e iconos: `node scripts/capture.js --url … --out caps/x.png --find nombre=css:…` y `python3 scripts/icono.py <proyecto> marca`.
5. `python3 scripts/validar.py <proyecto>` hasta tener 0 errores (y pocos avisos).
6. `bash scripts/video.sh <proyecto> borrador` → revisa `hoja.jpg` → `bash scripts/video.sh <proyecto> final`.

`tutorial-codigo` y `explicacion-negocio` necesitan sus capturas (`caps/`): vuelve a capturarlas con los comandos de arriba (no se suben al repo por tamaño).
