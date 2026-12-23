# lienzo-particulas

Piezas para hacer videos sin Chromium, con `@napi-rs/canvas` en Node. Cada cuadro es una función pura del tiempo, así que se puede renderizar en varios procesos a la vez por rangos de cuadros.

Se usaron en el Short del decodificador cerebral (v2).

| Archivo | Qué hace |
|---|---|
| `bg.js` | Fondo con shader tipo seda que se mueve como agua (ruido con warp, luz especular y grano), calculado en CPU. `makeBG(W, H)` regresa `draw(ctx, t, {dim, red, hue})`. |
| `lib.js` | Sistema global de partículas (N=3200) y formaciones: cerebro 3D de puntos, anillos, nube, imagen de puntos, corte de resonancia, rejilla, máscaras de texto o figura, capa de pixeles (`layerF`), ondas y vectores. Curvas de easing y colores. |
| `ui.js` | Ventana de navegador con captura real (URL que se escribe, foco con resaltado ámbar, página que sube), cursor con clic, títulos con letras que entran, chips, recortes tipo libreta y subtítulos. |
| `reel.js` | Motor de tomas: `crear({words, end, root, images})` regresa `shot`, `title`, `sound` (beUI), `typing`, `at` (tiempo de una palabra de la voz) y `run` (`--snaps`, `--from/--to`, `--events` para `scripts/sfx.py`). Una toma es de partículas (`form`) o con ventanas (`win`, con `extra` para varias a la vez). |
| `agente.js` | Piezas para videos de agentes de IA: botones que una app le enseña a la IA (`toolsDraw`), manos contra saber hacer (`vsF`), respuesta del agente en el chat (`reply`), chispa de la IA (`sparkF`), apps con candado (`locksF`), enchufe entre la IA y una app (`plugF`), puerto USB-C (`usbF`), cajón (`drawerF`), pila de mensajes (`bubblesF`), cursores y su clon (`cursorsF`), app al centro con apps conectadas (`hubF`), texto grande de puntos (`bigTextF`); ventanas propias: chat con el agente que usa herramientas y pide permiso (`chatDraw`), conectores (`connectorsDraw`), lienzo de diseño (`designDraw`); `strike` (tachar una palabra de un título) y `creditos`. |
| `code.js` | Editor tipo VS Code (explorador, pestaña, markdown con colores, terminal, barra de estado, zoom de cámara y marcas sobre palabras) y escritorio con barra de menú y dock genéricos. |

## Transición de continuidad
Cada toma regresa una formación de partículas. Al cambiar de toma, cada partícula viaja de su posición al final de la toma anterior a su posición en la nueva, con retraso propio y un giro perpendicular. Las ventanas se arman desde partículas (`layerF` muestrea los pixeles de la ventana) y se deshacen en partículas.

## Tipografías
Lee las fuentes de `engine/fonts/` (o de la variable `FONTS_DIR`): Nunito ExtraBold y SemiBold, Geist Mono Regular y Bold.

## Sonido
`reel.sound(t, 'tap')` anota sonidos de `assets/sonidos/beui` (ver su LEEME) y `reel.typing(a, b)` el tecleo; `node main.js --events` escribe `events.json` y `python3 scripts/sfx.py <proyecto> --voice voz.mp3` mezcla voz, música y efectos.

## Tipografía de la marca
`LIENZO_TITULOS` y `LIENZO_TEXTOS` (rutas a .ttf/.otf) cambian Nunito por la letra de la marca sin tocar los componentes. Ejemplo: Inter Display para Workenta.

## Ejemplo
`ejemplos/reel-mcp-skills.js`: Reel de 47 s que enseña qué es un MCP (botones que la IA aprieta), quién lo usa, qué es una skill y cómo la lee, con llamado a comentar al final.
