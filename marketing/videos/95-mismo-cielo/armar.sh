#!/usr/bin/env bash
# Reel 95 «Un mismo cielo»: Bogotá, Riad y Delhi (3 tomas de Flow, Veo 3.1 Fast, 720p sin franjas negras) + cierre animado
# (cierre.html: el cielo forma la rueda del zodiaco, logo y lema), voz de Sibila (voz/<L>-1..4.mp3) y música suave.
# Uso: ./armar.sh es|ar|hi → 95-mismo-cielo-<L>.mp4 (≈31 s, < 10 MB)
set -e
cd "$(dirname "$0")"; L=$1; R=$(cd ../../.. && pwd); T=$(mktemp -d)
python3 subs.py $L
node cuadros.cjs $L $T/c 9
ffmpeg -nostdin -v error -y -framerate 30 -i $T/c/%05d.jpg -c:v libx264 -crf 16 -pix_fmt yuv420p $T/cierre.mp4
ffmpeg -nostdin -v error -y -i clips/cielo-1-bogota.mp4 -i clips/cielo-2-riad.mp4 -i clips/cielo-3-delhi.mp4 -i $T/cierre.mp4 \
  -i voz/$L-1.mp3 -i voz/$L-2.mp3 -i voz/$L-3.mp3 -i voz/$L-4.mp3 -ss 40 -i ../../series/sibila-historia/musica/where-the-river-bends.mp3 -filter_complex "\
[0:v]crop=608:1080:56:100,scale=1080:1920:flags=lanczos,setsar=1,fps=30,settb=AVTB,setpts=PTS-STARTPTS[v0];\
[1:v]crop=696:1238:12:42,scale=1080:1920:flags=lanczos,setsar=1,fps=30,settb=AVTB,setpts=PTS-STARTPTS[v1];\
[2:v]crop=598:1064:61:108,scale=1080:1920:flags=lanczos,setsar=1,fps=30,settb=AVTB,setpts=PTS-STARTPTS[v2];\
[3:v]setsar=1,fps=30,settb=AVTB,setpts=PTS-STARTPTS[v3];\
[v0][v1]xfade=transition=fade:duration=0.6:offset=7.33[x1];[x1][v2]xfade=transition=fade:duration=0.6:offset=14.66[x2];[x2][v3]xfade=transition=fadewhite:duration=0.7:offset=21.9,format=yuv420p,\
subtitles=subs-$L.ass:fontsdir=$R/src/app/fuentes,fade=t=in:d=0.5,fade=t=out:st=30.2:d=0.7[v];\
[0:a]aresample=48000,asetpts=PTS-STARTPTS[a0];[1:a]aresample=48000,asetpts=PTS-STARTPTS[a1];[2:a]aresample=48000,asetpts=PTS-STARTPTS[a2];\
[a0][a1]acrossfade=d=0.6[ay];[ay][a2]acrossfade=d=0.6,apad=pad_dur=9,atrim=0:30.9,volume=0.1[amb];\
[8:a]atrim=0:30.9,asetpts=PTS-STARTPTS,volume=0.2,afade=t=in:d=2,afade=t=out:st=28.4:d=2.5[mus];\
[4:a]aresample=48000,adelay=1000|1000[s1];[5:a]aresample=48000,adelay=8300|8300[s2];[6:a]aresample=48000,adelay=15700|15700[s3];[7:a]aresample=48000,adelay=26600|26600[s4];\
[s1][s2][s3][s4]amix=inputs=4:normalize=0,volume=1.9,apad[voz];\
[amb][mus][voz]amix=inputs=3:normalize=0:duration=first,volume=1.5,alimiter=limit=0.9[a]" \
  -map "[v]" -map "[a]" -t 30.9 -c:v libx264 -crf 15 -preset fast -c:a aac -b:a 160k $T/m.mp4
d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $T/m.mp4)
vb=$(python3 -c "print(int(9.3*8*1024*1024/$d/1000-170))")
ffmpeg -nostdin -v error -y -i $T/m.mp4 -c:v libx264 -preset slow -b:v ${vb}k -pass 1 -passlogfile $T/l -an -f mp4 /dev/null
ffmpeg -nostdin -v error -y -i $T/m.mp4 -c:v libx264 -preset slow -b:v ${vb}k -pass 2 -passlogfile $T/l -c:a aac -b:a 160k -movflags +faststart 95-mismo-cielo-$L.mp4
rm -rf $T; echo "95-mismo-cielo-$L.mp4 $(stat -c%s 95-mismo-cielo-$L.mp4) bytes, ${d}s"
