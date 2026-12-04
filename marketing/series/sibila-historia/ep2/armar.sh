#!/usr/bin/env bash
# Episodio 2 de «El almanaque de Sibila» (Bagdad). Uso: ./armar.sh [es|ar|hi] → ep2-<idioma>.mp4 (< 10 MB)
# es: el viajero y la voz fuera de cuadro hablan con el audio de Veo. ar/hi: se silencian y entran voz/<idioma>/deva.mp3 y quien.mp3.
set -e
cd "$(dirname "$0")"
L=${1:-es}; R=../../../..; T=$(mktemp -d); F=51
if [ "$L" = es ]; then
  DEVA="-f lavfi -t 1 -i anullsrc=r=44100:cl=stereo"; QUIEN="$DEVA"
  P3="if(between(t,4.7,5.9),0,1.0)"; P5="if(lt(t,3.2),0,1.0)"
else
  DEVA="-i voz/$L/deva.mp3"; QUIEN="-i voz/$L/quien.mp3"
  P3="if(lt(t,5.9),0,0.45)"; P5="if(lt(t,3.2)+gt(t,5.5),0,0.45)"
fi
ffmpeg -nostdin -v error -y $(for i in 1 2 3 4 5 6; do echo -i clips/plano$i.mp4; done) -f lavfi -i color=black:s=1080x1920:r=24:d=3.5 -filter_complex "\
[0:v][1:v][2:v][3:v][4:v][5:v]concat=n=6:v=1:a=0,fps=24,scale=1080:1920:flags=lanczos,unsharp=5:5:0.6,setsar=1,trim=0:47.5,fade=t=out:st=46.6:d=0.9[a];\
[a][6:v]concat=n=2:v=1:a=0,format=yuv420p,subtitles=subs-$L.ass:fontsdir=$R/src/app/fuentes[v]" -map "[v]" -c:v libx264 -crf 12 -preset fast $T/v.mp4
ffmpeg -nostdin -v error -y $(for i in 1 2 3 4 5 6; do echo -i clips/plano$i.mp4; done) \
 -i voz/$L/v1.mp3 -i voz/$L/v2.mp3 -i voz/$L/v4.mp3 -i voz/$L/v6.mp3 $DEVA $QUIEN -ss ${MUS_DESDE:-0} -i ${MUS:-../musica/where-the-river-bends.mp3} -filter_complex "\
[0:a]atrim=0:7.917,volume=0.45[a1];[1:a]atrim=0:7.917,volume=0.45[a2];[2:a]atrim=0:7.917,volume='$P3':eval=frame[a3];[3:a]atrim=0:7.917,volume=0.45[a4];[4:a]atrim=0:7.917,volume='$P5':eval=frame[a5];[5:a]atrim=0:7.917,volume=0.45,afade=t=out:st=7:d=0.9[a6];\
[a1][a2][a3][a4][a5][a6]concat=n=6:v=0:a=1,apad=whole_dur=$F[amb];\
[6:a]adelay=600|600[v1];[7:a]adelay=8000|8000[v2];[8:a]adelay=24200|24200[v4];[9:a]adelay=40000|40000[v6];[10:a]volume=1.2,adelay=16100|16100[dv];[11:a]volume=1.1,adelay=37270|37270[qn];\
[v1][v2][v4][v6][dv][qn]amix=inputs=6:normalize=0,volume=1.6,asplit=2[voz][k1];[amb]asplit=2[amb][k3];[k1][k3]amix=inputs=2:normalize=0[clave];\
[12:a]atrim=0:$F,asetpts=PTS-STARTPTS,volume=0.2,afade=t=in:d=1.5,afade=t=out:st=48.5:d=2.5[m0];[m0][clave]sidechaincompress=threshold=0.02:ratio=10:attack=30:release=700[mus];\
[amb][voz][mus]amix=inputs=3:normalize=0,alimiter=limit=0.95,atrim=0:$F[out]" -map "[out]" -c:a aac -b:a 128k $T/a.m4a
for p in 1 2; do ffmpeg -nostdin -v error -y -i $T/v.mp4 -i $T/a.m4a -map 0:v -map 1:a -c:v libx264 -preset slow -b:v 1300k -pass $p -passlogfile $T/log -c:a copy -movflags +faststart -t $F $( [ $p = 1 ] && echo "-f mp4 /dev/null" || echo "ep2-$L.mp4" ); done
rm -rf "$T"; ls -la ep2-$L.mp4
