---
name: "sfess-video-studio"
description: "Úsala siempre que haya que crear un video MP4, de cualquier tipo y tema: explicar un concepto, contar una noticia, mostrar un repo, app o web, enseñar código, tutoriales, demos o publicidad de producto. Es una máquina de videos con un diccionario de componentes reutilizables: navegador, teléfono, laptop y monitor realistas con capturas reales; cámara que sigue cada letra y cada clic; pizarra a mano; isométrico 3D; código real con notas; terminal; escenario 3D en perspectiva para demos; shaders detrás de pantallas; voz realista con ElevenLabs; subtítulos palabra por palabra y cierre con el logo SFESS pintado en ASCII y QR a sfess.com. Si se pide, también escribe el artículo para la web."
---

# SFESS Video Studio — máquina de videos

**Esta skill sirve para una sola cosa: crear videos MP4, de cualquier tipo**, desde la idea hasta el MP4 entregado.
Funciona como una máquina: un **motor** (`engine/`) que dibuja cada cuadro como función pura del tiempo, un **diccionario de componentes reutilizables** (`engine/components/`) y **scripts** que llevan del guion al MP4. Lo que ya existe no se vuelve a hacer: se reutiliza.

## Regla de oro: el diccionario de componentes
1. **Antes de diseñar cualquier escena, lee `engine/components/CATALOGO.md`.** Es el diccionario: qué hace cada componente, cuándo usarlo y un ejemplo listo para copiar. Si algo ya existe, úsalo tal cual o con sus parámetros. No lo reescribas: no gastes trabajo en rehacer lo que ya está.
2. **Si el video necesita algo nuevo y reutilizable** (otro aparato, un tipo de gráfica, una escena), créalo como componente:
   - un archivo en `engine/components/` (o una entrada en `DEVICES` de `devices.js`, si es un aparato), que dibuje en función de `t` y se registre con `DRAW.nombre = funcion`;
   - con su **ficha** `@componente` al inicio del archivo (formato en `scripts/catalog.py`);
   - y regenera el diccionario con `python3 $SK/scripts/catalog.py` (`build.py` también lo hace solo); `--check` avisa si a algún componente le falta ficha.
3. **Guarda el avance en el repositorio** de la skill (abajo, "Repositorio") para que el componente nuevo no se pierda y quede disponible para otros videos y otras personas.

Usa las ayudas del núcleo en vez de reinventarlas: `richText`, `pill` (etiqueta técnica), `springCam` (cámara con resorte), `stage3d` (escenario 3D), `background`, `techSheet`, `dimension`, `browserBar`.

## Estilo visual (obligatorio)
Profesional, con inspiración de **ingeniería**:
- **Tipografía:** Instrument Sans para titulares y texto (tracking cerrado); Geist Mono en mayúsculas espaciadas para etiquetas técnicas; JetBrains Mono para código. Plumón solo en la pizarra.
- **Elementos:** líneas finas, cotas, reglas graduadas, índices `001 / …`, anotaciones con línea guía y cuadrícula técnica.
- **Nada de** badges o pastillas, emojis, puntos o cursores parpadeantes, partículas decorativas, sellos rotados ni marcadores fosforescentes.
- **Fondos:** el **shader va solo detrás de pantallas** (navegador, teléfono, laptop, monitor, terminal, código). Isométricos, pizarra, diagramas y títulos van sobre fondo limpio (cuadrícula técnica o liso), para que se vea bien lo que se explica.

## Dos tipos de animación (`"art"` en el spec)
- `"art": "motion"` (por defecto): motion graphics limpios — portada temática, isométrico, paneles, transiciones portal/rise/slide.
- `"art": "acuarela"`: todo el video se ve dibujado — fondo de acuarela con grano de papel en cada escena (menos dentro de pantallas), contorno a lápiz en el isométrico y escenas `story` de recortes. Paleta del papel con `"paperPalette"` (sepia, noche, cielo). Úsalo en historias, ciencia, biografías y cualquier tema donde lo humano importe.
Elige uno en el plan y alterna entre videos.

