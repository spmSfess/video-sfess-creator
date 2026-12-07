# Historias con inmersión (escenas ilustradas `story`)

Cuando el video cuenta una historia o enseña algo que tiene un origen humano (un descubrimiento, un invento, un error famoso, un experimento), **no lo resumas: recréalo**. En vez de "Einstein demostró que…", lleva al espectador al momento: dónde estaba, qué hacía, qué vio, qué pensó y qué pasó después. Se ilustra con la escena `story`: recortes de papel sobre acuarela, con personajes, lugares y objetos dibujados.

## 1. Investiga la escena real (obligatorio)
Antes de escribir, busca en fuentes confiables (biografías, archivos, artículos de historia de la ciencia, papers originales):
- **Lugar y fecha** exactos ("Berna, Suiza, 1907").
- **Qué hacía la persona** ese día o en esa etapa (trabajo, edad, situación).
- **El detonante**: qué vio, leyó o imaginó.
- **Citas documentadas**: solo frases que la persona dijo o escribió, con fuente. Si no hay cita, no inventes diálogo: narra en tercera persona.
- **Qué pasó después**: la consecuencia real y su fecha.

Si un detalle no se puede confirmar, no lo pongas, o dilo claramente ("según su propio relato…", "se cuenta que…"). Las fuentes van en la descripción del video.

Ejemplo verificado: en 1907, Einstein trabajaba en la oficina de patentes de Berna. Allí se le ocurrió que una persona en caída libre no sentiría su propio peso, y años después lo llamó "el pensamiento más feliz de mi vida". Esa idea fue el punto de partida de la relatividad general (1915).

## 2. Estructura de la escena (30–60 s por historia)
1. **Ambientación** (5–8 s): rótulo de lugar y fecha (`caption`), el sitio (`window`, `desk`, `city`, `clocktower`…) y la persona haciendo lo que hacía (`person` con `pose`).
2. **Tensión** (5–10 s): el problema de su época o lo que no cuadraba (`bubble` con la duda, `note` con la idea).
3. **El momento** (5–10 s): la ocurrencia o el experimento, con movimiento (`move`) y acercamiento de cámara (`cam`).
4. **La consecuencia** (5–10 s): qué cambió, con la cita documentada en un `caption` o con el salto a la explicación (`whiteboard`, `iso`, `clocks`, `globe`…).

## 3. Cómo se escribe en la voz
- Presente narrativo, frases cortas, detalles concretos: "Berna, mil novecientos siete. Un empleado de veintiocho años revisa inventos ajenos… pero su cabeza está en otra parte."
- Primero se muestra a la persona, y su nombre se dice después (genera curiosidad).
- Cada detalle de la voz tiene su elemento en pantalla, anclado con `"at"`.

## 4. Guía visual
- Paletas: `sepia` (historia, siglos XIX–XX), `noche` (espacio, misterio), `cielo` (aire libre, ciencia actual).
- 4 a 8 elementos por escena, con profundidad (`depth`: fondo 0.1–0.3, persona 0.5–0.6, primer plano 0.7–0.9).
- Los personajes son ilustraciones genéricas recortadas. Para una figura histórica, usa rasgos simples que la sugieran (peinado, bigote, ropa de época), nunca una copia de una foto real. No uses personas vivas ni marcas sin permiso.
- Los objetos entran como títeres de papel cuando la voz los nombra, y la cámara se acerca al momento clave.
- Si falta un objeto, créalo como nuevo `PROPS.nombre` en `paper.js`, con el mismo estilo `cut()`, y agrégalo a la ficha.
