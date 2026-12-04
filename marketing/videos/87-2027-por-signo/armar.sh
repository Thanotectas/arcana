#!/usr/bin/env bash
# Serie 87 · «2027 por signo». Uso: armar.sh <es|ar|hi> <signo> → salidas/2027-<signo>-<idioma>.mp4
# Tiempos en tiempos.txt; textos en datos.js; voz en voz/<idioma>-<signo>.mp3. Fondo: las 4 escenas realistas de Sibila,
# en un orden distinto por signo, ralentizadas con cuadros intermedios.
set -euo pipefail
IDIOMA="$1"; SIGNO="$2"; DIR="$(cd "$(dirname "$0")" && pwd)"; T="$(mktemp -d)"; mkdir -p "$DIR/salidas"; SALIDA="$DIR/salidas/2027-$SIGNO-$IDIOMA.mp4"
read -r T1 T2 T3 TK TC FIN <<< "$(awk -v i="$IDIOMA" -v s="$SIGNO" '$1==i && $2==s {print $3,$4,$5,$6,$7,$8}' "$DIR/tiempos.txt")"
[ -n "${FIN:-}" ] || { echo "faltan tiempos para $IDIOMA $SIGNO"; exit 1; }
read -r F CAPAS C1 C2 C3 <<< "$(python3 -c "
v=[float(x)+0.2 for x in '$T1 $T2 $T3 $TK $TC $FIN'.split()];F=round(v[5]+1.3,2)
print(F, ','.join(f'{x:.2f}' for x in v[:5]+[F]), round(v[0],2), round(v[2],2), round(v[4],2))")"
# 8 escenas: A-D (realistas de Flow, 4 s) y V1-V4 (Gemini: almanaque, vela, estrella, astrolabio; 10 s, recortadas a
# vertical). Cada signo toma 4 distintas, en un orden fijo por signo, con al menos dos de las nuevas.
ORDEN=$(python3 -c "
import random;r=random.Random('$SIGNO');n=['V1','V2','V3','V4'];v=['A','B','C','D'];o=r.sample(n,2)+r.sample(v,1)+r.sample([x for x in n+v if x not in []],8)
s=[];[s.append(x) for x in o if x not in s];print(' '.join(s[:4]))")
X=0.6; i=0
LARGOS=$(python3 -c "c=[0,$C1,$C2,$C3,$F];print(' '.join(str(round(c[i+1]-c[i]+($X if i<3 else 0),3)) for i in range(4)))")
for LG in $LARGOS; do
  CL=$(echo $ORDEN | cut -d' ' -f$((i+1)))
  DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$DIR/clips/$CL.mp4"); FAC=$(python3 -c "print(round(max(1.0,$LG/$DUR),4))")
  ffmpeg -nostdin -loglevel error -y -i "$DIR/clips/$CL.mp4" -an -vf "scale=1080:1920:flags=lanczos,setpts=$FAC*PTS,minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:vsbmc=1,format=yuv420p,trim=0:$LG,setpts=PTS-STARTPTS" -c:v libx264 -crf 14 -preset fast "$T/s$i.mp4" &
  i=$((i+1))
done; wait
ffmpeg -nostdin -loglevel error -y -i "$T/s0.mp4" -i "$T/s1.mp4" -i "$T/s2.mp4" -i "$T/s3.mp4" -filter_complex "\
[0:v][1:v]xfade=transition=fade:duration=$X:offset=$C1[ab];[ab][2:v]xfade=transition=fade:duration=$X:offset=$C2[abc];\
[abc][3:v]xfade=transition=fade:duration=$X:offset=$C3,trim=0:$F[v]" -map "[v]" -c:v libx264 -crf 14 -preset fast "$T/base.mp4"
NODE_PATH="$(npm root -g)" node "$DIR/cuadros.cjs" "$DIR/capas.html#$IDIOMA,$SIGNO,$CAPAS" "$T/c" "$F"
KB=$(python3 -c "print(int((9.0*8*1024)/$F - 140))")
FA="[2:a]adelay=200|200,apad,atrim=0:$F,afade=t=out:st=$(python3 -c "print($F-.6)"):d=0.6[a]"
ffmpeg -nostdin -loglevel error -y -i "$T/base.mp4" -framerate 30 -i "$T/c/%05d.png" -filter_complex "[0:v][1:v]overlay=0:0,format=yuv420p[v]" -map "[v]" -c:v libx264 -preset slow -b:v ${KB}k -pass 1 -passlogfile "$T/p" -an -t $F -f mp4 /dev/null
ffmpeg -nostdin -loglevel error -y -i "$T/base.mp4" -framerate 30 -i "$T/c/%05d.png" -i "$DIR/voz/$IDIOMA-$SIGNO.mp3" -filter_complex "[0:v][1:v]overlay=0:0,format=yuv420p[v];$FA" -map "[v]" -map "[a]" -c:v libx264 -preset slow -b:v ${KB}k -pass 2 -passlogfile "$T/p" -c:a aac -b:a 128k -t $F -movflags +faststart "$SALIDA"
rm -rf "$T"; echo "listo: $SALIDA ($F s, $(du -h "$SALIDA" | cut -f1))"
