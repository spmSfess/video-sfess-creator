# Escena `ide`: tutoriales dentro de una compu real

Para tutoriales profesionales de programación (Script Tips). Todo se ve **dentro de una app real**: escritorio con barra de menú y dock, y un editor tipo VS Code con explorador, pestañas, números de línea, terminal y barra de estado. El mouse se mueve y da clics, los archivos aparecen al crearse, el código se escribe en vivo y la cámara se acerca a lo que pasa. Las notas son tarjetas estilo Apple (vidrio oscuro, icono redondo con degradado y una línea fina hasta el código).

En los demás videos (explicativos, anuncios) se usan `code` y `terminal`, que van sobre shader y se ven bien así.

Ejemplo completo y probado: `templates/demo-tutorial-ide/` (paso 1 de un proyecto de Node, 40.5 s).

## Reglas
- Lo que se ve debe ser **real, tal cual**: comandos que existen, salida copiada de una corrida real (rutas, número de paquetes), archivos que de verdad tiene el repo del tutorial.
- Claves y secretos siempre enmascarados: `sk-ant-••••••••` pegado con `"paste": true`.
- Una idea por nota, máximo 6 palabras, con `*resaltado*` en lo importante.
- Tiempos `t` en segundos **desde el inicio de la escena**. En `term`, `mouse`, `notes`, `cam` y `saves` también puedes poner `"at": "palabra del guion"` y build.py lo convierte en `t` según la voz.

## Campos de la escena
| Campo | Qué es |
|---|---|
| `workspace` | Nombre de la carpeta abierta (raíz del explorador y título de la ventana). |
| `crumb` | Carpetas de las migas de pan antes del archivo, p. ej. `["mi-app"]`. |
| `idle` | Prompt que queda en la terminal al final, p. ej. `"mi-app %"`. |
| `term` | Líneas de terminal: `{"cmd", "t", "cps", "p"}` (comando que se escribe, con su prompt `p`) o `{"out", "t", "color"}` (salida). |
| `tree` | Archivos y carpetas del explorador: `{"name", "depth", "kind":"dir", "at", "openAt", "flash"}`. `at` = cuándo aparece, `openAt` = cuándo se abre la carpeta, `flash` = parpadeo al aparecer. El orden de la lista es el orden en pantalla. |
| `newfile` | Caja para escribir el nombre de un archivo nuevo: `{"t0", "t1", "name", "depth", "before", "cps"}` (`before` = encima de qué archivo sale). |
| `open` | Abrir un archivo en pestaña: `{"file", "t"}`. |
| `docs` | Contenido de cada archivo: `{"archivo": {"init": "texto inicial", "ops": [...]}}`. |
| `ops` | Ediciones en orden: `{"t", "at":[línea, col], "pre", "text", "cps"}` escribe en esa posición (`col: -1` = final de línea; `pre` entra de golpe, como un Enter con sangría); `{"t", "sel":[l0,c0,l1,c1], "selD", "text"}` selecciona y reemplaza escribiendo; `"paste": true` pega todo de una vez; `"wait"` espera antes de escribir. |
| `saves` | Guardados `{"file", "t"}`: el punto de "sin guardar" de la pestaña cambia a ×. |
| `mouse` | Movimientos `{"t", "to", "click", "mv"}`. `to`: `"tree:archivo"`, `"newfile"`, `"term"`, `"code:archivo:línea[:col]"` o `[x, y]`. `mv` = duración del movimiento. |
| `cam` | Cámara con resorte `{"t", "on", "z", "follow"}`. `on`: `all`, `term`, `editor`, `tree`, `left`, `code` (de cerca a las líneas de un archivo corto). `follow: true` sigue el cursor sin perder los números de línea. |
| `notes` | Tarjetas `{"t", "d", "file", "lines":[ini, fin], "note", "icon"}`. `icon`: `info` (azul, por defecto), `key` (naranja), `lock` (verde), `bolt` (morado), `check`. `*texto*` = azul, `~texto~` = rojo. |

## Ritmo que funciona (de la muestra del paso 1)
- Comando: la cámara sigue la terminal (`term` + `follow`) y se aleja a `left` cuando sale el resultado, para ver el archivo nuevo en el explorador.
- Editar: clic en el archivo, `editor` con `follow` mientras se escribe, nota 1.4 s después de terminar, guardado al final.
- Archivos cortos (.env, .gitignore): `code` para que la nota no quede lejos del texto.
- Cerrar en `all` para ver el proyecto completo.

## Render
- Con Chromium: `bash scripts/make_video.sh <proyecto> final` como siempre.
- Sin navegador (cuando el entorno no deja bajar Chromium): `npm i @napi-rs/canvas` y `node scripts/render_sin_navegador.js <proyecto>`; luego `sfx.py` y ffmpeg (pasos en `templates/demo-tutorial-ide/LEEME.txt`). La escena `ide` es 100 % Canvas 2D, así que sale idéntica.
- Para la escena sola, sin cierre: `"outro": {"start": 99}` en el spec y corta el MP4 con `-t`.