## Personajes guardados (`assets/personajes/`)
Hay una biblioteca de personajes (dueña de negocio, dev joven, cafetera, señor cliente, emprendedora…). Úsalos con `{"kind":"person","char":"<nombre>","pose":…}`.
- **No repitas siempre el mismo:** elige el que encaje con la historia y, si ninguno encaja, **crea uno nuevo** y guárdalo como `assets/personajes/<nombre>.json` (con `descripcion`) y súbelo.
- Aspecto disponible: ropa (`outfit`: suit, shirt, hoodie, apron, blouse, sweater), peinado (`hair`: short, bun, long, ponytail, curly, wild, buzz, bald), colores de piel, pelo, ojos y ropa, `glasses`, `beard`, `mustache`, `earrings`. Poses: stand, sit, write, think, point, wave, present, walk, fall. `talk: true` mueve la boca; `flip: true` lo voltea.
- El pelo nunca tapa la cara: la parte de atrás va detrás de la cabeza y el fleco queda arriba de las cejas. Revisa la hoja de contactos de cerca: ojos, cejas y boca deben verse.

## Iconos solo oficiales
Logos e iconos de marcas: siempre los oficiales con `scripts/icono.py` (Simple Icons o `assets/logos/`, p. ej. `aws-logo`) o el press kit de la marca; cada logo oficial nuevo se guarda en `assets/logos/` con su fuente. Nunca dibujados ni recreados con IA. Ver `references/iconos.md`.

## Inicio que retiene: promesa, CTA y "lo que vas a ver"
Estructura de los primeros 15 s (estilo de los grandes canales):
1. **Gancho (0–3 s):** la promesa o el problema, con el visual temático.
2. **CTA temprano:** `"ctas"` en la escena 0 o 1 con una razón para quedarse ("Quédate al final: te regalo la skill"). Máximo 2 CTA por video (uno al inicio y otro antes del cierre).
3. **Roadmap (3–12 s):** escena `roadmap` "En este video" con los pasos numerados que suben uno a uno; el último puede ir tapado (`"tease": true`) para dejar la intriga del final.
4. **Cada parte** lleva `"step": n` y aparece arriba "Paso n de N · título". Al empezar cada paso, la voz lo anuncia ("Paso dos: …").
5. **Cumple la promesa** al final, antes del cierre: lo que se prometió en el CTA tiene que aparecer.

## Estilo de las partes de plan y explicación
Cuando el video explica el plan, qué se va a construir, qué incluye un sistema o un resumen (no los componentes técnicos), usa la escena `bento`: fondo blanco, tarjetas color hueso con esquinas muy redondeadas, titular en dos tonos (`head` en negro + `rest` en gris), botón de flecha y una mini interfaz por tarjeta (`list` con estados de color, `chat`, `bars`, `plan`, `calendar`, `browser`, `phone`, `checks`, `steps`, `stat`, `icon`) con acento verde menta. El "En este video" (`roadmap`) usa este mismo estilo por defecto. Texto corto, una idea por tarjeta, tarjetas que entran al nombrarse.

## Retención: los primeros 15 segundos (obligatorio)
La gente decide en los primeros segundos; ahí se pierde la mitad. Reglas:
1. **0–3 s: cumple la promesa del título ya.** Muestra el resultado (la app funcionando, el coche moviéndose, el plan de $0 en la página oficial), no un logo ni un saludo. La primera frase repite la promesa con otras palabras y algo concreto en juego.
2. **Primer cambio visual antes de 1,5 s** y algo nuevo cada 2–3 s durante los primeros 15 s (resaltado, zoom, dato, pieza que entra).
3. **3–15 s: prueba + razón para quedarse.** Un dato o captura real que confirme la promesa y un ciclo abierto ("al final, lo que pasa si…").
4. **"En este video" corto:** máximo ~6 s, y solo después de haber mostrado la promesa. En videos de menos de 3 min puede ir como CTA superpuesto en vez de escena.
5. Nada de intros lentas, fundidos largos ni pantallas de título sin movimiento.
`validar.py` avisa si la portada dura más de 8 s, si el roadmap dura más de 7 s o empieza después del segundo 15, y si hay menos de 5 cambios visuales en los primeros 15 s.

## Miniatura y título (para "Sugeridos")
Sigue `references/miniaturas.md`: un solo punto focal grande, 1–3 palabras que **complementen** el título sin repetirlo, fondo limpio, legible a 160 px, logos oficiales pegados después. Al entregar un video, da el título y el prompt de miniatura con esa plantilla.

