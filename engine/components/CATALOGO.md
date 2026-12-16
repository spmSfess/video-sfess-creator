# Diccionario de componentes

Generado por `scripts/catalog.py` a partir de las fichas `@componente` de cada archivo. **No lo edites a mano**: edita la ficha y vuelve a correr el script (build.py lo hace solo).

Antes de crear algo nuevo, busca aquí: si ya existe, reutilízalo. Si creas un componente reutilizable, ponlo en `engine/components/`, con su ficha, y regístralo con `DRAW.nombre = …`.

## Escenas (`"type"` en spec.json)

| Componente | Qué es | Cuándo | Archivo |
|---|---|---|---|
| `hook` | Portada. Con "visual" dibuja un objeto del tema (cualquier escena: iso con formas temáticas, story de recortes, globe, whiteboard) que entra subiendo; layout split (visual a la derecha), full (visual a pantalla completa y título abajo), center o top (visual arriba, título centrado). Sin visual: hoja de ingeniería con objeto de alambre (layout sheet). El titular usa la tipografía del look. | Siempre al inicio (gancho). Cada video debe tener un visual distinto y relacionado con el tema; evita repetir la hoja de alambre. Portada estética: sin personas (salvo historias), "logo" oficial opcional arriba del título, fondo del look (degradado con halo, nunca colores al azar). | `engine/components/basic.js` |
| `section` | Capítulo o remate: número de sección en contorno, regla graduada que se traza y título. | Para separar partes de un video largo o para la frase final antes del cierre. | `engine/components/basic.js` |
| `bullets` | Lista numerada estilo técnico (01, 02…) con líneas divisorias que se trazan; cada punto entra cuando la voz lo dice. | Trucos, pasos, ventajas. Máx. 4 en horizontal, 3 en vertical. | `engine/components/basic.js` |
| `stat` | Cifra grande que cuenta hacia arriba, con unidad, etiqueta y fuente. | Un dato duro con fuente (benchmark, severidad, usuarios). | `engine/components/basic.js` |
| `news` | Titular de noticia: fuente, fecha, titular y estado técnico (VULNERABILIDAD, PARCHEADO, NUEVO). | Videos de noticias del día. | `engine/components/basic.js` |
| `repo` | Tarjeta de repositorio dibujada: dueño/nombre, descripción, temas, lenguaje, estrellas y forks que cuentan. | Presentar un repo cuando no hay captura o como resumen. | `engine/components/basic.js` |
| `compare` | Dos columnas A vs B (antes/después) con ítems que entran al ritmo de la voz. | Comparaciones de herramientas o enfoques. | `engine/components/basic.js` |
| `flow` | Diagrama de nodos con flechas que se dibujan. | Procesos lineales simples (si es arquitectura, mejor iso). | `engine/components/basic.js` |
| `image` | Imagen propia con movimiento Ken Burns y pie de foto. | Solo imágenes que dio la persona o capturas propias. | `engine/components/basic.js` |
| `bento` | Rejilla de tarjetas estilo "bento" de producto moderno: fondo blanco, tarjetas color hueso con esquinas muy redondeadas, titular en dos tonos (lo fuerte en negro y el resto en gris), botón de flecha y una mini interfaz dentro de cada tarjeta: list (filas con estados de color), chat (pregunta y respuesta con fuente), bars (barras con la última en menta), plan (precio con barra de progreso), calendar (semana con días ocupados), browser (página con esqueleto y botón), phone (pantalla de pago), checks (permisos con palomita o candado), steps (pasos numerados), stat (cifra grande), icon (logo oficial). Las tarjetas suben una a una al nombrarse y la cámara puede enfocar una. | Para el PLAN y las EXPLICACIONES generales del video: "qué vamos a construir", "qué incluye", "cómo funciona en resumen", beneficios, partes de un sistema. No para los componentes técnicos (código, terminal, circuitos). | `engine/components/bento.js` |
| `browser` | Visor de páginas reales (captura de capture.js) dentro de una ventana de navegador: zoom con cámara a objetivos, scroll, escritura con la cámara siguiendo cada letra, resaltado con anotación y cursor con clic. | Mostrar una web, repo, documentación o anuncio real. | `engine/components/browser.js` |
| `chart` | Gráfica animada estilo Recharts: barras redondeadas que crecen, líneas suaves que se trazan con puntos, o áreas con degradado; ejes y guías finas, valores sobre cada dato, una barra o punto resaltado con globo de dato, y fuente abajo. Cada dato puede entrar cuando la voz lo dice. | Comparar cifras (precios, planes, crecimiento, encuestas) o mostrar una tendencia en el tiempo. Datos siempre reales y con "source". | `engine/components/chart.js` |
| `circuit` | Diagrama de conexiones con piezas REALES (Raspberry Pi, servo, motor, LiPo, regulador, driver… de Fritzing) sobre plano azul con cuadrícula. Cables curvos del color correcto con conectores en las puntas que se tienden al nombrarse; corriente que fluye por el cable ("flow"); pico de corriente como rayo eléctrico ("spike"); etiquetas de voltaje con línea guía ("labels"); círculos a mano para señalar ("marks"); brillo en el contorno de una pieza ("glow"); cámara que se acerca a una pieza o a un pin. Piezas que no existan en la librería: "kind":"box" (módulo realista con nombre y pines propios). | Electrónica, robótica, IoT, Raspberry Pi o Arduino: cómo se conecta todo, de dónde sale cada voltaje, qué pasa cuando algo falla. Baja piezas con scripts/pieza.py. | `engine/components/circuit.js` |
| `clocks` | Comparador de relojes: dos esferas técnicas lado a lado (p. ej. Tierra vs. satélite) con aguja que barre, contador digital de la diferencia acumulada (µs, ns…) y cuña que muestra el adelanto o atraso (exagerado para que se vea). Las fases cambian al ritmo de la voz: cada una tiene su valor final, su etiqueta y su color. | Dilatación del tiempo, relojes desincronizados, latencias, cualquier "este tiempo vs. aquel tiempo". | `engine/components/clocks.js` |
| `code` | Editor con resaltado de sintaxis. Modo escribir (la cámara sigue la escritura) o código real de un archivo (codeFile + lines) con notas explicativas junto a las líneas resaltadas. | Enseñar código: tutorial desde cero o explicar el código real de un repo. | `engine/components/code.js` |
| `phone` | Teléfono realista genérico (marco de aluminio, cámara perforada, botones, barra de estado, indicador de inicio, reflejo). Mismo visor que browser: typing, cam, highlight; el cursor es un dedo con onda al tocar. | Apps y webs móviles; videos verticales. Captura con capture.js --mobile. | `engine/components/devices.js` |
| `laptop` | Laptop realista (tapa con bisel y lente, cubierta de aluminio con muesca) con navegador adentro. Mismo visor que browser. | Demos de producto y webs de escritorio con un toque más real que la ventana sola. | `engine/components/devices.js` |
| `monitor` | Monitor de escritorio con pie, navegador adentro. Mismo visor que browser. | Dashboards, herramientas de escritorio. | `engine/components/devices.js` |
| `globe` | Planeta de alambre (meridianos y paralelos) que gira, con planos orbitales y satélites en movimiento (se ocultan detrás del planeta), un receptor en la superficie, señales con pulsos que viajan del satélite al receptor, cota de altura, órbita elíptica opcional con perigeo/apogeo y cámara con keyframes. Estilo plano técnico. | Todo lo de espacio y satélites: GPS, órbitas, comunicaciones, estaciones, señales que viajan. | `engine/components/globe.js` |
| `iso` | Isométrico 3D: piezas con forma del tema ("shape": doc, docs, folder, server, database, phone, laptop, monitor, chat, person, window, gear, cloud, lock, car, box; sin shape = bloque) que suben al nombrarse, conexiones con datos que fluyen, anotaciones técnicas con línea guía y cámara que enfoca cada pieza. Fondo limpio (sin shader). | Explicar cómo funciona algo por dentro: arquitectura, flujo de datos, pipelines. Elige en el plan una forma que se parezca a lo que se explica (un documento es "doc", no un cubo). Si falta una forma, agrégala a ISO_SHAPES con su tarjeta. | `engine/components/iso.js` |
| `map` | Mapa vectorial del mundo estilo Mapbox (Natural Earth, proyección Natural Earth): océano, países con bordes finos, retícula tenue; cámara que vuela a un lugar (lon, lat, zoom); países resaltados que se pintan al nombrarse; marcadores con pulso y etiqueta; arcos animados entre dos puntos (rutas, envíos, latencia); leyenda opcional. Claro u oscuro según el look. | Cuando el tema tiene geografía real: regiones de un servicio, dónde pasó algo, rutas, países con un dato. No lo fuerces si no hay lugares. | `engine/components/map.js` |
| `neuro` | Escenas de neurociencia e IA hechas de puntos, siempre en movimiento: cerebro 3D de nube de puntos (se arma desde partículas, gira, la cámara entra en él, regiones que se iluminan, resonador alrededor, chorro de puntos que forma la imagen que "ve"), corte de resonancia (fMRI) que late, mosaico de cortes que se multiplica, tira de película abstracta, señales tapadas que el modelo adivina, pares cerebro↔escena, codificadores a vector, transformer que alinea vectores, generador a video/sonido/diálogo, barras contra el azar, original contra reconstrucción, pensamiento tachado, sentidos, consentimiento, monitor de paciente. Se elige con "mode". | Videos sobre cerebro, neuroimagen, IA entrenada con datos, modelos que decodifican o generan. Escenas cortas (1.5 a 3 s) con movimiento constante. | `engine/components/neuro.js` |
| `story` | Escena ilustrada estilo recortes de papel y acuarela para contar historias: fondo de acuarela con textura de papel, personajes y objetos recortados (borde blanco, sombra, sombreado a lápiz) que entran como títeres de papel, se mueven por keyframes, con poses (stand, sit, write, think, point, wave, present, walk, fall), ropa (suit, shirt, hoodie, apron, blouse, sweater), peinados que nunca tapan la cara (short, bun, long, ponytail, curly, wild, buzz, bald), ojos con iris y parpadeo, cejas, nariz, boca que habla (talk), lentes, barba, aretes, escenarios (logo con icono oficial "img", desk, chair, window, clocktower con reloj que avanza, clock, city, train, sun, moon, stars, planet, bulb, note, bubble, caption, arrow, door, roof) y cámara con paralaje por profundidad. | Historias y aprendizaje: recrear el momento real en que pasó algo (quién, dónde, qué estaba haciendo), metáforas narradas y experimentos mentales. Siempre con hechos verificados. | `engine/components/paper.js` |
| `roadmap` | Por defecto se dibuja con el estilo bento (tarjetas hueso, titular en dos tonos, mini interfaz por paso: "mock" o "img"); "style":"clasico" usa las tarjetas anteriores. "En este video vas a ver…" al estilo de los grandes canales: título grande, camino que se traza y tarjetas redondeadas numeradas (paso 1, 2, 3…) que suben una a una cuando la voz las nombra, cada una con un icono oficial o una mini escena opcional. El último paso puede ir tapado ("tease": true) para dejar la intriga del final. Los pasos alimentan el indicador "Paso 2 de 3" que se ve arriba al centro en las escenas con "step". | Justo después del gancho (segundos 3 a 10) en videos de explicación, tutoriales y listas. Luego marca cada escena con "step": n para que el espectador sepa dónde va. | `engine/components/roadmap.js` |
| `terminal` | Terminal simulada: comandos que se escriben con la cámara (resorte) siguiendo el cursor y salida coloreada; se aleja al salir el resultado. Fondo shader detrás. | Instalar y usar herramientas. Rotula "(ejemplo)" si la salida es ilustrativa. | `engine/components/terminal.js` |
| `thumbnail` | Miniatura para YouTube (1920×1080, se exporta a 1280×720): fondo oscuro con cuadrícula y luz, cifra gigante con contorno, segunda línea, bloque de remate en color, antetítulo técnico y un visual de otro componente (globe, iso…) a un lado, más anillo de error opcional. Texto corto y legible en pantalla de teléfono. | Al terminar cada video: la miniatura sale del mismo motor y con la misma estética. | `engine/components/thumbnail.js` |
| `whiteboard` | Pizarra blanca realista (marco de aluminio, bandeja con plumones, brillo y restos de borrado). Escribe a mano letra por letra y dibuja flechas, líneas, círculos, cajas y subrayados con trazo de plumón; la cámara sigue la punta. Las formas pueden apuntar a un texto ya escrito: {"circle":"Ana"}. | Videos educativos: explicar ideas, fórmulas, ejemplos paso a paso. | `engine/components/whiteboard.js` |

