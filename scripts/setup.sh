#!/usr/bin/env bash
# Prepara el entorno para sfess-video-studio. Idempotente.
set -e
need(){ command -v "$1" >/dev/null || { echo "FALTA: $1 ($2)"; MISSING=1; }; }
need ffmpeg "apt-get install -y ffmpeg"; need ffprobe "viene con ffmpeg"; need node "Node 18+"; need python3 "Python 3.9+"
python3 -c "import numpy" 2>/dev/null || pip install numpy --break-system-packages -q
python3 -c "import qrcode" 2>/dev/null || pip install qrcode --break-system-packages -q
python3 -c "import cv2" 2>/dev/null || pip install opencv-python-headless --break-system-packages -q || echo "opcional: sin opencv no se verifica el QR"
node -e "require('playwright')" 2>/dev/null || { echo "Instalando playwright (si ya hay Chromium preinstalado, usa ese: no corras 'playwright install')"; npm i -g playwright >/dev/null; }
[ -z "$MISSING" ] && echo "listo: ffmpeg, node+playwright, numpy, qrcode" || exit 1
