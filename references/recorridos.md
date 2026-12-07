# Recorridos: cómo se cuenta cada cosa en video

Un recorrido es el orden de escenas y movimientos de cámara para explicar algo. Combínalos como necesite el video.

## A. Mostrar algo real en el navegador (repo, app, web, documentación, noticia)
1. **Plano general** de la página (≈1 s): la persona entiende dónde está.
2. **Escritura** en el buscador o la URL (`typing`): la cámara se acerca y **sigue cada letra**; al terminar regresa.
3. **Cursor y clic** (`cursor` con `click:true`) cuando la voz dice "entra", "abre", "da clic".
4. **Zoom al objetivo** (`cam.focus`) en el segundo en que la voz lo nombra.
5. **Resaltado** con etiqueta corta (`highlight`): oscurece el resto y dibuja la caja.
6. **Scroll a la prueba** (`cam.scroll`): benchmark, estrellas, línea del anuncio.
Regla: la cámara nunca se queda quieta más de 2 s sobre una captura.

## B. Explicar cómo funciona por dentro (isométrico 3D)
Escena `iso`: cada pieza del sistema es un bloque (servicio, capa, módulo, paso).
1. Los bloques **suben al decirse su nombre** (`at`).
2. La cámara **enfoca cada pieza** mientras se explica (`focus` con `id`).
3. Las **conexiones** se dibujan sobre el piso con datos fluyendo y etiqueta ("archivos", "peticiones", "tokens").
4. Termina con un **plano general** (`focus` con `id: null`) para que se vea el sistema completo.
Úsalo para arquitectura, flujo de datos, pipelines, redes, capas de una app o pasos de un algoritmo. Máx. 5–6 bloques grandes; las piezas chicas (archivos, paquetes) van como cubos pequeños.

## C. Enseñar el código real
Escena `code` con `codeFile` + `lines` (máx. ~25 líneas): el código sale **tal cual del repo**, con sus números de línea.
1. Se muestra completo (`typed:false`) un momento.
2. Cada `highlight` con `note` **enfoca un bloque de líneas** y pone una tarjeta con lo que hace, en palabras simples, al ritmo de la voz ("aquí recorre…", "aquí arma…").
3. Para código que se escribe desde cero (tutorial), usa `code` normal: la cámara **sigue la escritura letra por letra**.
Lee el archivo antes de escribir el guion: lo que digas que hace cada línea tiene que ser verdad.

## D. Usarlo en la terminal
Escena `terminal`: comando que se escribe con la cámara siguiendo el cursor, salida coloreada, cámara que se aleja al salir el resultado. Comandos reales y correctos; si la salida es ilustrativa, el rótulo dice "(ejemplo)".

## E. Explicar una idea (sin producto real)
`hook` → metáfora con `flow`/`iso`/`compare` → concepto con `section`/`bullets` → demo con `code`/`terminal` → remate.

## Recorrido completo recomendado para un repo o app
**Gancho** (`hook`, fondo 3d) → **A** (mostrarlo en el navegador) → **B** (cómo funciona, isométrico) → **C** (código real con notas) → **D** (instalar y usar) → **remate** (`section`) → cierre de marca.
Ejemplo probado: `templates/demo-recorrido/` (ripgrep: crates.io → 3 piezas en isométrico → `crates/core/main.rs` líneas 103–126 con notas → versión en paralelo → terminal).

## Reglas de cámara (todas las escenas)
- El movimiento lo dispara la voz: ancla cada zoom, clic, resaltado y entrada a la palabra exacta (`"at": "palabra"`).
- Al escribir: acercar y seguir la letra. Al salir el resultado: alejar.
- `punch` (golpe de zoom) solo en 1–2 frases fuertes por escena.
- Transición distinta en cada cambio de escena (`zoom`, `whip`, `wipe`, `iris`).
