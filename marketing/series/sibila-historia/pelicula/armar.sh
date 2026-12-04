#!/usr/bin/env bash
# «El almanaque de Sibila» · película: los 5 episodios seguidos, sin las tarjetas de «próximo episodio» (salvo el cierre del 5).
# Uso: ./armar.sh [es|ar|hi] [hq] → pelicula-<idioma>.mp4 (< 10 MB, 720x1280) o, con hq, pelicula-<idioma>-hq.mp4 (1080x1920, para YouTube).
set -e
cd "$(dirname "$0")"
L=${1:-es}; T=$(mktemp -d)
CORTES=(45.4 47.6 47.6 48.2 44.33)
IN=""; F=""
for i in 0 1 2 3 4; do
  e=$((i+1)); c=${CORTES[$i]}; IN="$IN -i ../ep$e/ep$e-$L.mp4"
  F="$F[$i:v]trim=0:$c,setpts=PTS-STARTPTS[v$i];[$i:a]atrim=0:$c,asetpts=PTS-STARTPTS,afade=t=out:st=$(echo "$c-0.6" | bc):d=0.6[a$i];"
done
F="$F[v0][a0][v1][a1][v2][a2][v3][a3][v4][a4]concat=n=5:v=1:a=1[v][a]"
ffmpeg -nostdin -v error -y $IN -filter_complex "$F" -map "[v]" -map "[a]" -c:v libx264 -crf 14 -preset fast -c:a aac -b:a 128k $T/todo.mp4
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $T/todo.mp4)
if [ "$2" = hq ]; then
  ffmpeg -nostdin -v error -y -i $T/todo.mp4 -c:v libx264 -crf 20 -preset slow -c:a copy -movflags +faststart pelicula-$L-hq.mp4; OUT=pelicula-$L-hq.mp4
else
  VB=$(python3 -c "print(int(9.0*8*1024*1024/$D/1000-64))")
  for p in 1 2; do ffmpeg -nostdin -v error -y -i $T/todo.mp4 -vf scale=720:1280:flags=lanczos -c:v libx264 -preset slow -tune film -b:v ${VB}k -pass $p -passlogfile $T/log -c:a aac -b:a 64k -movflags +faststart $( [ $p = 1 ] && echo "-an -f mp4 /dev/null" || echo "pelicula-$L.mp4" ); done; OUT=pelicula-$L.mp4
fi
rm -rf "$T"; ls -la $OUT; echo "duración $D s"
