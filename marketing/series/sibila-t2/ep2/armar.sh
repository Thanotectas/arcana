#!/usr/bin/env bash
# Ep2 de «El almanaque viaja» (Sibila, temporada 2). Uso: ./armar.sh [es|ar|hi] → ep2t2-<idioma>.mp4 (< 10 MB).
# Planos 2 y 5: Flow (Veo 3.1 Lite, ingredientes ULUGH y QUSHJI). Planos 1, 3, 4 y 6: Gemini (10 s, se usan 8). Voz: voz/<idioma>-<n>.mp3.
set -e
cd "$(dirname "$0")"
L=${1:-es}; R=../../../..; T=$(mktemp -d); F=52.5
python3 subs.py $L >/dev/null
N="fps=24,scale=1080:1920:flags=lanczos,setsar=1"
ffmpeg -nostdin -v error -y $(for i in 1 2 3 4 5 6; do echo -i clips/plano$i.mp4; done) -f lavfi -i color=c=0x0b0716:s=1080x1920:r=24:d=4.5 -filter_complex "\
[0:v]trim=2:10,setpts=PTS-STARTPTS,$N,fade=t=in:d=0.4[s1];[1:v]trim=0:8,setpts=PTS-STARTPTS,$N[s2];[2:v]trim=0:8,setpts=PTS-STARTPTS,$N[s3];\
[3:v]trim=0:8,setpts=PTS-STARTPTS,$N[s4];[4:v]trim=0:8,setpts=PTS-STARTPTS,$N[s5];[5:v]trim=2:10,setpts=PTS-STARTPTS,$N,fade=t=out:st=7.3:d=0.7[s6];\
[s1][s2][s3][s4][s5][s6]concat=n=6:v=1:a=0,unsharp=5:5:0.4,format=yuv420p[a];\
[a][6:v]concat=n=2:v=1:a=0,format=yuv420p,subtitles=subs-$L.ass:fontsdir=$R/src/app/fuentes[v]" -map "[v]" -c:v libx264 -crf 12 -preset fast $T/v.mp4
# La voz de Sibila al frente y la música debajo, que baja mientras ella habla.
ffmpeg -nostdin -v error -y $(for i in 1 2 3 4 5 6; do echo -i voz/$L-$i.mp3; done) -ss ${MUS_DESDE:-40} -i ../../sibila-historia/musica/where-the-river-bends.mp3 -filter_complex "\
[0:a]adelay=400|400[v1];[1:a]adelay=10600|10600[v2];[2:a]adelay=16600|16600[v3];[3:a]adelay=24800|24800[v4];[4:a]adelay=32500|32500[v5];[5:a]adelay=40400|40400[v6];\
[v1][v2][v3][v4][v5][v6]amix=inputs=6:normalize=0,volume=1.7,apad=whole_dur=$F,asplit=2[voz][clave];\
[6:a]atrim=0:$F,asetpts=PTS-STARTPTS,volume='if(gt(t,47.5),0.45,0.22)':eval=frame,afade=t=in:d=1.5,afade=t=out:st=50.5:d=2[m0];[m0][clave]sidechaincompress=threshold=0.02:ratio=10:attack=30:release=700[mus];\
[voz][mus]amix=inputs=2:normalize=0,alimiter=limit=0.95,atrim=0:$F[out]" -map "[out]" -c:a aac -b:a 128k $T/a.m4a
for p in 1 2; do ffmpeg -nostdin -v error -y -i $T/v.mp4 -i $T/a.m4a -map 0:v -map 1:a -c:v libx264 -preset slow -b:v 1350k -pass $p -passlogfile $T/log -c:a copy -movflags +faststart -t $F $( [ $p = 1 ] && echo "-f mp4 /dev/null" || echo "ep2t2-$L.mp4" ); done
rm -rf "$T"; ls -la ep2t2-$L.mp4
