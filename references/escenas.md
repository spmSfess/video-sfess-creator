# Referencia del spec.json (escenas, cámara, anclas)

```json
{ "format": "horizontal|vertical", "theme": "claro|oscuro", "bg": "2d|3d|plain|aurora|mesh|topo", "codeBg": "aurora",
  "subStyle": "plate|bold", "progress": false, "subs": true, "poster": 1.2,
  "brand": { "tag": "EDUCATION", "url": "sfess.com", "qr_url": "https://sfess.com", "cta": "Aprende más en", "sub": "Nuevos videos cada semana" },
  "outro": { "dur": 7.5, "gap": 0.7 },
  "scenes": [ ... ] }
```
- `horizontal` = 1920×1080 (YouTube), `vertical` = 1080×1920 (Shorts/Reels/TikTok; activa barra de progreso y subtítulos `bold`).
- `brand` sobrescribe `assets/marca.json` (logo ASCII aprobado; no lo cambies sin que la persona lo pida).

## Tiempo y anclas
Cada escena tiene `"p": n` (el párrafo n del guion la abre) o `"start"` en segundos. Termina donde empieza la siguiente; la última, en el cierre.
Dentro de una escena, toda clave `at`, las que terminan en `At` (`titleAt`, `subAt`, `stampAt`, `kickerAt`, `bigAt`, `countAt`, `labelAt`, `typeAt`) y la lista `punch` aceptan:
- número → segundos desde el inicio de la escena
- `"palabra"`, `"dos palabras"`, `"palabra#2"` (2.ª aparición), `"palabra+0.4"` / `"palabra-0.3"` → el instante en que la voz lo dice.
Usa anclas de texto siempre que algo deba coincidir con la voz. `build.py` avisa si no encuentra una.

Campos comunes: `tr` (transición de entrada: `rise`, `portal` (+ `portal:[x,y,w,h]`), `slide`, `fade`; las antiguas `zoom`, `whip`, `wipe`, `iris` siguen disponibles; no repitas la misma dos veces seguidas), `insets` (paneles de ejemplo o dato, ver CATALOGO.md), `bg` (fondo de esa escena), `punch` (golpes de cámara en 1–2 frases clave por escena, máx. 8 por video), `title` (rótulo fijo arriba a la izquierda en browser/terminal/code), `cam` (keyframes `{at, x, y, z, d}` con x, y en fracción 0–1 de la pantalla).

Texto rico en cualquier título o ítem: `*ámbar*` concepto, `~coral~` advertencia, `^azul^` dato.

## Tipos de escena

### hook — gancho / portada
`kicker` (pill), `kickerColor`, `title`, `sub`, `subAt`, `big` (número o palabra gigante), `bigColor`, `bigAt`, `size`.

### section — capítulo o remate
`num` (01, 02…), `title`, `sub`.

### bullets — lista que entra al ritmo de la voz
`title`, `items: [{text, at, icon, color}]` (o strings). Máx. 4 ítems horizontal, 3 vertical.

### stat — cifra que cuenta hacia arriba
`value` ("9.8", "40,000", "3.3×"), `unit`, `label`, `color`, `source` (obligatorio si es un dato externo), `countAt`, `countDur`.

### news — titular de noticia
`source`, `date`, `headline`, `color`, `stamp` + `stampColor` + `stampAt`, `facts: [..]`.

### repo — tarjeta de repositorio dibujada
`repo` ("owner/name"), `desc`, `stars`, `forks`, `lang`, `langColor`, `license`, `topics: []`, `avatar` (imagen opcional).

### compare — dos columnas (antes/después, A vs B)
`title`, `left: {title, color, t, items}`, `right: {...}`. En vertical se apilan.

### flow — diagrama de nodos con flechas que se dibujan
`title`, `nodes: [{id, label, sub, x, y, at, color}]` (x, y en 0–1), `edges: [[id, id]]` (por defecto en cadena), `nodeW`, `nodeH`.

### image — imagen con Ken Burns
`img`, `kb: [z0, z1]`, `panX`, `caption`. Solo imágenes que la persona dio o capturas tuyas; nunca fotos de personas públicas descargadas.

