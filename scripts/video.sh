#!/usr/bin/env bash
# Un solo comando para el servidor: valida -> voz -> hoja de contactos -> (aprobación) -> video final.
#   bash scripts/video.sh <proyecto> borrador   -> valida, genera la voz si falta y la hoja de contactos (hoja.jpg)
#   bash scripts/video.sh <proyecto> final      -> lo mismo + render completo + mezcla + verificaciones -> video.mp4
# Voz: usa <proyecto>/voz.mp3 si existe (ElevenLabs o tu propia voz). Si no, genera una voz local gratis (Kokoro).
# El agente escribe guion.txt y spec.json (inventados para el tema; las plantillas son solo ejemplos); este script hace el resto.
set -e
SK="$(cd "$(dirname "$0")/.." && pwd)"; P="$(cd "$1" && pwd)"; MODO="${2:-borrador}"
echo "== 1/4 validando"; python3 "$SK/scripts/validar.py" "$P"
if [ ! -f "$P/voz.mp3" ]; then
  if [ -n "$ELEVENLABS_API_KEY" ] && [ -n "$ELEVENLABS_VOICE_ID" ]; then echo "== 2/4 voz ElevenLabs"; python3 "$SK/scripts/tts_elevenlabs.py" "$P/guion.txt" "$P" --voice "$ELEVENLABS_VOICE_ID"
  else echo "== 2/4 voz local (Kokoro, gratis)"; python3 "$SK/scripts/voz_local.py" "$P"; fi
else echo "== 2/4 voz: uso $P/voz.mp3"; fi
if [ "$MODO" = "final" ]; then echo "== 3-4/4 render final"; bash "$SK/scripts/make_video.sh" "$P" final
else echo "== 3/4 hoja de contactos"; bash "$SK/scripts/make_video.sh" "$P" preview; echo "Revisa $P/hoja.jpg y luego: bash scripts/video.sh $P final"; fi
