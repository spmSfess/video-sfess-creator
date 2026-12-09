#!/usr/bin/env bash
# Todo el proceso en una orden.
#   bash make_video.sh <proyecto> preview          -> tiempos estimados + hoja de contactos (sin render completo)
#   bash make_video.sh <proyecto> final [voz.mp3]  -> tiempos (con audio si hay) + render + mezcla + MP4 + verificaciones
set -e
SK="$(cd "$(dirname "$0")/.." && pwd)"; P="$(cd "$1" && pwd)"; MODE="${2:-preview}"; VOZ="${3:-}"
[ -z "$VOZ" ] && [ -f "$P/voz.mp3" ] && VOZ="$P/voz.mp3"
# correcciones manuales de cortes de párrafo (p. ej. "7=66.75"), una línea en $P/starts.txt
STARTS=""; [ -f "$P/starts.txt" ] && STARTS="$(tr -d '\n ' < "$P/starts.txt")"
if [ -f "$P/alignment.json" ] && [ -n "$VOZ" ]; then python3 "$SK/scripts/timing.py" "$P/guion.txt" --audio "$VOZ" --alignment "$P/alignment.json" -o "$P/words.json"
elif [ -n "$VOZ" ]; then python3 "$SK/scripts/timing.py" "$P/guion.txt" --audio "$VOZ" ${STARTS:+--starts "$STARTS"} -o "$P/words.json"
else python3 "$SK/scripts/timing.py" "$P/guion.txt" --estimate -o "$P/words.json"; fi
python3 "$SK/scripts/build.py" "$P" | tee "$P/timeline.txt"
# instantes de revisión: inicio, mitad y transición de cada escena + cierre
SNAPS=$(python3 - "$P" <<'PY'
import json,sys; S=json.loads(open(sys.argv[1]+'/render/spec.js').read()[12:-1]); ts=[]
for i,s in enumerate(S['scenes']):
    ts += [s['start']+.6, (s['start']+s['end'])/2]
    if i: ts.append(s['start']+.05)
o=S['outro']['start']; ts += [o+.6,o+2.2,o+4,o+6.5]
print(','.join(f'{t:.2f}' for t in sorted(ts)))
PY
)
D="$P/snaps_$(date +%H%M%S)"; node "$SK/scripts/render.js" "$P" --snaps "$SNAPS" --snapdir "$(basename "$D")"
N=$(ls "$D"/*.jpg | wc -l); ROWS=$(( (N + 4) / 5 ))
ffmpeg -v error -y -pattern_type glob -i "$D/*.jpg" -vf "scale=400:-1,tile=5x${ROWS}:padding=6" -frames:v 1 "$P/hoja.jpg"
echo "hoja de contactos: $P/hoja.jpg  (revísala antes del render final)"
[ "$MODE" = "final" ] || exit 0
F="$P/frames_$(date +%H%M%S)"; node "$SK/scripts/render.js" "$P" --out "$(basename "$F")"
python3 "$SK/scripts/sfx.py" "$P" ${VOZ:+--voice "$VOZ"}
ffmpeg -v error -y -framerate 30 -i "$F/%05d.jpg" -i "$P/audio/mix.wav" -map 0:v -map 1:a -c:v libx264 -preset veryfast -crf 24 \
  -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart "$P/video.tmp.mp4" && mv "$P/video.tmp.mp4" "$P/video.mp4"
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$P/video.mp4")
ffmpeg -v error -y -ss "$(python3 -c "print($DUR-1.2)")" -i "$P/video.mp4" -frames:v 1 "$P/fin.png"
echo "MP4: $P/video.mp4  ($(du -h "$P/video.mp4" | cut -f1), ${DUR}s)"
ffmpeg -nostats -i "$P/video.mp4" -af ebur128 -f null - 2>&1 | grep -A1 "Integrated loudness" | tail -1 | sed "s/^ */sonoridad integrada: /"
python3 -c "import cv2;print('QR ->',cv2.QRCodeDetector().detectAndDecode(cv2.imread('$P/fin.png'))[0] or 'NO SE LEE')" 2>/dev/null || echo "QR: sin opencv, revisa fin.png a ojo"
python3 "$SK/scripts/registrar.py" "$P" || true
echo "Escribe 2-3 lecciones de este video en references/lecciones.md (qué funcionó, qué se vio mal, qué mejorar)."
