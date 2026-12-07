#!/usr/bin/env bash
# Crea la carpeta de un video con la plantilla del formato.
#   bash new_project.sh conocimiento|noticia|repo  ~/videos/2026-12-07-tema
set -e
SK="$(cd "$(dirname "$0")/.." && pwd)"; T="$1"; P="$2"
case "$T" in conocimiento|noticia|repo) ;; *) echo "tipo: conocimiento | noticia | repo"; exit 1;; esac
mkdir -p "$P/caps" "$P/assets"
[ -f "$P/guion.txt" ] || cp "$SK/templates/guion-$T.txt" "$P/guion.txt"
[ -f "$P/spec.json" ] || cp "$SK/templates/spec-$T.json" "$P/spec.json"
echo "proyecto listo en $P  (edita guion.txt y spec.json)"
