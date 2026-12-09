# Lecciones (la máquina aprende de cada video)

Después de cada video agrega 2–3 líneas: qué funcionó, qué se vio mal y qué hacer mejor. El siguiente video debe aplicarlas.

## 2026-12-07 · Tu GPS necesita a Einstein
- Funcionó: relojes y globo para algo invisible; historia real con fechas verificadas.
- Mejorar: la portada era una hoja técnica genérica; usar un visual del tema.

## 2026-12-08 · Qué es una skill
- Funcionó: panel de fechas a mitad de pantalla; personaje en escritorio para "tu negocio".
- Se vio mal: el pelo del personaje tapaba la cara; cubos genéricos en el isométrico.
- Mejorar: formas temáticas (doc, carpeta) y rostros siempre despejados.

## 2026-12-09 · Servidor con Node, Express y Supabase
- Funcionó: capturas oficiales con QR y pasos; código real por archivo; "Paso n de 5" arriba.
- Se vio mal: títulos invisibles en el look oscuro (bug del tema); tres escenas de código seguidas; voz local con anglicismos mal dichos.
- Mejorar: alternar código con otra escena cada dos; ampliar references/pronunciacion.json; personajes distintos en cada video.

## 2026-12-10 · AWS Amplify gratis y sin tarjeta
- Funcionó: datos verificados en la página oficial y el anuncio (frase "no credit card required" resaltada); acuarela para un tema técnico se ve distinta; formas nuevas (nube, candado).
- Se vio mal: el personaje de la portada se encimaba con el título (layout full); las capturas de AWS necesitan permitir *.awsstatic.com para tener estilos.
- Mejorar: en layout full, deja libre la mitad izquierda; verifica con capture.js que no salga "AVISO SIN ESTILOS" antes de usar una captura.
- (Revisión de la persona) El final con "sfess.com" se perdía en TODOS los videos: el loudnorm de la mezcla se comía los últimos 3 s. Arreglado con relleno antes de normalizar y limitador final; verificar siempre el final del MP4.
- (Revisión de la persona) Escenas quietas mucho tiempo: ahora hay deriva de cámara y aviso de huecos > 5 s. Portada sin personas, con logo oficial y fondo sobrio. Mapa real para regiones.

## 2026-12-11 · Coche real con Raspberry Pi, servidor y WebSockets
- Funcionó: diagrama con piezas reales (Fritzing) para "dentro del coche" y para la falla de conexión; código real por fragmentos con notas; forma iso nueva "car".
- Se vio mal: la escena compare se queda ~10 s sin novedades (no tiene anclas por elemento); varias escenas iso aparecen vacías hasta la primera palabra ancla.
- Mejorar: que la primera pieza de cada escena entre en el primer segundo; agregar anclas "at" por elemento a compare.
