#!/usr/bin/env bash
# Video 78 · Carta astral: tu signo es solo una parte (Sol, Luna, Ascendente, Venus) y «comenta tu signo y tu ascendente».


# Uso: armar.sh [es | ar | hi]  → 78-carta-astral[-ar|-hi].mp4 (en hindi: Kundli, con lagna y rashi)
set -euo pipefail
IDIOMA="${1:-es}"; DIR="$(cd "$(dirname "$0")" && pwd)"; T="$(mktemp -d)"; CLIP="$DIR/clips/sibila.mp4"
# Momentos de la voz (faster-whisper): «Tu Sol» «tu Luna» «tu Ascendente» «tu Venus» «Por eso» «Tu carta» «Comenta» duración
case "$IDIOMA" in
 es) M="5.82 8.06 10.52 13.32 15.48 19.52 25.18 30.40"; CAPAS_HTML=capas.html; SALIDA="$DIR/78-carta-astral.mp4";;
 ar) M="6.26 8.80 11.90 14.76 17.20 21.08 28.02 34.80"; CAPAS_HTML=capas-ar.html; SALIDA="$DIR/78-carta-astral-ar.mp4";;
 hi) M="4.22 7.00 9.20 12.38 15.18 18.90 25.20 30.80"; CAPAS_HTML=capas-hi.html; SALIDA="$DIR/78-carta-astral-hi.mp4";;
esac
read -r F CAPAS <<< "$(python3 -c "
v=[float(x)+0.2 for x in '$M'.split()]  # la voz entra 0,2 s después
F=round(v[7]+1.4,2)
print(F, ','.join(f'{x:.2f}' for x in v[:7]+[F]))")"
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$CLIP")
FACTOR=$(python3 -c "print(round($F/$DUR,4))")
ffmpeg -nostdin -loglevel error -y -i "$CLIP" -filter_complex "[0:v]setpts=$FACTOR*PTS,minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:vsbmc=1,scale=1080:1920:flags=lanczos,format=yuv420p[v];[0:a]atempo=0.5,atempo=0.5,atempo=$(python3 -c "print(round(4/$FACTOR,4))"),volume=0.3[a]" -map "[v]" -map "[a]" -t $F -c:v libx264 -crf 14 -preset fast -c:a pcm_s16le "$T/base.mov"
NODE_PATH="$(npm root -g)" node "$DIR/cuadros.cjs" "$DIR/$CAPAS_HTML#$IDIOMA,$CAPAS" "$T/c" "$F"
KB=$(python3 -c "print(int((8.8*8*1024)/$F - 140))")
FA="[0:a]volume=1[amb];[2:a]adelay=200|200,apad[voz];[amb][voz]amix=inputs=2:duration=first:normalize=0,afade=t=out:st=$(python3 -c "print($F-.6)"):d=0.6[a]"
ffmpeg -nostdin -loglevel error -y -i "$T/base.mov" -framerate 30 -i "$T/c/%05d.png" -filter_complex "[0:v][1:v]overlay=0:0,format=yuv420p[v]" -map "[v]" -c:v libx264 -preset slow -b:v ${KB}k -pass 1 -passlogfile "$T/p" -an -t $F -f mp4 /dev/null
ffmpeg -nostdin -loglevel error -y -i "$T/base.mov" -framerate 30 -i "$T/c/%05d.png" -i "$DIR/voz/$IDIOMA.mp3" -filter_complex "[0:v][1:v]overlay=0:0,format=yuv420p[v];$FA" -map "[v]" -map "[a]" -c:v libx264 -preset slow -b:v ${KB}k -pass 2 -passlogfile "$T/p" -c:a aac -b:a 128k -t $F -movflags +faststart "$SALIDA"
rm -rf "$T"; echo "listo: $SALIDA ($F s, $(du -h "$SALIDA" | cut -f1))"
