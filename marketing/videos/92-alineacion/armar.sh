#!/usr/bin/env bash
# Reel 92 «La alineación»: 3 tomas de Flow (Veo) con fundidos, su propio sonido, textos por idioma y cierre con el logo.
# Uso: ./armar.sh es|ar|hi  → 92-alineacion-<L>.mp4 (≈25 s, < 10 MB)
set -e
cd "$(dirname "$0")"; L=$1; R=$(cd ../../.. && pwd)
python3 subs.py $L
T=$(mktemp -d)
ffmpeg -nostdin -v error -y -i clips/alineacion-1.mp4 -i clips/alineacion-2.mp4 -i clips/alineacion-3.mp4 -loop 1 -i logo.png -loop 1 -i sombra.png -filter_complex "\
[0:v]settb=AVTB,setpts=PTS-STARTPTS[v0];[1:v]settb=AVTB,setpts=PTS-STARTPTS[v1];[2:v]settb=AVTB,setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop_duration=2.7[v2];\
[v0][v1]xfade=transition=fade:duration=0.6:offset=7.25[x1];[x1][v2]xfade=transition=fadewhite:duration=0.5:offset=14.5,fps=30,format=yuv420p[base];\
[4:v]format=rgba,fade=t=in:st=16.8:d=0.8:alpha=1[sb];[base][sb]overlay=0:1220:enable='gte(t,16.8)':shortest=1[bs];[3:v]scale=480:-1,format=rgba,fade=t=in:st=17.2:d=0.8:alpha=1[lg];[bs][lg]overlay=(W-w)/2:1398:enable='gte(t,17.2)':shortest=1,trim=0:25,setpts=PTS-STARTPTS,\
subtitles=subs-$L.ass:fontsdir=$R/src/app/fuentes,fade=t=out:st=24.3:d=0.7[v];\
[0:a]asetpts=PTS-STARTPTS[a0];[1:a]asetpts=PTS-STARTPTS[a1];[2:a]asetpts=PTS-STARTPTS,apad=pad_dur=2.7[a2];\
[a0][a1]acrossfade=d=0.6[ax];[ax][a2]acrossfade=d=0.5,atrim=0:25,afade=t=out:st=23.3:d=1.7,loudnorm=I=-15:TP=-1.5[a]" \
  -map "[v]" -map "[a]" -c:v libx264 -crf 14 -preset fast -c:a aac -b:a 160k $T/m.mp4
d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $T/m.mp4)
vb=$(python3 -c "print(int(9.3*8*1024*1024/$d/1000-170))")
ffmpeg -nostdin -v error -y -i $T/m.mp4 -c:v libx264 -preset slow -b:v ${vb}k -pass 1 -passlogfile $T/l -an -f mp4 /dev/null
ffmpeg -nostdin -v error -y -i $T/m.mp4 -c:v libx264 -preset slow -b:v ${vb}k -pass 2 -passlogfile $T/l -c:a aac -b:a 160k -movflags +faststart 92-alineacion-$L.mp4
rm -rf $T; echo "92-alineacion-$L.mp4 $(stat -c%s 92-alineacion-$L.mp4) bytes, ${d}s"
