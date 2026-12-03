#!/usr/bin/env bash
# Video 84 · Huevo de Año Nuevo (la clara del 31 de diciembre a medianoche) → miarcana.com/huevo?anio=1. Solo español
# (tradición latinoamericana). Fondo: escenas realistas de Sibila (83: D brillo dorado, A cartas, C rueda, D de nuevo).
set -euo pipefail
DIR="$(cd "$(dirname "$0")" && pwd)"; T="$(mktemp -d)"; SALIDA="$DIR/84-huevo-anio-nuevo-es.mp4"
# Voz (tiempos de palabra de ElevenLabs, +0,2 s): ¿Quieres · Echa · déjala · En la mañana · barco · casa · Flores · Y si no sabes · En miarcana · fin
M="3.44 5.76 8.32 10.72 13.12 14.96 17.12 19.36 23.36 26.24"
read -r F CAPAS C1 C2 C3 <<< "$(python3 -c "
v=[float(x)+0.2 for x in '$M'.split()];F=round(v[9]+1.4,2)
print(F, ','.join(f'{x:.2f}' for x in v[:9]+[F]), v[1], v[4], v[7])")"
X=0.6; i=0
LARGOS=$(python3 -c "c=[0,$C1,$C2,$C3,$F];print(' '.join(str(round(c[i+1]-c[i]+($X if i<3 else 0),3)) for i in range(4)))")
for LG in $LARGOS; do
  CL=$(echo D A C D | cut -d' ' -f$((i+1)))
  DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$DIR/clips/$CL.mp4"); FAC=$(python3 -c "print(round($LG/$DUR,4))")
  ffmpeg -nostdin -loglevel error -y -i "$DIR/clips/$CL.mp4" -an -vf "scale=1080:1920:flags=lanczos,setpts=$FAC*PTS,minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:vsbmc=1,format=yuv420p,trim=0:$LG,setpts=PTS-STARTPTS" -c:v libx264 -crf 14 -preset fast "$T/s$i.mp4" &
  i=$((i+1))
done; wait
ffmpeg -nostdin -loglevel error -y -i "$T/s0.mp4" -i "$T/s1.mp4" -i "$T/s2.mp4" -i "$T/s3.mp4" -filter_complex "\
[0:v][1:v]xfade=transition=fade:duration=$X:offset=$C1[ab];[ab][2:v]xfade=transition=fade:duration=$X:offset=$C2[abc];\
[abc][3:v]xfade=transition=fade:duration=$X:offset=$C3,trim=0:$F[v]" -map "[v]" -c:v libx264 -crf 14 -preset fast "$T/base.mp4"
NODE_PATH="$(npm root -g)" node "$DIR/cuadros.cjs" "$DIR/capas.html#$CAPAS" "$T/c" "$F"
KB=$(python3 -c "print(int((9.0*8*1024)/$F - 140))")
FA="[2:a]adelay=200|200,apad,atrim=0:$F,afade=t=out:st=$(python3 -c "print($F-.6)"):d=0.6[a]"
ffmpeg -nostdin -loglevel error -y -i "$T/base.mp4" -framerate 30 -i "$T/c/%05d.png" -filter_complex "[0:v][1:v]overlay=0:0,format=yuv420p[v]" -map "[v]" -c:v libx264 -preset slow -b:v ${KB}k -pass 1 -passlogfile "$T/p" -an -t $F -f mp4 /dev/null
ffmpeg -nostdin -loglevel error -y -i "$T/base.mp4" -framerate 30 -i "$T/c/%05d.png" -i "$DIR/voz/es.mp3" -filter_complex "[0:v][1:v]overlay=0:0,format=yuv420p[v];$FA" -map "[v]" -map "[a]" -c:v libx264 -preset slow -b:v ${KB}k -pass 2 -passlogfile "$T/p" -c:a aac -b:a 128k -t $F -movflags +faststart "$SALIDA"
rm -rf "$T"; echo "listo: $SALIDA ($F s, $(du -h "$SALIDA" | cut -f1))"