## Ayudas para construir componentes

| Función | Qué es | Cuándo | Archivo |
|---|---|---|---|
| `looks` | Paleta y tipografía de titulares por video ("look" en el spec): ingenieria (hoja técnica), editorial (papel cálido), noche (índigo oscuro), natural (verdes y ocres), tecno (negro y lima). Letra siempre redondeada: Nunito (ingenieria, editorial, tecno) o Fredoka (noche, natural). Los títulos grandes de richText usan DISPLAY. | Siempre: elígelo en el plan y no repitas el del video anterior. | `engine/core.js` |
| `transiciones` | Transiciones motion graphics sin sonido ("tr" en la escena): rise (la nueva escena sube como hoja y la anterior se hunde), portal (un marco "portal":[x,y,w,h] de la escena actual crece y se convierte en la siguiente), slide (empuje lateral con paralaje), fade. Antiguas: zoom, whip, wipe, iris. | En cada cambio de escena; alterna y usa portal cuando un elemento de la escena lleva a la siguiente (p. ej. la ventana de la terminal se vuelve la página). | `engine/core.js` |
| `richText` | Texto en máscara palabra por palabra con marcas: *concepto* (solo color de acento, sin subrayado), ~advertencia~ (coral), ^dato^ (ámbar). Tipografía redondeada (Nunito) con tracking ajustado. | Cualquier titular o texto en pantalla que deba entrar al ritmo de la voz. | `engine/core.js` |
| `pill` | Etiqueta técnica: línea fina + texto mono en mayúsculas que se revela (reemplaza a los badges; sin fondo ni puntos). | Antetítulos, rótulos de escena, etiquetas de conexiones. | `engine/core.js` |
| `springCam` | Cámara con resorte (camarógrafo virtual): sigue un objetivo con inercia natural; determinista (mismo t = mismo cuadro). | Seguir la escritura, la punta del plumón o cualquier cosa que se mueva. | `engine/core.js` |
| `stage3d` | Escenario 3D WebGL: proyecta una escena sin fondo como objeto en perspectiva (rotación, distancia, sombra, brillo). Lo activa "style":"demo" (o "stage":true por escena) en pantallas. | Videos de demo o publicidad: pantallas que flotan y giran. | `engine/core.js` |
| `background` | Fondos: 2d (cuadrícula técnica), 3d (piso en perspectiva y alambres), plain; shaders WebGL aurora, mesh y topo SOLO detrás de pantallas (browser, phone, laptop, monitor, terminal, code). | Lo llama cada escena; elige con "bg" en la escena o "codeBg" en el spec. | `engine/core.js` |
| `techSheet` | Hoja técnica: marco fino, marcas de registro en esquinas y reglas graduadas con firma. | La usan hook y section; úsala en escenas nuevas de estilo plano. | `engine/components/basic.js` |
| `dimension` | Cota de ingeniería: línea con flechas y valor en mono que se traza. | Para medir o anotar algo (ancho de un título, una distancia, un tiempo). | `engine/components/basic.js` |
| `wireHero` | Poliedro de alambre girando con ejes punteados y cota de diámetro. | Elemento visual técnico para portadas. | `engine/components/basic.js` |
| `stamp` | Estado técnico: marco rectangular que se traza + texto mono (sustituye al sello rotado). | Marcar un estado: PARCHEADO, NUEVO, CONFIRMADO. | `engine/components/basic.js` |
| `DEVICES` | Registro de aparatos: cada uno define layout(sc), chrome() y glass(). Para un aparato nuevo (tablet, reloj, TV) agrega una entrada aquí y una línea DRAW.nombre. | Crear un aparato nuevo reutilizable. | `engine/components/devices.js` |
| `browserBar` | Barra de navegador (pestaña, candado, URL que se puede escribir) para dentro de cualquier pantalla. | Al crear aparatos que muestran una web. | `engine/components/devices.js` |
| `insets` | Tipo link: dirección oficial grande + código QR que se arma módulo a módulo + pasos numerados (dónde picarle, qué escribir). Panel que sube desde abajo hasta la mitad de la pantalla sobre la escena (que se oscurece y se hunde un poco). Dentro entran documentos en abanico o un dato. Tipos: doc (hojas con título, renglones y una línea marcada), stat (cifra grande con fuente), list (filas numeradas), quote (cita con autor), image (una captura). Sale bajando. | Cada vez que la voz da un ejemplo, un dato, una fecha o una cita. Funciona en cualquier escena: agrega "insets" a la escena. Úsalo en vez de cortar a otra escena para un dato suelto. | `engine/components/insets.js` |
| `promo-outro` | Cierre para PUBLICIDAD (reemplaza el cierre de SFESS): aparece una barra de navegador, la URL se escribe letra por letra, el cursor da clic, la página real crece hasta llenar la pantalla, la cámara se aleja y la página queda como ventana mientras entra la tarjeta del QR con el llamado a la acción ("Pruébalo gratis hoy", "Visítalos ya", "Contrátalos"). | Siempre en anuncios, demos de producto y videos de una marca o cliente. En el spec: "outro":{"kind":"promo","url":"agente.sfess.com","cta":"Pruébalo gratis hoy","sub":"Empieza gratis, sin tarjeta","img":"caps/hero.png"} (+ "brand":{"qr_url":"https://…"}). | `engine/components/promo.js` |
| `ctas` | Llamado a la acción en tarjeta redondeada que entra deslizando arriba a la izquierda (no tapa subtítulos): texto corto, línea secundaria opcional e icono oficial opcional. Sale solo. | En los primeros segundos ("quédate al final: te regalo…", "comenta X") y antes del cierre. Máximo 2 por video. Agrega "ctas" a cualquier escena. | `engine/components/roadmap.js` |

