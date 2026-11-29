#!/usr/bin/env bash
# Video 76 · Tres reels en hindi de los productos indios (Manglik, Sade Sati, Rashifal): las pantallas reales de
# miarcana.com/hi en un teléfono animado (dedo que toca, desplazamiento, rótulos) + voz de Sibila en hindi.
# Uso: armar.sh <manglik | sadesati | rashifal>  → 76-<producto>-hi.mp4
set -euo pipefail
P="$1"; DIR="$(cd "$(dirname "$0")" && pwd)"; T="$(mktemp -d)"; SALIDA="$DIR/76-$P-hi.mp4"
VOZ="$DIR/voz/$P.mp3"
F=$(python3 -c "print(round($(ffprobe -v error -show_entries format=duration -of csv=p=0 "$VOZ")+1.8,2))")
NODE_PATH="$(npm root -g)" node "$DIR/cuadros.cjs" "$DIR/capas.html#$P,$F" "$T/c" "$F"
KB=$(python3 -c "print(int((9.0*8*1024)/$F - 140))")
ffmpeg -nostdin -loglevel error -y -framerate 30 -i "$T/c/%05d.png" -vf format=yuv420p -c:v libx264 -preset slow -b:v ${KB}k -pass 1 -passlogfile "$T/p" -an -t $F -f mp4 /dev/null
ffmpeg -nostdin -loglevel error -y -framerate 30 -i "$T/c/%05d.png" -i "$VOZ" -filter_complex "[0:v]format=yuv420p[v];[1:a]adelay=500|500,apad,afade=t=out:st=$(python3 -c "print($F-.6)"):d=0.6[a]" -map "[v]" -map "[a]" -c:v libx264 -preset slow -b:v ${KB}k -pass 2 -passlogfile "$T/p" -c:a aac -b:a 128k -t $F -movflags +faststart "$SALIDA"
rm -rf "$T"; echo "listo: $SALIDA ($F s, $(du -h "$SALIDA" | cut -f1))"
