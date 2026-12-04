#!/usr/bin/env bash
# Episodio 4 de «El almanaque de Sibila» (Las lectoras). Uso: ./armar.sh [es|ar|hi] → ep4-<idioma>.mp4 (< 10 MB)
# Planos 1, 4, 5, 6 de Gemini; plano 3 de Flow (la abuela habla con el audio de Veo en es; en ar/hi se silencia y entra voz/<idioma>/abuela.mp3).
# Plano 2: las 4 fotos de img/ con acercamiento lento y fundidos. Subtítulos: python3 subs.py <idioma>.
set -e
cd "$(dirname "$0")"
L=${1:-es}; R=../../../..; T=$(mktemp -d); F=52
python3 subs.py $L >/dev/null
if [ "$L" = es ]; then ABU="-f lavfi -t 1 -i anullsrc=r=44100:cl=stereo"; P3="1.0"
else ABU="-i voz/$L/abuela.mp3"; P3="if(lt(t,5.4),0,0.45)"; fi
KB="scale=2160:3870,crop=2160:3840,zoompan=z='1+0.0016*on':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d=1:s=1080x1920:fps=24,setsar=1"
N="fps=24,scale=1080:1920:flags=lanczos,setsar=1"
ffmpeg -nostdin -v error -y -i clips/plano1.mp4 -i clips/plano3.mp4 -i clips/plano4.mp4 -i clips/plano5.mp4 -i clips/plano6.mp4 \
 $(for f in a-barco b-mercado c-cocina d-1970; do echo -loop 1 -framerate 24 -t 2.8 -i img/$f.jpg; done) \
 -f lavfi -i color=black:s=1080x1920:r=24:d=3.883 -filter_complex "\
[0:v]trim=0:9,setpts=PTS-STARTPTS,$N[s1];[1:v]$N[s3];[2:v]trim=0:6,setpts=PTS-STARTPTS,$N[s4];[3:v]trim=0:7,setpts=PTS-STARTPTS,$N[s5];\
[4:v]trim=1:9.5,setpts=PTS-STARTPTS,$N,fade=t=out:st=7.6:d=0.9[s6];\
[5:v]$KB[i0];[6:v]$KB[i1];[7:v]$KB[i2];[8:v]$KB[i3];\
[i0][i1]xfade=transition=fade:duration=0.5:offset=2.3[x1];[x1][i2]xfade=transition=fade:duration=0.5:offset=4.6[x2];[x2][i3]xfade=transition=fade:duration=0.5:offset=6.9,format=yuv420p[s2];\
[s1][s2][s3][s4][s5][s6]concat=n=6:v=1:a=0,unsharp=5:5:0.6,format=yuv420p[a];\
[a][9:v]concat=n=2:v=1:a=0,format=yuv420p,subtitles=subs-$L.ass:fontsdir=$R/src/app/fuentes[v]" -map "[v]" -c:v libx264 -crf 12 -preset fast $T/v.mp4
ffmpeg -nostdin -v error -y -i clips/plano1.mp4 -i clips/plano3.mp4 -i clips/plano4.mp4 -i clips/plano5.mp4 -i clips/plano6.mp4 \
 -i voz/$L/v1.mp3 -i voz/$L/v2.mp3 -i voz/$L/v4.mp3 -i voz/$L/v5.mp3 -i voz/$L/v6.mp3 $ABU -ss ${MUS_DESDE:-90} -i ${MUS:-../musica/where-the-river-bends.mp3} -filter_complex "\
[0:a]atrim=0:9,asetpts=PTS-STARTPTS,volume=0.35[a1];anullsrc=r=44100:cl=stereo,atrim=0:9.7[a2];[1:a]atrim=0:7.917,volume='$P3':eval=frame[a3];\
[2:a]atrim=0:6,asetpts=PTS-STARTPTS,volume=0.4[a4];[3:a]atrim=0:7,asetpts=PTS-STARTPTS,volume='if(between(t,2.8,4.8),0,0.4)':eval=frame[a5];\
[4:a]atrim=1:9.5,asetpts=PTS-STARTPTS,volume='if(lt(t,1.2),0,0.5)':eval=frame,afade=t=out:st=7.6:d=0.9[a6];\
[a1][a2][a3][a4][a5][a6]concat=n=6:v=0:a=1,aresample=44100,aformat=channel_layouts=stereo,apad=whole_dur=$F[amb];\
[5:a]adelay=500|500[v1];[6:a]adelay=10000|10000[v2];[7:a]adelay=28000|28000[v4];[8:a]adelay=33600|33600[v5];[9:a]adelay=43200|43200[v6];[10:a]volume=1.3,adelay=18900|18900[ab];\
[v1][v2][v4][v5][v6][ab]amix=inputs=6:normalize=0,volume=1.6,asplit=2[voz][k1];[amb]asplit=2[amb][k3];[k1][k3]amix=inputs=2:normalize=0[clave];\
[11:a]atrim=0:$F,asetpts=PTS-STARTPTS,volume=0.2,afade=t=in:d=1.5,afade=t=out:st=49.5:d=2.5[m0];[m0][clave]sidechaincompress=threshold=0.02:ratio=10:attack=30:release=700[mus];\
[amb][voz][mus]amix=inputs=3:normalize=0,alimiter=limit=0.95,atrim=0:$F[out]" -map "[out]" -c:a aac -b:a 128k $T/a.m4a
for p in 1 2; do ffmpeg -nostdin -v error -y -i $T/v.mp4 -i $T/a.m4a -map 0:v -map 1:a -c:v libx264 -preset slow -b:v 1300k -pass $p -passlogfile $T/log -c:a copy -movflags +faststart -t $F $( [ $p = 1 ] && echo "-f mp4 /dev/null" || echo "ep4-$L.mp4" ); done
rm -rf "$T"; ls -la ep4-$L.mp4
