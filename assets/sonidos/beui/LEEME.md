# Sonidos de interfaz de beUI

49 sonidos cortos de [beUI](https://beui.dev/sounds) (MIT, Saurabh Chauhan) para cada clic, toque, deslizamiento o tarjeta de los videos. beUI los sintetiza en vivo con Web Audio; aquí se renderizan con el mismo motor portado a numpy (`scripts/beui_sonidos.py`), 4 variantes por sonido para que los repetidos no suenen a sello.

## Uso en un video
- **Automático** (kit `beui`, por defecto): tecleo (`type`), resaltados y listas (`pop`), clic del `cursor` (`tap`), `cam` con `scroll` (`swipe`), `insets` (`lift`), cierre promo (`type`, `tap`, `chime`).
- **A mano** en cualquier escena, anclado a la voz:
  ```json
  "sounds": [{"at": "pedido", "s": "send"}, {"at": "inventario+0.4", "s": "drop", "g": 0.8}]
  ```
- **Transiciones** (opcional, sutil): `"sfx": {"transiciones": "whisper"}` en el spec. Sin esto las transiciones siguen en silencio.
- **Sonido viejo**: `"sfx": {"kit": "clasico"}`.
- **Desde código**: `from beui_sonidos import sonido; x = sonido('tap')`.

## Cuál usar
| Momento | Sonido |
|---|---|
| Clic o toque | `tap`, `press`, `select`, `snap` |
| Tecleo | `type`, `tick` |
| Deslizar, scroll, carrusel | `swipe`, `navigate`, `whisper` |
| Abrir o crecer una vista, cajón, carpeta | `open`, `expand`, `reveal`, `lift` |
| Cerrar o encoger | `close`, `collapse`, `dismiss`, `dock` |
| Soltar algo, arrastrar a su lugar | `drop`, `snap`, `dock` |
| Enviar o recibir mensaje | `send`, `receive`, `bubble` |
| Listo, aprobado | `success`, `check`, `chime`, `star` |
| Aviso o notificación | `notify`, `ping`, `bell`, `warning` |
| Error | `error`, `buzz` |
| Conectar o desconectar (MCP, API, cable) | `connect`, `disconnect` |
| Interruptor | `toggle-on`, `toggle-off`, `switch`, `lock`, `unlock` |
| Dinero, venta | `coin` |
| Copiar, borrar, papelera | `copy`, `delete`, `trash` |
| Foto o captura | `shutter`, `camera` |
| Celebrar | `burst`, `heart`, `star` |
| Cuenta regresiva | `timer`, `refresh` |

## Regenerar
```bash
git clone --depth 1 https://github.com/starc007/ui-components /tmp/beui
node --experimental-strip-types scripts/beui_extraer.mjs /tmp/beui/lib/sounds 4   # recetas.json
python3 scripts/beui_sonidos.py --render                                          # WAV
python3 scripts/beui_sonidos.py --muestra /tmp/todos.wav                          # escuchar todos
```
