#!/bin/bash
# Uso: ./armar.sh <idioma>  → consulta-sibila-<idioma>.mp4 (24 s, 720×1280)
set -e
L=${1:-es}
S=""; [ "$L" != es ] && S="-$L"
V="scale=720:1280:force_original_aspect_ratio=increase,crop=720:1280,fps=24,setsar=1,format=yuv420p"
ffmpeg -v error -y \
  -ss 0.4 -t 3.2 -i /root/.claude/uploads/2092c604-c3b6-5654-9379-93e62208a2e2/b68c21ee-Person_lying_in_bed_scrolling_21153a60.mp4 \
  -ss 1 -t 1.8 -i hablando.mp4 \
  -ss 0.9 -t 7 -i chat$S.webm \
  -ss 3 -t 3 -i /root/.claude/uploads/2092c604-c3b6-5654-9379-93e62208a2e2/a9c9fda6-gemini_generated_video_679d31e9.mp4 \
  -ss 0.9 -t 3 -i llamada$S.webm \
  -ss 0 -t 6 -i /root/.claude/uploads/2092c604-c3b6-5654-9379-93e62208a2e2/0c7c0565-Young_adult_smiling_with_phone_be84c9dd.mp4 \
  -i txt-$L-t1.png -i txt-$L-t2.png -i txt-$L-t3.png -i txt-$L-t4.png -i txt-$L-t5.png -i txt-$L-cierre.png \
  -i narr-$L.mp3 -i /home/user/arcana/public/marca/musica/arcana-escenario.mp3 \
  -filter_complex "\
[0:v]$V[a];[1:v]crop=608:1080:296:0,$V[s];[2:v]$V[c];[3:v]$V[b];[4:v]$V[l];[5:v]$V,eq=brightness=-0.02[cc];\
[cc]split[c1][c2];[c2]trim=1:6,setpts=PTS-STARTPTS,colorchannelmixer=rr=.55:gg=.55:bb=.55[cd];[c1]trim=0:1,setpts=PTS-STARTPTS[cf];\
[cf][cd]xfade=transition=fade:duration=0.6:offset=0.6[cfin];\
[a][s][c][b][l][cfin]concat=n=6:v=1:a=0[base];\
[base][6:v]overlay=enable='between(t,0,3.2)'[o1];[o1][7:v]overlay=enable='between(t,3.2,5)'[o2];\
[o2][8:v]overlay=enable='between(t,9,12)'[o3];[o3][9:v]overlay=enable='between(t,12,15)'[o4];\
[o4][10:v]overlay=enable='between(t,15,18)'[o5];[o5][11:v]overlay=enable='between(t,19.2,24)'[vout];\
[12:a]adelay=800|800,apad[voz];[13:a]volume=0.16,afade=t=in:d=1,afade=t=out:st=22:d=2[mus];\
[voz][mus]amix=inputs=2:duration=longest:normalize=0,atrim=0:24,loudnorm=I=-15:TP=-1.5:LRA=11[aout]" \
  -map "[vout]" -map "[aout]" -t 24 -c:v libx264 -preset slow -crf 25 -c:a aac -b:a 128k -movflags +faststart consulta-sibila-$L.mp4
ls -la consulta-sibila-$L.mp4
