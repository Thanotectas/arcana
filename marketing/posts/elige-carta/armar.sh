#!/usr/bin/env bash
# Reels «Elige una carta» (15 s): escena.html cuadro a cuadro + música. Uso: ./armar.sh <edicion> <es|ar|hi|en|tr>
set -e
cd "$(dirname "$0")"; E=$1; L=$2; T=$(mktemp -d)
node cuadros.cjs $E $L $T 15
ffmpeg -nostdin -v error -y -framerate 30 -i $T/%05d.jpg -ss 20 -t 15 -i ../../series/sibila-historia/musica/where-the-river-bends.mp3 \
  -filter_complex "[0:v]format=yuv420p,fade=t=in:d=0.4,fade=t=out:st=14.4:d=0.6[v];[1:a]volume=0.55,afade=t=in:d=1,afade=t=out:st=13:d=2[a]" \
  -map "[v]" -map "[a]" -c:v libx264 -preset slow -crf 21 -c:a aac -b:a 128k -movflags +faststart -t 15 elige-$E-$L.mp4
rm -rf $T; echo "elige-$E-$L.mp4 $(stat -c%s elige-$E-$L.mp4)"
