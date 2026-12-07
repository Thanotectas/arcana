#!/usr/bin/env bash
# Renderiza en orden todo lo que tenga voz y tiempos y aún no tenga video (se puede volver a lanzar sin repetir).
DIR="$(cd "$(dirname "$0")" && pwd)"
grep -v '^#' "$DIR/tiempos.txt" | while read -r L S _; do
  [ -f "$DIR/salidas/2027-$S-$L.mp4" ] && continue
  [ -f "$DIR/voz/$L-$S.mp3" ] || continue
  "$DIR/armar.sh" "$L" "$S" || echo "falló $L $S"
done