## Ejemplos

### looks

```json
{"format":"horizontal","look":"editorial","scenes":[…]}
```

### transiciones

```json
{"type":"laptop","tr":"portal","portal":[0.3,0.3,0.4,0.4]}
```

### richText

```js
richText(c, "Esto es un *embedding*", x, y, t, { size: 72 * U, t0: .2, maxW: W * .6 })
```

### pill

```js
pill(c, "001 / Fundamentos", x, y, t, t0, { rule: 48 })
```

### springCam

```js
const cam = springCam(sc, 'clave', t, tt => ({ x, y, z: 1.6, w: 7 }))
```

### stage3d

```json
{"style":"demo"}  ó  {"type":"laptop","stage":true,"tilt":[{"at":"palabra","ry":-6,"rx":3}]}
```

### background

```json
{"type":"terminal","bg":"topo"}
```

### hook

```json
{"p":0,"type":"hook","num":1,"kicker":"Fundamentos","title":"¿Qué es una *expresión regular*?","sub":"Explicado en un minuto","measure":"60 s","punch":["regular"]}  ·  con visual: {"type":"hook","layout":"split","kicker":"Claude","title":"¿Qué es una *skill*?","visual":{"type":"iso","blocks":[{"id":"d","shape":"doc","x":0,"y":0,"label":"SKILL.md"}]}}
```

