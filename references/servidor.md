# Hacer videos en un servidor (OpenCode, Claude Code u otro agente)

## Requisitos
Ubuntu 22.04/24.04, 4 vCPU, 8 GB RAM, sin GPU. Node 20+, Python 3.10+, ffmpeg, git.

```bash
git clone https://github.com/spmSfess/video-sfess-creator ~/.config/opencode/skills/sfess-video-studio
bash ~/.config/opencode/skills/sfess-video-studio/scripts/setup.sh
```
Voz: `ELEVENLABS_API_KEY` y `ELEVENLABS_VOICE_ID` como variables de entorno (nunca en archivos). Sin ellas se usa la voz local gratis.

## Flujo recomendado (con aprobación humana)
1. El agente elige plantilla, investiga con fuentes y escribe `guion.txt` + `spec.json`:
   `opencode run "Con la skill sfess-video-studio, haz un video sobre <tema>. Lee assets/historial.json y references/lecciones.md, inventa una secuencia nueva (usa templates/proyectos solo como ejemplos de sintaxis), agrega algo nuevo al motor si hace falta, valida con scripts/validar.py y corre scripts/video.sh <proyecto> borrador."`
2. Tú revisas el guion y `hoja.jpg` (por ejemplo, con `scp` o un enlace).
3. `bash scripts/video.sh <proyecto> final` → `video.mp4`.
4. Descarga: `scp usuario@servidor:~/videos/<proyecto>/video.mp4 .` o súbelo con rclone a tu nube.

## Qué modelo usar
El modelo solo planea y escribe (guion, spec, código de ejemplo); el render y la voz los hacen los scripts sin IA.
Un modelo fuerte para el guion y el plan da la calidad; los modelos muy chicos cometen errores en el JSON (el validador los detecta y el agente puede corregirlos, pero repiten escenas y simplifican).

## Monetización (YouTube)
- Evita "contenido no auténtico": revisa cada guion, agrega tu opinión o experiencia, usa tu voz cuando puedas y varía looks y tipos de animación.
- Datos siempre con fuente. Capturas e iconos siempre oficiales.
