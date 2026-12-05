#!/usr/bin/env bash
# Reel «escribe tu nombre» con raíz en حساب الجُمَّل: clip de Sibila ralentizado + capas animadas (capas.html + datos.js) + voz.
# Uso (desde la carpeta del reel): ../_plantillas/armar-raiz.sh <salida.mp4> "<tC,tR,tQ,tE,fin>" [capas.html] [voz/ar.mp3]   (tiempos de la voz, sin el retraso de 0,2 s)
set -euo pipefail
DIR="$(pwd)"; SALIDA="$DIR/$1"; T="$(mktemp -d)"; CAPAS_HTML="${3:-capas.html}"; VOZ="${4:-voz/ar.mp3}"
read -r F CAPAS <<< "$(python3 -c "
v=[float(x) for x in '$2'.split(',')]
F=round(v[4]+0.2,2)
print(F, ','.join(f'{x+0.2:.2f}' for x in v[:4])+f',{F}')")"
FACTOR=$(python3 -c "print(round($F/10.0,4))")
ffmpeg -nostdin -loglevel error -y -i "$DIR/clips/sibila.mp4" -filter_complex "[0:v]setpts=$FACTOR*PTS,minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:vsbmc=1,scale=1080:1920:flags=lanczos,format=yuv420p[v];[0:a]atempo=0.5,atempo=$(python3 -c "print(round(2/$FACTOR,4))"),volume=0.3[a]" -map "[v]" -map "[a]" -t $F -c:v libx264 -crf 14 -preset fast -c:a pcm_s16le "$T/base.mov"
NODE_PATH="$(npm root -g)" node "$DIR/cuadros.cjs" "$DIR/$CAPAS_HTML#$CAPAS" "$T/c" "$F"
KB=$(python3 -c "print(int((8.8*8*1024)/$F - 140))")
FA="[0:a]volume=1[amb];[2:a]adelay=200|200,apad[voz];[amb][voz]amix=inputs=2:duration=first:normalize=0,afade=t=out:st=$(python3 -c "print($F-.6)"):d=0.6[a]"
ffmpeg -nostdin -loglevel error -y -i "$T/base.mov" -framerate 30 -i "$T/c/%05d.png" -filter_complex "[0:v][1:v]overlay=0:0,format=yuv420p[v]" -map "[v]" -c:v libx264 -preset slow -b:v ${KB}k -pass 1 -passlogfile "$T/p" -an -t $F -f mp4 /dev/null
ffmpeg -nostdin -loglevel error -y -i "$T/base.mov" -framerate 30 -i "$T/c/%05d.png" -i "$DIR/$VOZ" -filter_complex "[0:v][1:v]overlay=0:0,format=yuv420p[v];$FA" -map "[v]" -map "[a]" -c:v libx264 -preset slow -b:v ${KB}k -pass 2 -passlogfile "$T/p" -c:a aac -b:a 128k -t $F -movflags +faststart "$SALIDA"
rm -rf "$T"; echo "listo: $SALIDA ($F s, $(du -h "$SALIDA" | cut -f1))"