### section

```json
{"type":"section","num":2,"title":"Cómo *funciona*","sub":"Paso a paso"}
```

### bullets

```json
{"type":"bullets","title":"3 trucos","items":[{"text":"*-w* solo palabras completas","at":"palabras"}]}
```

### stat

```json
{"type":"stat","value":"0.082","unit":"segundos","label":"Kernel de Linux completo","source":"README de ripgrep"}
```

### news

```json
{"type":"news","source":"Google · Blog","date":"7 dic 2026","headline":"…","stamp":"Parcheado","stampColor":"verde"}
```

### repo

```json
{"type":"repo","repo":"BurntSushi/ripgrep","desc":"…","stars":50000,"lang":"Rust","langColor":"#DEA584","license":"MIT"}
```

### compare

```json
{"type":"compare","title":"grep vs rg","left":{"title":"grep","items":["…"]},"right":{"title":"ripgrep","items":["…"]}}
```

### flow

```json
{"type":"flow","title":"Del texto al resultado","nodes":[{"id":"a","label":"Texto","at":"texto"},{"id":"b","label":"Patrón","at":"patrón"}]}
```

### image

```json
{"type":"image","img":"assets/foto.jpg","kb":[1,1.12],"caption":"…"}
```

### techSheet

```js
techSheet(c, t, { sheet: "SFESS · 001" })
```