## Electrónica y hardware: diagramas con piezas reales
Para robótica, IoT, Raspberry Pi o Arduino usa la escena `circuit`: piezas reales de Fritzing y Adafruit (`assets/piezas/`, ver su LEEME), cables del color correcto con conectores, corriente que fluye (`flow`), picos de corriente como rayo (`spikes`), etiquetas de voltaje con línea guía (`labels`), círculos a mano (`marks`), brillo en piezas (`glow`) y cámara a una pieza o a un pin (`cam` con `focus: "pi:GPIO18"`).
- Pines por nombre o descripción: `pi:5V`, `pi:GND`, `pi:GPIO18`, `reg:IN+`, `srv:pulse`. Si un pin no se encuentra, build.py lo avisa.
- Pieza que falte: búscala (`python3 scripts/pieza.py --buscar …` o `--adafruit --buscar …`), guárdala y súbela. Si no existe en ninguna librería, usa `"kind":"box"` con nombre, color y pines propios. Nunca la dibujes a mano si existe.
- Combínala con `terminal` y `code` para mostrar la instalación en la Raspberry Pi (SSH, `apt`, servicios) y con `iso` para la arquitectura del servidor.
- Las piezas son CC BY-SA: la escena pone el crédito "Piezas: Fritzing (CC BY-SA)" sola.

## Calidad visual (obligatorio)
- **Portada estética y sin personas** (salvo videos de historia): visual temático (iso, mapa, gráfica), "logo" oficial si el tema es una marca (`"logo":{"img":"icons/aws-logo.svg"}`), título grande. El fondo de portada lo pone el look (degradado sobrio con halo); nunca colores al azar.
- **Nada quieto:** toda escena tiene una deriva de cámara lenta automática, pero además cada 3–4 s debe aparecer algo nuevo (resaltado, inset, foco de cámara, dato). `validar.py` avisa cuando una escena pasa más de 5 s sin novedades.
- **Mapas y gráficas cuando el tema lo pide** (no a la fuerza): `map` (mapa vectorial estilo Mapbox con marcadores, países, arcos y vuelo de cámara) y `chart` (barras, líneas o áreas estilo Recharts con dato resaltado y fuente).
- **El final se escucha completo:** la mezcla rellena la voz antes de normalizar; si cambias `sfx.py`, mide el volumen de los últimos 5 s del MP4 contra `voz.mp3`.

## Tipografía y títulos
Sin subrayados en títulos ni textos: el concepto marcado con `*` solo cambia de color. Letra siempre redondeada (Nunito o Fredoka, según el look). **Nada de etiquetas pequeñas encima de los títulos grandes**: el campo `kicker` se ignora (salvo en `thumbnail` o con `"kickers": true`). Los dibujos de `story` llevan contorno a lápiz, volumen pintado y detalles (botones, orejas, mejillas, nariz); si agregas personajes u objetos, mantén ese nivel de detalle.

## Crear, no copiar: cada video nuevo y mejor que el anterior (obligatorio)
Las carpetas de `templates/proyectos/` son **ejemplos para aprender la sintaxis** (cómo se escribe una escena compleja, un panel, un roadmap). **Nunca las copies** como estructura de un video.
En cada video:
1. **Lee `assets/historial.json` y `references/lecciones.md`** antes de planear: qué looks, portadas, secuencias de escenas, personajes y metáforas ya se usaron, y qué se aprendió.
2. **Imagina desde el tema:** ¿cuál es la metáfora visual de *este* tema? (un pedido que viaja por tuberías, una ciudad de datos, un laboratorio, una cocina…). Diseña la secuencia de escenas a partir de esa idea, no de una plantilla.
3. **Algo nuevo en cada video (al menos uno):** un componente, una forma iso, un prop de story, un personaje, una transición usada de otra forma o una combinación de escenas que no exista en el historial. Si lo creas, agrégalo al motor con su tarjeta y súbelo: así la máquina crece.
4. **Distinto al anterior:** otro look, otro tipo de portada, otro orden de escenas. El validador compara con el historial y avisa si se parece demasiado.
5. **Mejora continua:** al terminar, `make_video.sh final` registra el video en el historial; escribe en `references/lecciones.md` 2–3 líneas: qué funcionó, qué se vio mal y qué hacer mejor. El siguiente video debe aplicar esas lecciones.
- Antes de generar voz o renderizar: `python3 scripts/validar.py <proyecto>` hasta 0 errores; atiende los avisos de variedad y novedad.
- Comando único: `bash scripts/video.sh <proyecto> borrador` (valida, voz y hoja de contactos) y luego `final`. En un servidor: `references/servidor.md`.

