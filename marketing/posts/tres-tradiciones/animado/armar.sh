#!/usr/bin/env bash
# Reel animado «Tu fecha en 3 tradiciones» (18 s): escena.html cuadro a cuadro + música de la serie de Sibila.
# Uso: ./armar.sh es|ar|hi → ../tres-tradiciones-<L>.mp4
set -e
cd "$(dirname "$0")"; L=$1; T=$(mktemp -d)
node cuadros.cjs $L $T 18
ffmpeg -nostdin -v error -y -framerate 30 -i $T/%05d.jpg -ss 60 -t 18 -i ../../../series/sibila-historia/musica/where-the-river-bends.mp3 \
  -filter_complex "[0:v]format=yuv420p,fade=t=in:d=0.5,fade=t=out:st=17.4:d=0.6[v];[1:a]volume=0.55,afade=t=in:d=1,afade=t=out:st=16:d=2[a]" \
  -map "[v]" -map "[a]" -c:v libx264 -preset slow -crf 21 -c:a aac -b:a 128k -movflags +faststart -t 18 ../tres-tradiciones-$L.mp4
rm -rf $T; echo "tres-tradiciones-$L.mp4 $(stat -c%s ../tres-tradiciones-$L.mp4) bytes"