### dimension

```js
dimension(c, x0, x1, y, "0.082 s", t, t0)
```

### wireHero

```js
wireHero(c, cx, cy, r, t, t0, indice)
```

### stamp

```js
stamp(c, "Parcheado", x, y, t, t0, "verde")
```

### bento

```json
{"type":"bento","cards":[{"head":"Vende en línea,","rest":"un mismo inventario.","w":2,"mock":{"kind":"browser","url":"tunegocio.com"},"at":"vende"},{"head":"Cobra cada mes","rest":"sin perseguir a nadie.","mock":{"kind":"plan","name":"Plan Pro","price":"$1,490","period":"mensual","progress":0.72},"at":"cobra"},{"head":"Tu operación","rest":"en un solo sistema.","mock":{"kind":"list","cols":["Movimiento","Estado"],"rows":[["Pedido #2081","Surtido","verde"],["Pedido #2082","En ruta","azul"]]},"at":"operación"}],"focus":[{"at":"cobra","card":1}]}
```

### browser

```json
{"type":"browser","img":"caps/x.png","cam":[{"at":"palabra","focus":"objetivo"}],"typing":[{"at":0.3,"target":"buscador","text":"ripgrep"}],"highlight":[{"at":"palabra","target":"objetivo","label":"Qué hace"}],"cursor":[{"at":"clic","target":"boton","click":true}]}
```

