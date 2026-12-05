#!/usr/bin/env bash
# «Sibila responde» (sin labios sincronizados): retrato con acercamiento + burbuja del comentario, la tarjeta de abjad
# mientras explica el número, y vuelta a Sibila para la invitación. Uso: ./armar.sh → sibila-responde.mp4
set -e
cd "$(dirname "$0")"
R=../../..; T=$(mktemp -d); F=20.2
RET="scale=-2:2496,crop=1080:1920:(iw-1080)/2:420"
ffmpeg -nostdin -v error -y -loop 1 -framerate 24 -t 4.3 -i sibila-retrato.jpg -loop 1 -framerate 24 -t 10.6 -i tarjeta.png -loop 1 -framerate 24 -t 5.3 -i sibila-retrato.jpg \
 -filter_complex "\
[0:v]scale=4320:-2,zoompan=z='1.50+0.0008*on':x='iw/2-iw/zoom/2':y='ih*0.59-ih/zoom/2':d=1:s=1080x1920:fps=24,setsar=1[a];\
[1:v]scale=2160:3840,zoompan=z='1+0.0006*on':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d=1:s=1080x1920:fps=24,setsar=1,fade=t=in:d=0.35[b];\
[2:v]scale=4320:-2,zoompan=z='1.58-0.0008*on':x='iw/2-iw/zoom/2':y='ih*0.59-ih/zoom/2':d=1:s=1080x1920:fps=24,setsar=1,fade=t=in:d=0.35,fade=t=out:st=4.6:d=0.7[c];\
[a][b][c]concat=n=3:v=1:a=0,format=yuv420p,subtitles=subs.ass:fontsdir=$R/src/app/fuentes[v]" -map "[v]" -c:v libx264 -crf 14 -preset fast $T/v.mp4
ffmpeg -nostdin -v error -y -i voz-fatima.mp3 -ss 20 -i ../../series/sibila-historia/musica/where-the-river-bends.mp3 -filter_complex "\
[0:a]apad=whole_dur=$F,volume=1.5,asplit=2[voz][k];[1:a]atrim=0:$F,asetpts=PTS-STARTPTS,volume=0.22,afade=t=in:d=1,afade=t=out:st=18.6:d=1.6[m0];\
[m0][k]sidechaincompress=threshold=0.02:ratio=8:attack=30:release=600[m];[voz][m]amix=inputs=2:normalize=0,alimiter=limit=0.95[out]" -map "[out]" -c:a aac -b:a 128k $T/a.m4a
ffmpeg -nostdin -v error -y -i $T/v.mp4 -i $T/a.m4a -map 0:v -map 1:a -c:v libx264 -crf 21 -preset slow -c:a copy -movflags +faststart -t $F sibila-responde.mp4
rm -rf $T; ls -la sibila-responde.mp4
