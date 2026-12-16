# SFESS Video Studio

Una **skill para Claude** que funciona como una máquina de videos: le pides un video ("explícame qué es una API", "haz una demo de este repo", "noticia: Google parchó X") y te entrega un **MP4 terminado**. Incluye:
- guion para voz realista;
- capturas reales del navegador dentro de un teléfono, una laptop o un monitor;
- una cámara que sigue cada letra y cada clic;
- pizarra a mano, isométrico 3D y código real con notas;
- subtítulos palabra por palabra;
- el cierre de marca SFESS con QR.

Todo se dibuja con código: cada cuadro es una función pura del tiempo y se renderiza con Chromium a 60 cuadros por segundo aproximadamente.

## Instalar la skill

**En Claude.ai (web o app)**
1. Descarga `sfess-video-studio.skill` desde la sección *Releases* de este repo (o arma el paquete tú mismo, más abajo).
2. En Claude: *Settings → Capabilities → Skills → Upload skill* y elige el archivo. También puedes abrir el `.skill` en un chat y pulsar **Save skill**.

**En Claude Code (terminal)**
```bash
git clone https://github.com/spmSfess/video-sfess-creator.git ~/.claude/skills/sfess-video-studio
bash ~/.claude/skills/sfess-video-studio/scripts/setup.sh
```
Claude Code detecta la skill sola por su `SKILL.md`. Para actualizarla: `git -C ~/.claude/skills/sfess-video-studio pull`.

**Requisitos:** ffmpeg, Node 18+ con Playwright (Chromium), Python 3.9+ con `numpy` y `qrcode` (`opencv-python-headless` es opcional, para verificar el QR). `setup.sh` revisa e instala lo que falte.

**Armar el paquete `.skill`** (zip de la carpeta): `cd .. && zip -r sfess-video-studio.skill sfess-video-studio -x "*.git*"`.

## Cómo se usa
Habla con Claude normalmente: *"Hazme un video educativo de 60 s sobre qué es un embedding, vertical"* o *"Una demo estilo publicidad de este repo: URL"*. La skill:
1. Pregunta lo que falte: tema, estilo (**educativo** o **demo/publicidad**), formato, duración y voz.
2. Investiga y te **propone** 3 ganchos, las escenas y el guion. Espera tu visto bueno.
3. Captura las páginas reales, arma las escenas con componentes del diccionario, te muestra una **hoja de revisión** y renderiza.
4. Te entrega el MP4 (y, si lo pides, un **artículo** para tu web).

**Voz:** lo más realista es ElevenLabs, ideal con tu voz clonada. Con API los subtítulos quedan exactos. También sirve un MP3 que generes en la app o tu propia grabación. Detalles en `references/voz.md`.

## Cómo funciona por dentro
```
guion.txt ──timing.py──▶ words.json ─┐
spec.json (escenas) ─────────────────┼─build.py──▶ render/ (motor + spec.js) ──render.js──▶ cuadros JPG
caps/*.png (capture.js) ─────────────┘                                                       │
voz.mp3 ──sfx.py (música + efectos + mezcla)──▶ mix.wav ─────────────ffmpeg─────────────────▶ video.mp4
```
- `engine/core.js`: núcleo (tipografía, texto en máscara, fondos y shaders, cámara con resorte, escenario 3D).
- `engine/components/`: **diccionario de componentes reutilizables** (escenas y aparatos). Cada archivo lleva su ficha `@componente`.
- `engine/components/CATALOGO.md`: el diccionario generado de esas fichas: qué es cada componente, cuándo usarlo y un ejemplo.
- `engine/main.js`: orquestador (transiciones, subtítulos, cierre de marca, `RENDER(t)`).
- `scripts/`:
  - `capture.js`: capturas reales y coordenadas de los elementos.
  - `timing.py`: tiempos por palabra.
  - `build.py`: arma el render y regenera el diccionario.
  - `render.js`: cuadros en paralelo.
  - `render_sin_navegador.js`: los mismos cuadros sin Chromium (con `@napi-rs/canvas`), para cuando no se puede instalar el navegador.
  - `sfx.py`: audio.
  - `tts_elevenlabs.py`: voz.
  - `make_video.sh`: todo el proceso en una orden.
  - `catalog.py`: genera el diccionario.
- `references/`: guías de formatos, recorridos, voz, artículo y opciones del spec.
- `templates/`: guiones, specs de partida y demos probados.

## Crecer la máquina: componentes nuevos
Cada vez que un video necesita algo nuevo y reutilizable (un aparato, un tipo de gráfica, una escena):
1. Créalo en `engine/components/archivo.js`, como función de `t`, y regístralo con `DRAW.nombre = …`. Si es un aparato, va como entrada en `DEVICES` de `devices.js`.
2. Escribe su **ficha** al inicio del archivo:
   ```
   /** @componente nombre
    *  @tipo escena | ayuda
    *  @que qué es y qué hace
    *  @cuando cuándo usarlo
    *  @ejemplo {"type":"nombre", ...}
    */
   ```
3. Corre `python3 scripts/catalog.py`, y con `--check` comprueba que nada quede sin ficha.
4. Haz commit y `git push`. Desde ese momento, cualquier video y cualquier persona con la skill instalada lo puede usar.

## Licencias de terceros
Fuentes con licencia SIL OFL (sus archivos de licencia están en `engine/fonts/`): Instrument Sans, Geist Mono, JetBrains Mono y Nothing You Could Do. El archivo de ejemplo `templates/demo-recorrido/main.rs` pertenece a ripgrep (MIT/Unlicense).
