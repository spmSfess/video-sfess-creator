# Artículo para la web (solo si la persona lo pide)

Además del video, se puede entregar un **artículo** sobre el mismo tema para subirlo a sfess.com. No es la transcripción: explica **más a fondo y con ejemplos** lo que el video solo alcanza a mencionar.

## Archivos que se entregan (en `$P/articulo/`)
- `articulo.md`: Markdown con encabezados, bloques de código e imágenes (para webs que aceptan Markdown).
- `articulo.txt`: el mismo texto plano, sin marcas, para copiar y pegar en cualquier editor.
- `img/*.jpg`: 3–6 cuadros del video que sirven de ilustración (capturas, isométrico, código). Se sacan así: `ffmpeg -ss SEG -i $P/video.mp4 -frames:v 1 -q:v 3 $P/articulo/img/nombre.jpg`. Elígelos en la hoja de contactos.

## Estructura
1. **Bloque SEO** (arriba, en un comentario o una sección aparte): título SEO de ≤ 60 caracteres, meta descripción de ≤ 155, slug, 5 palabras clave.
2. **Título (H1)** con beneficio claro.
3. **Entrada** de 2–3 frases: el gancho del video en texto y lo que el lector va a aprender.
4. `[VIDEO]`: marcador donde se inserta el video.
5. **Secciones (H2)** siguiendo las escenas del video, pero con más detalle:
   - qué es y para qué sirve, en lenguaje simple;
   - cómo funciona por dentro (la explicación del isométrico, en pasos numerados);
   - **ejemplos completos que se puedan copiar**: código entero y comandos con su salida (marca la salida ilustrativa);
   - errores comunes y cómo evitarlos;
   - comparación o alternativas, si aplica.
6. **Resumen** en 3–5 viñetas.
7. **Preguntas frecuentes** (2–4, ayudan al SEO).
8. **Fuentes** con enlaces y fecha de consulta.
9. **Cierre**: "Mira el video completo y más contenido en sfess.com".

## Reglas
- 900–1 800 palabras, español claro, párrafos de 2–4 líneas.
- Todo dato con fuente; el código debe ser correcto y ejecutable (pruébalo en la terminal cuando se pueda).
- Si el código viene de un repo, respeta su licencia y cita el archivo y las líneas.
- Nada de relleno: cada sección debe aportar algo que el video no alcanzó a explicar.
