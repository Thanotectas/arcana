#!/usr/bin/env bash
# Video 83 completo · Sibila baila (realista), toda la canción. Misma lógica que 82-sibila-baila/armar.sh.
# 4 escenas de Flow (clips/A-D) estiradas con cuadros intermedios a las secciones de la canción (cancion/<idioma>.mp3,
# ElevenLabs Music) + capas.html (letra karaoke, el signo que destella al nombrarse, cierre ARCANA · Sibila).
# Uso: armar.sh [es | ar | hi] → 82-sibila-baila-es.mp4
set -euo pipefail
IDIOMA="${1:-es}"; DIR="$(cd "$(dirname "$0")" && pwd)"; T="$(mktemp -d)"; SALIDA="$DIR/83-sibila-baila-real-completo-$IDIOMA.mp4"
# Cortes (s, tiempos de palabra de faster-whisper): primer signo → B · estribillo → C · tercera línea del estribillo → D
case "$IDIOMA" in
 es) CORTES="9.6 22.8 32.5";;
 ar) CORTES="9.3 25.0 35.3";;
 hi) CORTES="10.1 24.2 34.1";;
esac
F=47.8; CIERRE=44.3; X=0.6
read -r C1 C2 C3 <<< "$CORTES"
LARGOS=$(python3 -c "c=[0,$C1,$C2,$C3,$F];print(' '.join(str(round(c[i+1]-c[i]+($X if i<3 else 0),3)) for i in range(4)))")
i=0
for L in $LARGOS; do
  CL=$(echo A B C D | cut -d' ' -f$((i+1)))
  DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$DIR/clips/$CL.mp4")
  FAC=$(python3 -c "print(round($L/$DUR,4))")
  ffmpeg -nostdin -loglevel error -y -i "$DIR/clips/$CL.mp4" -an -vf "scale=1080:1920:flags=lanczos,setpts=$FAC*PTS,minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:vsbmc=1,scale=1080:1920:flags=lanczos,format=yuv420p,trim=0:$L,setpts=PTS-STARTPTS" -c:v libx264 -crf 14 -preset fast "$T/$CL.mp4" &
  i=$((i+1))
done; wait
O1=$(python3 -c "print($C1)"); O2=$(python3 -c "print($C2)"); O3=$(python3 -c "print($C3)")
ffmpeg -nostdin -loglevel error -y -i "$T/A.mp4" -i "$T/B.mp4" -i "$T/C.mp4" -i "$T/D.mp4" -filter_complex "\
[0:v][1:v]xfade=transition=fade:duration=$X:offset=$O1[ab];[ab][2:v]xfade=transition=fade:duration=$X:offset=$O2[abc];\
[abc][3:v]xfade=transition=fade:duration=$X:offset=$O3,trim=0:$F[v]" -map "[v]" -c:v libx264 -crf 14 -preset fast "$T/base.mp4"
NODE_PATH="$(npm root -g)" node "$DIR/cuadros.cjs" "$DIR/capas.html#$IDIOMA,$CIERRE,$F,0" "$T/c" "$F"
KB=$(python3 -c "print(int((9.4*8*1024)/$F - 140))")
FA="[2:a]apad,atrim=0:$F,afade=t=out:st=$(python3 -c "print($F-2.0)"):d=2.0[a]"
ffmpeg -nostdin -loglevel error -y -i "$T/base.mp4" -framerate 30 -i "$T/c/%05d.png" -filter_complex "[0:v][1:v]overlay=0:0,format=yuv420p[v]" -map "[v]" -c:v libx264 -preset slow -b:v ${KB}k -pass 1 -passlogfile "$T/p" -an -t $F -f mp4 /dev/null
ffmpeg -nostdin -loglevel error -y -i "$T/base.mp4" -framerate 30 -i "$T/c/%05d.png" -i "$DIR/cancion/$IDIOMA.mp3" -filter_complex "[0:v][1:v]overlay=0:0,format=yuv420p[v];$FA" -map "[v]" -map "[a]" -c:v libx264 -preset slow -b:v ${KB}k -pass 2 -passlogfile "$T/p" -c:a aac -b:a 128k -t $F -movflags +faststart "$SALIDA"
rm -rf "$T"; echo "listo: $SALIDA ($F s, $(du -h "$SALIDA" | cut -f1))"