### chart

```json
{"type":"chart","kind":"bar","title":"Precio por *mes*","unit":"USD","data":[{"label":"Básico","value":0,"at":"cero"},{"label":"Pro","value":20,"at":"veinte"},{"label":"Pro Plus","value":45,"at":"cuarenta"}],"highlight":{"index":0,"at":"gratis","note":"$0, sin límite de tiempo"},"source":"aws.amazon.com/amplify/pricing"}
```

### circuit

```json
{"type":"circuit","title":"La *alimentación*","parts":[{"id":"bat","pieza":"lipo","x":0.25,"y":0.3,"w":0.18,"at":"batería"},{"id":"reg","pieza":"regulador-lm2596","x":0.5,"y":0.45,"w":0.2,"at":"regulador"},{"id":"pi","pieza":"raspberry-pi-zero","x":0.75,"y":0.7,"w":0.32,"at":"Raspberry"},{"id":"esc","kind":"box","name":"ESC 25A","color":"#D6264A","x":0.2,"y":0.72,"w":0.16,"h":0.12,"pins":{"BAT+":[0.1,0.2],"BAT-":[0.1,0.4],"SIG":[0.95,0.5]},"at":"variador"}],"wires":[{"from":"bat:+","to":"reg:IN+","color":"red","at":"regulador","flow":{"at":"corriente"}},{"from":"reg:OUT+","to":"pi:5V","color":"red","at":"cinco"},{"from":"reg:OUT-","to":"pi:GND","color":"black","at":"cinco"}],"labels":[{"at":"tres","to":"pi:3V3","text":"3,3 V"}],"marks":[{"at":"problema","on":"esc","color":"#FF2D78"}],"spikes":[{"at":"golpe","wire":0,"d":2}],"cam":[{"at":"Raspberry","focus":"pi","z":1.5},{"at":"todo","focus":null}]}
```

