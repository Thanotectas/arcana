#!/usr/bin/env bash
# Video 83 · Sibila baila, versión REALISTA y corta (≈25 s): el estribillo de «Mira tu cielo» con las 4 escenas
# realistas de Flow (clips/A-D, ≈4 s cada una, retrato sibila-real-referencia-joven.jpg), una por línea del estribillo.
# Uso: armar.sh [es | ar | hi] → 83-sibila-baila-real-es.mp4
set -euo pipefail
IDIOMA="${1:-es}"; DIR="$(cd "$(dirname "$0")" && pwd)"; T="$(mktemp -d)"; SALIDA="$DIR/83-sibila-baila-real-$IDIOMA.mp4"
# Inicio de las 4 líneas del estribillo en la canción (s)
case "$IDIOMA" in
 es) L="22.8 27.6 32.5 37.0";;
 ar) L="25.0 30.0 35.3 39.8";;
 hi) L="24.2 29.3 34.1 38.5";;
esac
read -r L1 L2 L3 L4 <<< "$L"
OFF=$(python3 -c "print(round($L1-1.5,2))"); F=$(python3 -c "print(round(45-$OFF+2.5,2))"); CIERRE=$(python3 -c "print(round($F-3.0,2))"); X=0.6
C1=$(python3 -c "print(round($L2-$OFF-0.2,2))"); C2=$(python3 -c "print(round($L3-$OFF-0.2,2))"); C3=$(python3 -c "print(round($L4-$OFF-0.2,2))")
LARGOS=$(python3 -c "c=[0,$C1,$C2,$C3,$F];print(' '.join(str(round(c[i+1]-c[i]+($X if i<3 else 0),3)) for i in range(4)))")
i=0
for LG in $LARGOS; do
  CL=$(echo A B C D | cut -d' ' -f$((i+1)))
  DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$DIR/clips/$CL.mp4")
  FAC=$(python3 -c "print(round($LG/$DUR,4))")
  ffmpeg -nostdin -loglevel error -y -i "$DIR/clips/$CL.mp4" -an -vf "scale=1080:1920:flags=lanczos,setpts=$FAC*PTS,minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:vsbmc=1,format=yuv420p,trim=0:$LG,setpts=PTS-STARTPTS" -c:v libx264 -crf 14 -preset fast "$T/$CL.mp4" &
  i=$((i+1))
done; wait
ffmpeg -nostdin -loglevel error -y -i "$T/A.mp4" -i "$T/B.mp4" -i "$T/C.mp4" -i "$T/D.mp4" -filter_complex "\
[0:v][1:v]xfade=transition=fade:duration=$X:offset=$C1[ab];[ab][2:v]xfade=transition=fade:duration=$X:offset=$C2[abc];\
[abc][3:v]xfade=transition=fade:duration=$X:offset=$C3,trim=0:$F[v]" -map "[v]" -c:v libx264 -crf 14 -preset fast "$T/base.mp4"
NODE_PATH="$(npm root -g)" node "$DIR/cuadros.cjs" "$DIR/capas.html#$IDIOMA,$CIERRE,$F,$OFF" "$T/c" "$F"
KB=$(python3 -c "print(int((9.2*8*1024)/$F - 140))")
FA="[2:a]atrim=start=$OFF,asetpts=PTS-STARTPTS,afade=t=in:d=0.6,apad,atrim=0:$F,afade=t=out:st=$(python3 -c "print($F-2.0)"):d=2.0[a]"
ffmpeg -nostdin -loglevel error -y -i "$T/base.mp4" -framerate 30 -i "$T/c/%05d.png" -filter_complex "[0:v][1:v]overlay=0:0,format=yuv420p[v]" -map "[v]" -c:v libx264 -preset slow -b:v ${KB}k -pass 1 -passlogfile "$T/p" -an -t $F -f mp4 /dev/null
ffmpeg -nostdin -loglevel error -y -i "$T/base.mp4" -framerate 30 -i "$T/c/%05d.png" -i "$DIR/cancion/$IDIOMA.mp3" -filter_complex "[0:v][1:v]overlay=0:0,format=yuv420p[v];$FA" -map "[v]" -map "[a]" -c:v libx264 -preset slow -b:v ${KB}k -pass 2 -passlogfile "$T/p" -c:a aac -b:a 128k -t $F -movflags +faststart "$SALIDA"
rm -rf "$T"; echo "listo: $SALIDA ($F s, $(du -h "$SALIDA" | cut -f1))"
