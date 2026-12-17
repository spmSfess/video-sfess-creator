# lienzo-particulas

Piezas para hacer videos sin Chromium, con `@napi-rs/canvas` en Node. Cada cuadro es una función pura del tiempo, así que se puede renderizar en varios procesos a la vez por rangos de cuadros.

Se usaron en el Short del decodificador cerebral (v2).

| Archivo | Qué hace |
|---|---|
| `bg.js` | Fondo con shader tipo seda que se mueve como agua (ruido con warp, luz especular y grano), calculado en CPU. `makeBG(W, H)` regresa `draw(ctx, t, {dim, red, hue})`. |
| `lib.js` | Sistema global de partículas (N=3200) y formaciones: cerebro 3D de puntos, anillos, nube, imagen de puntos, corte de resonancia, rejilla, máscaras de texto o figura, capa de pixeles (`layerF`), ondas y vectores. Curvas de easing y colores. |
| `ui.js` | Ventana de navegador con captura real (URL que se escribe, foco con resaltado ámbar, página que sube), cursor con clic, títulos con letras que entran, chips, recortes tipo libreta y subtítulos. |
| `code.js` | Editor tipo VS Code (explorador, pestaña, markdown con colores, terminal, barra de estado, zoom de cámara y marcas sobre palabras) y escritorio con barra de menú y dock genéricos. |

## Transición de continuidad
Cada toma regresa una formación de partículas. Al cambiar de toma, cada partícula viaja de su posición al final de la toma anterior a su posición en la nueva, con retraso propio y un giro perpendicular. Las ventanas se arman desde partículas (`layerF` muestrea los pixeles de la ventana) y se deshacen en partículas.

## Tipografías
Lee las fuentes de `engine/fonts/` (o de la variable `FONTS_DIR`): Nunito ExtraBold y SemiBold, Geist Mono Regular y Bold.
