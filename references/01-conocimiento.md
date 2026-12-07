# Formato 1 · CONOCIMIENTO (enseñar un concepto)

**Promesa al espectador:** "En X minutos vas a entender algo que antes te parecía difícil".
**Por qué funciona:** se guarda y se comparte (señal fuerte para el algoritmo), y genera seguidores porque construye autoridad. Es el formato de **ciclo largo**: un buen video sigue sumando vistas meses después.

## Enfoque que vende
- **Un concepto por video.** "Qué es un embedding", no "Todo sobre IA". Si necesitas 3 conceptos, son 3 videos (y una serie).
- **Del problema al concepto, nunca al revés.** Abre con la situación donde el concepto importa ("¿Por qué ChatGPT sabe que *rey* y *reina* se parecen?"), y solo después da el nombre técnico.
- **Una metáfora visual fuerte** que el motor pueda dibujar: mapas, cajones, recetas, embudos, bloques que se apilan. La metáfora se ve primero; la definición después.
- **Demostración real al final del concepto:** 1 escena de `code` o `terminal` (o `browser` con una herramienta real) donde se ve funcionando. Lo abstracto + lo tangible = retención.
- **Nivel:** explica para alguien listo que no sabe del tema. Prohibido "como todos saben".

## Estructura (horizontal 2–4 min · vertical 45–75 s)
| Tramo | Horizontal | Vertical | Qué pasa | Escena típica |
|---|---|---|---|---|
| Gancho | 0–8 s | 0–3 s | Pregunta o afirmación contraintuitiva + promesa | `hook` (bg 3d) con `punch` |
| Contexto | 8–25 s | 3–10 s | Dónde te topas con esto en la vida real | `image`/`browser`/`stat` |
| Metáfora | 25–60 s | 10–25 s | La idea en una imagen simple | `flow`, `compare`, `bullets` |
| Concepto | 60–120 s | 25–45 s | Ahora sí: el nombre y cómo funciona por dentro | `flow`, `code`, `section` por paso |
| Demo | 120–160 s | 45–60 s | Verlo funcionar de verdad | `code` / `terminal` / `browser` |
| Remate | últimos 15 s | últimos 8 s | Frase que resume + "ahora ya sabes…" + pregunta | `section` + cierre |

Cambio visual cada **2–4 s** (algo entra, la cámara se mueve o hay un resaltado). Escena nueva cada 8–15 s.

## Ganchos (fórmulas + ejemplos)
1. **Contraintuitivo:** "Tu computadora no entiende palabras. Entiende *flechas*." (embeddings)
2. **Pregunta de curiosidad:** "¿Cómo sabe Spotify qué canción te va a gustar… antes que tú?"
3. **Error común:** "Si crees que *la nube* es un lugar, esto te va a volar la cabeza."
4. **Promesa con tiempo:** "En 60 segundos vas a entender qué es una API. Sin tecnicismos."
5. **Visual primero (sin hablar 1 s):** algo raro en pantalla + "Esto es lo que pasa cuando escribes una URL."
6. **Dato que incomoda:** "El 90 % de las contraseñas filtradas cabían en esta lista." (solo con fuente verificable)

Reglas del gancho: lo dice la voz **en el primer segundo**, lo refuerza el texto en pantalla (máx. 7 palabras), y promete algo que el video sí cumple.

## Técnicas de retención
- **Bucle abierto:** "y la tercera es la que nadie usa" → se paga al final.
- **Numerar:** "3 ideas" con `bullets` numerados; el número en pantalla ancla.
- **Re-gancho a mitad:** a los 40–50 % del video, una frase tipo "pero aquí viene lo interesante".
- **Pregunta final que provoca comentarios:** "¿Qué concepto quieres que explique después?"

## Título y miniatura
- Título = beneficio o curiosidad, < 60 caracteres: "Embeddings explicados con un mapa", "Qué es una API (en 60 s)".
- Miniatura: 1 objeto + 2–4 palabras grandes; usa el cuadro `poster` del video (el más legible).

## Ejemplos de temas que funcionan
- Qué es un embedding / por qué la IA "alucina" / cómo funciona HTTPS / qué hace un compilador
- Git en 3 comandos / qué es Docker con una analogía de contenedores de barco / recursión con muñecas rusas

## Ejemplo de guion corto (vertical, ~50 s)
```
[curious] Tu computadora no entiende palabras… entiende flechas.

[warm] Cuando le das la palabra "rey" a una IA, la convierte en una lista de números. Una flecha en un mapa gigante.

[excited] Y lo increíble: palabras con significado parecido… quedan cerca. "Rey" y "reina" son vecinas. "Rey" y "banana"… no tanto.

[serious] A esa flecha se le llama embedding. Es como la IA busca, recomienda y entiende contexto.

[warm] Mira: con tres líneas de código mides qué tan cerca están dos frases.

[curious] ¿Qué concepto de IA quieres que explique después? Te leo.
```
Escenas: `hook` (bg 3d) → `flow` (palabra → números → punto en mapa) → `compare` (cerca/lejos) → `section` ("Embedding") → `code` (3 líneas, cámara sigue la escritura) → `section` + cierre.
