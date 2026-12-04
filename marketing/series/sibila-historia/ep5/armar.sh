#!/usr/bin/env bash
# Episodio 5 (final) de «El almanaque de Sibila» (Hoy). Uso: ./armar.sh [es|ar|hi] → ep5-<idioma>.mp4 (< 10 MB)
# Planos 1, 2, 4: Kling 3.0 Pro desde imágenes de Nano Banana 2 (ElevenLabs). Plano 3: img/p3.jpg con acercamiento lento.
# Planos 5 y 6: clips B y D de 83-sibila-baila-real (Sibila en el escenario). Subtítulos: python3 subs.py <idioma>.
# La música se toma desde ${MUS_DESDE:-114} s para que la canción termine con el episodio.
set -e
cd "$(dirname "$0")"
L=${1:-es}; R=../../../..; T=$(mktemp -d); F=44.3
python3 subs.py $L >/dev/null
N="fps=24,scale=1080:1920:flags=lanczos,setsar=1"
KB="scale=2160:3870,crop=2160:3840,zoompan=z='1+0.0012*on':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d=1:s=1080x1920:fps=24,setsar=1"
ffmpeg -nostdin -v error -y -i clips/plano1.mp4 -i clips/plano2.mp4 -loop 1 -framerate 24 -t 6.5 -i img/p3.jpg -i clips/plano4.mp4 -i clips/plano5.mp4 -i clips/plano6.mp4 \
 -f lavfi -i color=black:s=1080x1920:r=24:d=5.0 -filter_complex "\
[0:v]trim=0:8,setpts=PTS-STARTPTS,$N[s1];[1:v]trim=0:8,setpts=PTS-STARTPTS,$N[s2];[2:v]$KB,fade=t=in:d=0.4,fade=t=out:st=6.1:d=0.4[s3];\
[3:v]trim=0:8,setpts=PTS-STARTPTS,$N[s4];[4:v]setpts=1.25*PTS,$N,trim=0:4.9,setpts=PTS-STARTPTS[s5];[5:v]$N,trim=0:3.9,setpts=PTS-STARTPTS,fade=t=out:st=3.0:d=0.9[s6];\
[s1][s2][s3][s4][s5][s6]concat=n=6:v=1:a=0,unsharp=5:5:0.5,format=yuv420p[a];\
[a][6:v]concat=n=2:v=1:a=0,format=yuv420p,subtitles=subs-$L.ass:fontsdir=$R/src/app/fuentes[v]" -map "[v]" -c:v libx264 -crf 12 -preset fast $T/v.mp4
ffmpeg -nostdin -v error -y $(for i in 1 2 3 4 5 6; do echo -i voz/$L/v$i.mp3; done) -ss ${MUS_DESDE:-114} -i ${MUS:-../musica/where-the-river-bends.mp3} -filter_complex "\
[0:a]adelay=500|500[v1];[1:a]adelay=9000|9000[v2];[2:a]adelay=16500|16500[v3];[3:a]adelay=23200|23200[v4];[4:a]adelay=30900|30900[v5];[5:a]adelay=36600|36600[v6];\
[v1][v2][v3][v4][v5][v6]amix=inputs=6:normalize=0,volume=1.6,apad=whole_dur=$F,asplit=2[voz][clave];\
[6:a]atrim=0:$F,asetpts=PTS-STARTPTS,volume='if(gt(t,39.3),0.42,0.22)':eval=frame,afade=t=in:d=1.5,afade=t=out:st=42.3:d=2[m0];[m0][clave]sidechaincompress=threshold=0.02:ratio=10:attack=30:release=700[mus];\
[voz][mus]amix=inputs=2:normalize=0,alimiter=limit=0.95,atrim=0:$F[out]" -map "[out]" -c:a aac -b:a 128k $T/a.m4a
for p in 1 2; do ffmpeg -nostdin -v error -y -i $T/v.mp4 -i $T/a.m4a -map 0:v -map 1:a -c:v libx264 -preset slow -b:v 1500k -pass $p -passlogfile $T/log -c:a copy -movflags +faststart -t $F $( [ $p = 1 ] && echo "-f mp4 /dev/null" || echo "ep5-$L.mp4" ); done
rm -rf "$T"; ls -la ep5-$L.mp4
