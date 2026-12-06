#!/usr/bin/env bash
# Reel 93 «Tu vela según tu signo» (velitas, 7 dic, solo español): Sibila entre velas (escenas-sibila/velas-agua), voz de
# Sibila (ElevenLabs) y capas de velas.html + datos.js. Uso: ./armar.sh → 93-velitas-es.mp4 (< 10 MB).
set -euo pipefail
cd "$(dirname "$0")"; T=$(mktemp -d)
d1=$(ffprobe -v error -show_entries format=duration -of csv=p=0 voz/v1.mp3)
d2=$(ffprobe -v error -show_entries format=duration -of csv=p=0 voz/v2.mp3)
d3=$(ffprobe -v error -show_entries format=duration -of csv=p=0 voz/v3.mp3)
# v1 a 0.3 s · v2 tras v1 · «Busca el tuyo» (1.84 s en v2) reparte las velas · v3 a los 16 s · cierre 2 s después de v3.
read V2 REP V3 F < <(python3 -c "v2=0.3+$d1+0.4; v3=max(16.0,v2+$d2+4.0); print(round(v2,2), round(v2+1.84,2), round(v3,2), round(v3+$d3+2.0,2))")
J="{\"g2\":2.0,\"grid\":$(python3 -c "print(round($V2-0.2,2))"),\"reparto\":$REP,\"cta\":$(python3 -c "print(round($V3-0.3,2))")}"
echo "tiempos: $J fin=$F"
ffmpeg -nostdin -v error -y -i clips/sibila.mp4 -filter_complex "[0:v]setpts=$(python3 -c "print(round($F/10.0,4))")*PTS,fps=30,scale=1080:1920:flags=lanczos,setsar=1,format=yuv420p[v]" -map "[v]" -c:v libx264 -crf 14 -preset fast -t $F $T/base.mp4
NODE_PATH="$(npm root -g)" node cuadros.cjs "$PWD/velas.html#$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(sys.argv[1]))" "$J")" "$T/c" "$F"
P1=300; P2=$(python3 -c "print(int($V2*1000))"); P3=$(python3 -c "print(int($V3*1000))")
ffmpeg -nostdin -v error -y -i voz/v1.mp3 -i voz/v2.mp3 -i voz/v3.mp3 -ss 60 -i ../../series/sibila-historia/musica/where-the-river-bends.mp3 -filter_complex "\
[0:a]adelay=$P1|$P1[a1];[1:a]adelay=$P2|$P2[a2];[2:a]adelay=$P3|$P3[a3];[a1][a2][a3]amix=inputs=3:normalize=0,volume=1.5,apad=whole_dur=$F,asplit=2[voz][k];\
[3:a]atrim=0:$F,asetpts=PTS-STARTPTS,volume=0.32,afade=t=in:d=1,afade=t=out:st=$(python3 -c "print($F-2)"):d=2[m0];\
[m0][k]sidechaincompress=threshold=0.03:ratio=6:attack=30:release=600[m];[voz][m]amix=inputs=2:normalize=0,alimiter=limit=0.95[a]" -map "[a]" -c:a aac -b:a 128k $T/a.m4a
KB=$(python3 -c "print(int(9.2*8*1024/$F-140))")
for p in 1 2; do ffmpeg -nostdin -v error -y -i $T/base.mp4 -framerate 30 -i "$T/c/%05d.png" -i $T/a.m4a -filter_complex "[0:v][1:v]overlay=0:0,format=yuv420p[v]" -map "[v]" -map 2:a -c:v libx264 -preset slow -b:v ${KB}k -pass $p -passlogfile $T/p -c:a copy -t $F -movflags +faststart $( [ $p = 1 ] && echo "-an -f mp4 /dev/null" || echo "93-velitas-es.mp4" ); done
rm -rf $T; ls -la 93-velitas-es.mp4