## Plan de variedad (obligatorio: ningún video igual al anterior)
Antes de escribir el spec, decide y anota en el plan:
1. **Look** (`"look"` en el spec): `ingenieria` (hoja técnica, sans), `editorial` (papel cálido, serif Instrument Serif), `noche` (oscuro índigo, Bricolage), `natural` (verdes y ocres, Bricolage), `tecno` (negro y lima, Big Shoulders en mayúsculas). Elige según el tema y **no repitas el look del video anterior**.
2. **Portada temática**: el `hook` lleva `"visual"` con una escena del tema (iso con formas temáticas, `story` de recortes, `globe`, `whiteboard`) y `"layout"`: `split`, `full`, `center` o `top`. La hoja de alambre (`layout: sheet`) solo si no hay nada mejor.
3. **Objetos isométricos del tema**: en `iso` cada pieza lleva `"shape"` que se parezca a lo que representa (`doc`, `docs`, `folder`, `server`, `database`, `phone`, `laptop`, `monitor`, `chat`, `person`, `window`, `gear`; `box` solo para algo abstracto). Busca primero en `CATALOGO.md`; si falta una forma, agrégala a `ISO_SHAPES` en `engine/components/iso.js` con su descripción en la tarjeta y súbela.
4. **Historia**: si hay una persona, un momento o una metáfora, usa al menos una escena `story` (recortes de papel y acuarela).
5. **Ejemplos y datos en panel**: cada ejemplo, fecha, cifra o cita va como `"insets"` en la escena (panel que sube a mitad de pantalla con documentos), en vez de cortar a otra escena.
6. **Transiciones motion graphics**: `rise` (la escena nueva sube como hoja), `portal` (un marco de la escena actual, `"portal":[x,y,w,h]` en fracciones, crece y se convierte en la siguiente), `slide` (empuje con paralaje), `fade`. Alterna; no repitas dos seguidas. Las transiciones no llevan sonido.

## Dos estilos de video (`"style"` en el spec)
- **`educativo`** (por defecto): cámara clara y didáctica. Más ejemplos: pizarra a mano (`whiteboard`), isométrico (`iso`), código con notas, terminal. Las pantallas van planas.
- **`demo`** (publicidad, lanzamiento o demo de producto): las pantallas se vuelven **objetos 3D en perspectiva** (`stage3d`). Entran girando, flotan, tienen sombra y brillo, y **se enderezan solas mientras se escribe o se resalta algo**. Cámara con más movimiento. Puedes mezclar los dos estilos por escena con `"stage": true|false` e indicar el giro con `"tilt"`.

## Qué puede hacer
| Necesidad | Componente |
|---|---|
| Pantalla de título profesional (índice, cota, objeto acotado, hoja técnica) | `hook` |
| Mostrar una web o un repo real: zoom, scroll, resaltado, clic, escribir con la cámara siguiendo cada letra | `browser` + `scripts/capture.js` |
| Lo mismo en un **teléfono**, **laptop** o **monitor** realistas | `phone` (captura con `--mobile`), `laptop`, `monitor` |
| Explicar a mano: escribir, encerrar, subrayar, flechas (la cámara sigue el plumón) | `whiteboard` |
| Cómo funciona por dentro, en 3D | `iso` |
| **Contar una historia con inmersión** (quién, dónde, qué hacía, el momento del descubrimiento) con ilustraciones de recortes de papel y acuarela | `story` + `references/historias.md` |
| Espacio, satélites, órbitas · comparar tiempos | `globe` · `clocks` |
| Miniatura de YouTube con la estética del video | `thumbnail` (`templates/spec-miniatura.json`) |
| Código real del repo con notas, o código que se escribe | `code` (`codeFile` + `lines`, `highlight.note`) |
| Instalar o usar algo | `terminal` |
| Listas, cifras, comparativas, diagramas, noticias, tarjeta de repo, imágenes, capítulos | `bullets`, `stat`, `compare`, `flow`, `news`, `repo`, `image`, `section` |
| Voz realista con subtítulos exactos | `scripts/tts_elevenlabs.py` + `references/voz.md` |
| Subtítulos y cierre de marca | automáticos |
| Artículo para la web (solo si lo piden) | `references/articulo.md` |

