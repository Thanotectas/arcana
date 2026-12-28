#!/usr/bin/env bash
# Reel animado «¿Qué carta del tarot eres?» (15 s). Uso: ./armar.sh es|ar|hi|en|tr → ../que-carta-eres-<L>.mp4
set -e
cd "$(dirname "$0")"; L=$1; T=$(mktemp -d)
node cuadros.cjs $L $T 15
ffmpeg -nostdin -v error -y -framerate 30 -i $T/%05d.jpg -ss 100 -t 15 -i ../../../series/sibila-historia/musica/where-the-river-bends.mp3 \
  -filter_complex "[0:v]format=yuv420p,fade=t=in:d=0.4,fade=t=out:st=14.4:d=0.6[v];[1:a]volume=0.55,afade=t=in:d=1,afade=t=out:st=13:d=2[a]" \
  -map "[v]" -map "[a]" -c:v libx264 -preset slow -crf 21 -c:a aac -b:a 128k -movflags +faststart -t 15 ../que-carta-eres-$L.mp4
rm -rf $T; echo "que-carta-eres-$L.mp4 $(stat -c%s ../que-carta-eres-$L.mp4)"
