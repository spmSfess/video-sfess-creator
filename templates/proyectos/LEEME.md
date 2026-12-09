# Plantillas de proyecto completas

Cada carpeta es un video real o de ejemplo con **guion.txt + spec.json** que pasan `scripts/validar.py`. Son **material de estudio, no moldes**: léelas para aprender cómo se escribe cada tipo de escena compleja y luego **inventa una secuencia nueva** para tu tema (otra metáfora, otro orden, algo que no exista todavía). El validador avisa si tu video se parece demasiado a una plantilla o a un video anterior.

| Plantilla | Formato | Estilo | Escenas que enseña |
|---|---|---|---|
| `tutorial-codigo/` | 16:9, ~8 min | look tecno, motion | portada iso, roadmap + pasos + CTA, capturas oficiales con QR (`insets` link), terminal, código real por archivo con notas, compare, stat, section, iso de capas, whiteboard, bullets, story con personajes |
| `explicacion-negocio/` | 16:9, 90 s | look editorial | portada con visual iso, story (personaje), iso con formas temáticas, código, panel de fechas (`insets` doc), terminal, laptop con captura |
| `historia-ciencia/` | 16:9, ~1.5 min | look natural, **acuarela** | portada full con story, roadmap con final tapado, personajes de época, pizarra, dato con fuente (`insets` stat), atardecer animado |
| `circuito-coche/` | 16:9, ~25 s | look noche | escena `circuit`: LiPo, variador (box), motor, regulador, Raspberry Pi Zero y servo reales; cables con corriente, rayo de pico, etiqueta 3,3 V, círculo a mano y zoom a la Pi |
| `noticia-vertical/` | 9:16, 45 s | look noche | portada top, CTA temprano, news con documento fuente, bullets, iso de pasos |

## Cómo se usa (también para una IA)
1. Crea la carpeta con `bash scripts/new_project.sh` (o a mano) y escribe desde cero, mirando estas plantillas solo como referencia de sintaxis.
2. Escribe `guion.txt` (un párrafo = una escena, con `[etiquetas]` de voz y `{lo que se dice|lo que se ve}`).
3. Ajusta `spec.json`: mismo número de escenas que párrafos; cada `"at"` debe ser una palabra de su párrafo.
4. Capturas e iconos: `node scripts/capture.js --url … --out caps/x.png --find nombre=css:…` y `python3 scripts/icono.py <proyecto> marca`.
5. `python3 scripts/validar.py <proyecto>` hasta tener 0 errores (y pocos avisos).
6. `bash scripts/video.sh <proyecto> borrador` → revisa `hoja.jpg` → `bash scripts/video.sh <proyecto> final`.

`tutorial-codigo` y `explicacion-negocio` necesitan sus capturas (`caps/`): vuelve a capturarlas con los comandos de arriba (no se suben al repo por tamaño).