## Guías
- `engine/components/CATALOGO.md`: **diccionario de componentes** (siempre primero).
- `references/historias.md`: **historias con inmersión**: investigar la escena real (lugar, fecha, qué hacía, citas documentadas) y recrearla con `story`. Úsala siempre que el tema tenga un origen humano (descubrimiento, invento, experimento).
- `references/recorridos.md`: cómo contar cada cosa (navegador → isométrico → código → terminal) y las reglas de cámara.
- `references/escenas.md`: opciones finas del `spec.json` (anclas, cámara, fondos).
- `references/voz.md`: voz que suene humana. `references/articulo.md`: artículo web.
- Formatos con ganchos y estructura: `01-conocimiento.md`, `02-noticias.md`, `03-repos-apps.md`. Son puntos de partida; un video puede ser de cualquier tipo.
- `templates/`: guiones y specs de partida, y demos probados.

`$SK` = carpeta de esta skill · `$P` = carpeta del video (una por video, p. ej. `videos/2026-12-07-tema/`).

## Flujo
1. **Preparar:** `bash $SK/scripts/setup.sh`.
2. **Preguntar** (una tanda con AskUserQuestion, solo lo que falte): tema (o "propónme tú"), tipo y **estilo** (educativo o demo/publicidad), formato vertical u horizontal, duración, voz.
3. **Investigar y proponer antes de construir:** fuentes primarias y, si es un repo, los archivos de código que vas a enseñar. Entrega en un mensaje:
   - 3 ganchos y cuál recomiendas;
   - las escenas, nombrando el componente de cada una;
   - el guion (`references/voz.md`) y las fuentes;
   - título y miniatura.

   Espera el visto bueno o los cambios.
4. **Proyecto y material real:** `bash $SK/scripts/new_project.sh <tipo> $P`, y luego `node $SK/scripts/capture.js --url URL --out $P/caps/x.png --dump [--mobile]`. **Mira cada captura**: si dice SIN ESTILOS, o trae cookies, login o un error, no la uses. Si vas a mostrar código real, ponlo en `$P/repo/`.
5. **`spec.json`:** componentes del diccionario. Ancla cada movimiento a la palabra de la voz (`"at": "palabra"`).
6. **Revisar:** `bash $SK/scripts/make_video.sh $P preview` genera la línea de tiempo y `$P/hoja.jpg`. **Mírala** y corrige. Para revisar instantes sueltos: `render.js $P --snaps 12.5,14 --snapdir revN`.
7. **Final:**
   - Con voz por API: `tts_elevenlabs.py $P/guion.txt $P --voice ID` (antes, `--models`).
   - Si no, pon el `voz.mp3` de la persona en `$P`.
   - Después corre `make_video.sh $P final`: tiempos, render, mezcla, MP4 y verificación de sonoridad y QR.
   - Si el reporte de tiempos marca un párrafo fuera de rango ("revisar corte"), busca la pausa real y fija su inicio en `$P/starts.txt` (p. ej. `7=66.75`); `make_video.sh` lo respeta.
8. **Entregar:** envía el MP4 con una línea de contexto. Di:
   - si los tiempos son estimados;
   - qué salidas son ilustrativas;
   - de dónde salió cada cifra;
   - que no escuchaste el audio.

   Agrega título y texto de miniatura. Si lo piden, entrega también el artículo (`references/articulo.md`).

## Dónde quedan los archivos y el repositorio
- **Videos:** cada uno en `$P`. En una sesión en la nube, el contenedor **se borra al cerrar la sesión**: envía siempre el MP4 por el chat para que la persona lo descargue y, si quiere conservar el proyecto, súbelo a su repositorio.
- **Repositorio de la skill:** `https://github.com/spmSfess/video-sfess-creator`. Es la fuente de verdad del motor, los componentes y el diccionario. Al terminar un componente nuevo o una mejora:
  - corre `catalog.py`;
  - haz commit (en una rama si así lo piden) y súbelo con `git push`;
  - vuelve a empaquetar la skill para instalarla.

  Sin acceso a GitHub en la sesión, avisa a la persona y deja el commit local listo.