### browser — captura real dentro de una ventana de navegador
```json
{ "type": "browser", "img": "caps/x.png", "title": "Rótulo", "url": "opcional (sale del .json)",
  "targets": { "nombre": {"x":0,"y":0,"w":0,"h":0} },          // px CSS de la página (de capture.js)
  "scroll0": 0,
  "cam": [ {"at": 0, "focus": "full"}, {"at": "palabra", "focus": "nombre", "pad": 0.25, "z": 2.0, "scroll": 1200, "d": 0.9} ],
  "typing": [ {"at": 0.3, "target": "buscador", "text": "ripgrep", "cps": 11, "size": 16, "pad": 14} ],
  "highlight": [ {"at": "palabra", "target": "nombre", "label": "Qué hace", "color": "verde", "d": 3, "spot": true} ],
  "cursor": [ {"at": "palabra", "target": "boton", "fx": 0.5, "fy": 0.5, "click": true} ],
  "urlType": {"t": 0} }
```
- `focus` encuadra el objetivo con zoom automático (`zmax` lo limita). `scroll` mueve la página (px CSS) y se interpola con la cámara.
- Mientras hay `typing`, la cámara **se acerca y sigue el cursor de texto** letra por letra; al terminar regresa al keyframe vigente.
- `highlight` oscurece alrededor, dibuja la caja y pone la etiqueta. `cursor` mueve el puntero entre objetivos y hace clic.
- Objetivos: con `capture.js --find nombre=css:sel` / `--find nombre=text:Texto`, o leyendo `caps/x.elements.json` (`--dump`).

### iso — isométrico 3D (cómo funciona por dentro)
```json
{ "type": "iso", "title": "Las *3 piezas*", "scale": 1,
  "blocks": [ {"id":"a","x":0,"y":0,"w":2,"d":2,"h":1.2,"z":0,"color":"azul","label":"Servicio","sub":"opcional","icon":"⚙","at":"palabra"} ],
  "links":  [ {"from":"a","to":"b","at":"palabra","label":"datos","color":"verde","packets":2,"speed":0.6} ],
  "focus":  [ {"at":"palabra","id":"a","z":1.4,"hold":2.2}, {"at":"final","id":null} ] }
```
Coordenadas en unidades de rejilla (deja 2–2.5 unidades entre bloques). Los bloques suben al decirse; el bloque enfocado se marca en ámbar; `id:null` = plano general.

### terminal — terminal simulada
`lines: [{cmd, at, cps}, {out, color, at}]`, `prompt`, `wtitle`, `zoom`, `size`. La cámara sigue el comando mientras se escribe y se aleja cuando sale el resultado. Colores automáticos en la salida (✓/error/warn/#/URLs). Rotula "(ejemplo)" si la salida es ilustrativa.

### code — editor con resaltado de sintaxis
`codeFile` + `lines: [ini, fin]` carga código **real** del proyecto (números de línea reales; `typed:false` por defecto). `highlight: [{at, lines:[ini, fin], note:"qué hace"}]` enfoca esas líneas y pone una tarjeta explicativa. El tamaño de letra se ajusta solo para que quepa.
`code` (con `\n`), `file`, `typeAt`, `cps` (28 por defecto), `typed: false` para mostrarlo completo, `highlight: [{at, lines:[ini, fin], d, z}]`, `zoom`, `size`. La cámara sigue la escritura y luego enfoca las líneas resaltadas.

### ide — editor tipo VS Code dentro de una compu real
Para tutoriales profesionales (Script Tips): escritorio, explorador de archivos, pestañas, terminal, mouse con clics, código que se escribe o se edita en vivo, guardados y tarjetas de notas estilo Apple. Campos y ritmo en `references/ide.md`; ejemplo en `templates/demo-tutorial-ide/`.

## Composición
- Horizontal: deja libres los 140 px inferiores para subtítulos. Vertical: subtítulos a 73 % de la altura; nada importante entre 70 % y 82 %.
- Un elemento nuevo cada 2–4 s; escena nueva cada 6–15 s.
- Textos en pantalla ≤ 8 palabras; la voz dice el resto.

## Fondos
- `2d`: cuadrícula clara con manchas suaves (explicaciones). `3d`: piso en perspectiva y poliedros de alambre (ganchos y remates). `plain`: liso.
- Shaders en movimiento (WebGL): `aurora` (oscuro, luz que fluye; **por defecto en `code` y `terminal`**, cámbialo con `codeBg`), `mesh` (claro, degradado vivo; ideal para ganchos) y `topo` (líneas topográficas oscuras; ideal para `iso`). Sobre fondos oscuros, el texto se pone claro solo. Colores propios: `"bgColors": ["#0B1020","#2A1F6B","#1E6FC8","#9B48D9"]`.
