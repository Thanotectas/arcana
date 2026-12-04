#!/usr/bin/env bash
# Episodio 1 de «El almanaque de Sibila»: une los 6 planos de Veo, la voz de Sibila (Marcela), música y subtítulos.
# Uso: ./armar.sh [es]  → ep1-<idioma>.mp4 (< 10 MB)
set -e
cd "$(dirname "$0")"
L=${1:-es}; R=../../../..; T=$(mktemp -d)
# En es la abuela habla con la voz de Veo (plano 1); en otros idiomas se silencia y entra voz/<idioma>/v1.mp3.
if [ -f voz/$L/v1.mp3 ]; then V1="-i voz/$L/v1.mp3"; P1=0; else V1="-f lavfi -t 1 -i anullsrc=r=44100:cl=stereo"; P1=1.0; fi
D=7.916667
# 1) video: 6 planos a 1080x1920, fundido a negro al final del 6 y tarjeta negra de 3,5 s
ffmpeg -nostdin -v error -y -i clips/plano1.mp4 -i clips/plano2.mp4 -i clips/plano3.mp4 -i clips/plano4-corte.mp4 -i clips/plano5.mp4 -i clips/plano6.mp4 \
 -f lavfi -i color=black:s=1080x1920:r=24:d=3.5 -filter_complex "\
[0:v][1:v][2:v][3:v][4:v][5:v]concat=n=6:v=1:a=0,fps=24,scale=1080:1920:flags=lanczos,unsharp=5:5:0.6,setsar=1,fade=t=out:st=44.8:d=0.9[a];\
[a][6:v]concat=n=2:v=1:a=0,format=yuv420p,subtitles=subs-$L.ass:fontsdir=$R/src/app/fuentes[v]" -map "[v]" -c:v libx264 -crf 12 -preset fast $T/v.mp4
# 2) audio: ambiente de Veo (plano 1 entero por el diálogo de la abuela; en el 4 se quita la voz de Veo), voz y música
ffmpeg -nostdin -v error -y -i clips/plano1.mp4 -i clips/plano2.mp4 -i clips/plano3.mp4 -i clips/plano4-corte.mp4 -i clips/plano5.mp4 -i clips/plano6.mp4 \
 -i voz/$L/v2.mp3 -i voz/$L/v3.mp3 -i voz/$L/v4.mp3 -i voz/$L/v5.mp3 -i voz/$L/v6.mp3 -ss ${MUS_DESDE:-75} -i ${MUS:-../musica/where-the-river-bends.mp3} $V1 -filter_complex "\
[0:a]volume=$P1[a1];[1:a]volume=0.45[a2];[2:a]volume='if(lt(t,6.3),0.45,0)':eval=frame[a3];[3:a]volume='if(lt(t,2.6),0.45,0)':eval=frame[a4];[4:a]volume=0.45[a5];[5:a]volume='if(between(t,0.7,1.7),0,0.45)':eval=frame,afade=t=out:st=7:d=0.9[a6];\
[a1][a2][a3][a4][a5][a6]concat=n=6:v=0:a=1,apad=whole_dur=49.2[amb];\
[6:a]adelay=9000|9000[v2];[7:a]volume=1.5,adelay=18000|18000[v3];[8:a]volume=1.7,adelay=26400|26400[v4];[9:a]adelay=31200|31200[v5];[10:a]adelay=39600|39600[v6];[12:a]volume=1.3,adelay=150|150[v1];\
[v1][v2][v3][v4][v5][v6]amix=inputs=6:normalize=0,volume=1.6,asplit=3[voz][k1][k2];[amb]asplit=2[amb][k3];[k1][k3]amix=inputs=2:normalize=0[clave];\
[11:a]atrim=0:49.2,asetpts=PTS-STARTPTS,volume=0.2,afade=t=in:d=1.5,afade=t=out:st=46.7:d=2.5[m0];[m0][clave]sidechaincompress=threshold=0.02:ratio=10:attack=30:release=700[mus];[k2]anullsink;\
[amb][voz][mus]amix=inputs=3:normalize=0,alimiter=limit=0.95,atrim=0:49.2[out]" -map "[out]" -c:a aac -b:a 128k $T/a.m4a
# 3) dos pasadas para quedar bajo 10 MB
for p in 1 2; do ffmpeg -nostdin -v error -y -i $T/v.mp4 -i $T/a.m4a -map 0:v -map 1:a -c:v libx264 -preset slow -b:v 1350k -pass $p -passlogfile $T/log -c:a copy -movflags +faststart -t 49.2 $( [ $p = 1 ] && echo "-f mp4 /dev/null" || echo "ep1-$L.mp4" ); done
rm -rf "$T"; ls -la ep1-$L.mp4