### clocks

```json
{"type":"clocks","title":"El tiempo *no* pasa igual","left":"Reloj en tierra","right":"Reloj en el satélite","unit":"µs","phases":[{"at":"especial","value":-7,"label":"Velocidad · relatividad especial","color":"coral"},{"at":"general","value":45,"label":"Gravedad · relatividad general","color":"verde"},{"at":"cuenta","value":38,"label":"Neto por día","color":"azul"}]}
```

### code

```json
{"type":"code","codeFile":"repo/src/main.rs","lines":[103,126],"highlight":[{"at":"aquí","lines":[109,114],"note":"*Recorre* las carpetas"}]}
```

### phone

```json
{"type":"phone","img":"caps/movil.png","typing":[{"at":0.3,"target":"buscador","text":"ripgrep"}],"cursor":[{"at":"toca","target":"boton","click":true}]}
```

### laptop

```json
{"type":"laptop","img":"caps/web.png","cam":[{"at":"palabra","focus":"objetivo"}]}
```

### monitor

```json
{"type":"monitor","img":"caps/web.png"}
```

### DEVICES

```js
DEVICES.tablet = { layout(sc){…}, chrome(c,L,sc,t){…}, glass(c,L,sc,t){…} }
```

### browserBar

```js
browserBar(c, x, y, w, escala, sc, t)
```

### globe

```json
{"type":"globe","title":"Constelación *GPS*","orbits":{"planes":6,"perPlane":5,"incl":55,"ratio":4.17,"at":"satélites"},"receiver":{"lat":20,"lon":-20,"label":"Tú","at":0.3},"signals":{"n":4,"at":"escucha"},"altitude":{"label":"20 200 km","at":"altura"},"notes":[{"at":"centésimas","text":"t ≈ 0.067 s"}],"cam":[{"at":"receptor","x":0.45,"y":0.42,"z":1.6}]}
```

### insets

```json
{"type":"iso", "insets":[{"at":"oficial","d":5,"kind":"link","title":"Descarga Node.js","url":"nodejs.org/es/download","qr":"https://nodejs.org/es/download","items":["Elige *LTS*","Descarga el instalador","Siguiente → Finalizar"]}, {"at":"octubre","d":3.2,"kind":"doc","label":"Fuente","title":"Agent Skills","docs":[{"title":"Anuncio","meta":"Octubre 2025","mark":"Skills en Claude"},{"title":"Estándar abierto","meta":"Diciembre 2025","mark":"Estándar abierto"}]}, {"at":"usan","d":2.4,"kind":"stat","value":"3","unit":"niveles","label":"Carga progresiva","source":"Documentación de Anthropic"}]}
```

### iso

```json
{"type":"iso","title":"Las *3 piezas*","blocks":[{"id":"a","shape":"doc","x":0,"y":0,"w":1.4,"label":"SKILL.md"},{"id":"b","shape":"server","x":3,"y":0,"label":"API"}],"_":[{"label":"Recorrido","sub":"carpetas","at":"recorrido"}],"links":[{"from":"a","to":"b","label":"archivos"}],"focus":[{"at":"recorrido","id":"a"},{"at":"final","id":null}]}
```

### map

