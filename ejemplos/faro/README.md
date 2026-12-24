# Faro · video demo

Segundo video de "creo un juego en la nube". Se arma con el mismo motor del video de Terrón (`ejemplos/terron`).

- `juego/Faro-nota.jsx`: el juego tal como está en la nota de SFESS (46 KB).
- `juego/Faro-grabacion.jsx`: la versión de desarrollo, con piloto automático y modo `?rec` para grabar tomas.
- `captura/foot.mjs`: graba tomas reales del juego en Chromium sin cabeza (WebGL por SwiftShader).
- `render/align.py`: alinea el guion a la voz por pausas (sin transcriptor) y escribe `timeline.json`.
- `render/head.js` + `render/scenes.js`: el video. `cat head.js scenes.js > main.js`.
- `render/seg.json`: qué cuadro de cada toma usa cada escena.
- `audio/build_audio.py`: tormenta en el gancho, mar de fondo, música en re menor, sonidos beUI y la voz.
- `guion-voz.txt`: guion para ElevenLabs (sin la etiqueta [whispers], que ya no se usa).

Pasos: grabar tomas con `foot.mjs`, `python3 render/align.py`, `node captura/render.mjs --w 4`, `python3 audio/build_audio.py voz.mp3`, y unir con ffmpeg.