## Voz sin ElevenLabs
Si no hay créditos, `python3 scripts/voz_local.py <proyecto>` genera una voz local (Kokoro) con pronunciación corregida (`references/pronunciacion.json`: agrega cada palabra que suene mal), pausas naturales por frase y masterización. Escribe `voz.mp3` y `starts.txt` con cortes exactos. Es para borradores: dile a la persona que ElevenLabs o su propia voz suenan mejor y entrégale `guion-elevenlabs.txt`.

## Sonidos de interfaz (beUI)
Cada clic, toque, deslizamiento, tarjeta o mensaje lleva su sonido de beUI (`assets/sonidos/beui/`, 49 sonidos, MIT). Van solos en el tecleo, el `cursor` con clic, el scroll de `cam`, los `insets` y los resaltados; para el resto pon en la escena `"sounds": [{"at": "palabra", "s": "send"}]`. Qué sonido usar en cada momento: `assets/sonidos/beui/LEEME.md`. Transiciones con un soplido sutil solo si se pide: `"sfx": {"transiciones": "whisper"}`.

## Música
Jazz suave sintetizado (piano eléctrico, contrabajo caminando y escobillas, en swing) a volumen bajo, que baja aún más cuando habla la voz. Sin sonidos de transición.

## Subtítulos
Grupos cortos que se cortan en pausas y en la puntuación. Caja negra semitransparente con esquinas redondeadas, pegada al texto, que crece con cada palabra; letras blancas. Cada palabra entra subiendo justo cuando se dice, y al final del grupo las palabras salen bajando una tras otra. **La palabra que se dice va en blanco pleno**; las demás, en blanco apenas atenuado (opacidad 0.8). Sin colores ni subrayados. En pantalla se ve lo de la derecha de `{voz|pantalla}`.

## Cierre de anuncios (publicidad, demos de producto, clientes)
En vez del cierre de SFESS usa `"outro":{"kind":"promo","url":"…","cta":"Pruébalo gratis hoy","sub":"…","img":"caps/…png"}` y `"brand":{"qr_url":"https://…"}`: se escribe la URL en una barra de navegador, el cursor da clic, la página real crece a pantalla completa, la cámara se aleja y entra la tarjeta con el QR y el llamado ("Visítalos ya", "Contrátalos", "Pruébalo gratis", según el video). En anuncios pon también `"watermark": false`.

## Cierre de marca (automático, 8 s)
1. El fondo se pinta de caqui con brochazos ASCII.
2. **SFESS se pinta letra por letra** con brocha, salpicaduras y chorreados; luego se seca la sombra 3D, pasa un brillo y el color sigue cambiando en una ola.
3. Entra `EDUCATION` con un brochazo y después el QR a `https://sfess.com`.

Se configura en `assets/marca.json` o en `brand`. El logo no se rediseña sin que lo pidan.

## Privacidad (obligatorio)
- **Nunca subas información personal** de la persona ni de terceros al repositorio, a la skill, a los videos o a sus descripciones: nombre real, correo, teléfono, rutas de su computadora, llaves o tokens, enlaces privados ni capturas con sesiones iniciadas.
- Las llaves (ElevenLabs y otras) van solo como variable de entorno o en los secretos del entorno, nunca en archivos.
- Antes de cada `git push`, revisa el cambio: `git diff --cached` y busca correos, rutas `/home/…` o `/Users/…`, y llaves. Los commits se firman con un autor genérico, no con el nombre ni el correo de la persona.

## Errores a evitar
- Rehacer algo que ya está en el diccionario, o crear un componente sin ficha.
- Shader detrás de isométricos, pizarra o diagramas.
- Badges, emojis o elementos parpadeantes.
- Gancho lento, cámara quieta más de 2 s, o texto que entra antes de que la voz lo diga.
- Contar una historia sin investigar la escena real, o inventar diálogos y citas.
- Explicar código que no leíste. Cifras sin fuente. Capturas sin estilos o con datos personales.
- Más de ~25 líneas de código por escena.
- Borrar carpetas con comodines.
- Recrear marcas ajenas como propias.


for more in sfess.com,thx.