```json
{"type":"map","title":"Regiones de *AWS Amplify*","view":{"lon":-40,"lat":25,"zoom":1.3},"cam":[{"at":"Latinoamérica","lon":-75,"lat":10,"zoom":2.4}],"countries":[{"name":"Mexico","color":"coral","at":"Latinoamérica"}],"markers":[{"lon":-77.5,"lat":38.9,"label":"N. Virginia","at":"regiones"}],"arcs":[{"from":[-99.1,19.4],"to":[-77.5,38.9],"at":"cercana","label":"la más cercana"}]}
```

### neuro

```json
{"type":"neuro","mode":"brain","title":"Leyendo tu *cerebro*","form":[0,1.4],"spin":.5,"zoom":[{"at":"cerebro","dist":1.6}],"glow":[{"region":"occ","at":"viendo"}],"stream":"viendo","ring":false,"red":false} modos: brain · name {"lines":["Brain Perception","*Decoder*"]} · film {"tags":["SERIE","PELÍCULAS"]} · hours {"value":65,"unit":"h","rows":4} · slice {"tick":1.49} · grid {"value":634000} · step {"num":1,"title":"Preentrenamiento"} · pretrain {"stats":[["113 000 h","de cerebros"]]} · mask {"fillAt":"adivinarlas"} · pair · embed {"chips":["V-JEPA","CLIP"]} · align {"phase":"encode|match"} · decode {"phase":"split|play","outs":[{"k":"video","at":"video"}]} · score {"bars":[{"label":"Video","value":.889,"at":"lugar"}],"chance":.5} · gist {"rows":[{"label":"Lugar","at":"lugar","kind":"ciudad"}]} · thought · senses · consent · monitor {"say":"Tengo sed"}
```

### story

```json
{"type":"story","palette":"sepia","items":[{"kind":"window","x":0.72,"y":0.35,"s":1},{"kind":"desk","x":0.42,"y":0.82,"s":1.1},{"kind":"person","pose":"write","hair":"wild","mustache":true,"x":0.38,"y":0.84,"at":0.3},{"kind":"caption","text":"Berna, Suiza · 1907","x":0.06,"y":0.1,"at":0.2},{"kind":"bubble","text":"¿Y si caigo?","x":0.5,"y":0.3,"at":"pensó"}],"cam":[{"at":0,"x":0.5,"y":0.5,"z":1},{"at":"escritorio","x":0.42,"y":0.6,"z":1.35}]}
```

### promo-outro

```json
{"outro":{"kind":"promo","url":"agente.sfess.com","cta":"Pruébalo gratis hoy","sub":"Toda tu empresa en un solo lugar","img":"caps/ok/hero.png","dur":8}}
```

### roadmap

```json
{"type":"roadmap","title":"En este video","steps":[{"title":"Qué es una skill","at":"qué","img":"icons/claude.svg"},{"title":"Cómo la usa el agente","at":"cómo"},{"title":"La tuya, gratis","at":"final","tease":true}]}
```

### ctas

```json
{"type":"hook","ctas":[{"at":"skill","d":3.2,"text":"Quédate al final","sub":"te regalo la skill","img":"icons/claude.svg"}]}
```

### terminal

```json
{"type":"terminal","title":"Terminal (ejemplo)","lines":[{"cmd":"cargo install ripgrep","at":"cargo"},{"out":"Installed package ripgrep"}]}
```

### thumbnail

```json
{"type":"thumbnail","theme":"oscuro","kicker":"Física + GPS","big":"11 KM","line2":"AL DÍA","block":"SIN EINSTEIN","visual":{"type":"globe","radius":150,"orbits":{"planes":6,"perPlane":4,"ratio":3.2}},"ring":{"label":"error"}}
```

### whiteboard

```json
{"type":"whiteboard","items":[{"write":"Patrón:","x":0.06,"y":0.08,"at":"escribes"},{"circle":"Ana","color":"rojo","at":"buscando"},{"arrow":[0.45,0.3,0.2,0.5],"color":"verde"}]}
```
