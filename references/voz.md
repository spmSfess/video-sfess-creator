# Voz realista: cómo hacerla

## Qué usar (de mejor a respaldo)
1. **ElevenLabs con tu propia voz clonada** (Professional Voice Clone). Es lo más realista y además le da identidad al canal: todos los videos suenan a la misma persona. Se graban ~30 min o más de audio limpio una sola vez en la app de ElevenLabs.
2. **ElevenLabs con una voz de la biblioteca** en español (elige el acento del público: México, España o neutro). Usa el modelo expresivo más nuevo que acepte etiquetas de emoción. Hoy es `eleven_v3`, y ya aparece un `eleven_v4`; compruébalo con `python3 scripts/tts_elevenlabs.py --models`.
3. **Alternativas con API:** Gemini TTS (puntúa muy alto en rankings generales y acepta indicaciones de estilo) y OpenAI `gpt-4o-mini-tts` (acepta instrucciones de tono). Ninguna da tiempos por carácter, así que los subtítulos se alinean por pausas con `timing.py --audio` (tiempos estimados).
4. **Sin costo, local:** Kokoro, Fish Audio o Qwen3-TTS. Sirven para avances; en español suenan menos naturales que ElevenLabs.

Con ElevenLabs por API, los subtítulos quedan **exactos**: `tts_elevenlabs.py` guarda la alineación por caracteres y `make_video.sh` la usa sola. Si el entorno bloquea `api.elevenlabs.io`, pide la credencial (el proxy la inyecta) o que la persona genere el MP3 en la app y lo suba como `voz.mp3`.

## Cómo escribir para que suene humano
- **Escribe como hablas, no como redactas:** "Mira esto", "¿Y sabes qué?", "O sea…", tuteo, frases de 6–14 palabras.
- **Una idea por frase.** Si una frase necesita coma y "que" dos veces, pártela.
- **Pausas con puntuación:** `…` para suspenso, `—` para un giro, punto para respirar. Párrafo nuevo = pausa larga.
- **Etiquetas de emoción** al inicio del párrafo y solo donde cambia el tono: `[curious]`, `[excited]`, `[serious]`, `[warm]`, `[whispers]`, `[laughs]`, `[sighs]`. Una o dos por párrafo; demasiadas suenan actuadas.
- **Énfasis:** una sola PALABRA en mayúsculas por frase como máximo (el modelo la remarca).
- **Pronunciación:** números con letra, siglas y comandos como se dicen, con lo que va en pantalla: `{erre ge|rg}`, `{ge pe te cinco|GPT-5}`, `{dos mil veintiséis|2026}`, `{ce ve e|CVE}`. Nombres en inglés: escríbelos como suenan si la voz los dice mal.
- **Variar el ritmo:** alterna frases cortas y medianas; una pregunta cada 2–3 párrafos.

## Ajustes
- Estabilidad: **0.4–0.5** (natural y expresiva). Más baja = más actuada e inestable; más alta = plana.
- Similitud: 0.8. Velocidad: **1.0** (1.05 para shorts muy dinámicos).
- Prueba siempre el primer párrafo antes de generar todo: si suena raro, ajusta el texto, no los parámetros.

## Tu propia grabación (si prefieres tu voz real)
Habitación con cosas blandas (ropa, cortinas), micrófono a un palmo, en un solo archivo, con 1 s de silencio entre párrafos (así el corte por pausas sale perfecto). Lee el guion tal cual. La normalización (`highpass` + `loudnorm`) la hace `sfx.py`.

## Lo que hace la mezcla automáticamente
Voz normalizada, música que baja sola cuando hablas (ducking), efectos 10 dB por debajo y salida a −14 LUFS (estándar de YouTube y redes). Nunca prometas cómo suena: se miden niveles, no se escucha. Pide a la persona que lo escuche.
