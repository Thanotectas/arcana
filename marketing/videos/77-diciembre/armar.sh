#!/usr/bin/env bash
# Video 77 · Diciembre 2026: las cuatro fechas del mes (Venus en Escorpio, luna nueva en Sagitario, Saturno directo,
# luna llena en Cáncer) y «escribe tu signo». Clip de Sibila (el de la temporada de Sagitario) + capas + voz de Marcela.
# Fechas calculadas con src/lib/astro/efemerides.ts (horas de Colombia: luna nueva 8 dic 8 p. m., luna llena 23 dic 8:30 p. m.).
# En árabe (hora del Golfo) la luna nueva cae el 9 y la llena el 24. Uso: armar.sh [es | ar | hi]
set -euo pipefail
IDIOMA="${1:-es}"; DIR="$(cd "$(dirname "$0")" && pwd)"; T="$(mktemp -d)"; CLIP="$DIR/clips/sibila.mp4"
# Momentos de la voz (faster-whisper): «El cuatro» «El ocho» «El once» «Y el 23» «¿Y a ti?» «Escribe» duración
case "$IDIOMA" in
 es) M="4.00 10.18 14.70 20.12 25.28 27.08 31.36"; CAPAS_HTML=capas.html; SALIDA="$DIR/77-diciembre.mp4";;
 ar) M="4.50 10.88 16.34 23.08 30.00 31.84 37.20"; CAPAS_HTML=capas-ar.html; SALIDA="$DIR/77-diciembre-ar.mp4";;
 hi) M="3.26 12.14 17.61 24.99 34.33 37.85 41.04"; CAPAS_HTML=capas-hi.html; SALIDA="$DIR/77-diciembre-hi.mp4";;  # védico: otras fechas (ver redes.txt)
esac
read -r F CAPAS <<< "$(python3 -c "
v=[float(x)+0.2 for x in '$M'.split()]  # la voz entra 0,2 s después
F=round(v[6]+1.2,2)
print(F, ','.join(f'{x:.2f}' for x in v[:6]+[F]))")"
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$CLIP")
FACTOR=$(python3 -c "print(round($F/$DUR,4))")
ffmpeg -nostdin -loglevel error -y -i "$CLIP" -filter_complex "[0:v]setpts=$FACTOR*PTS,minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:vsbmc=1,scale=1080:1920:flags=lanczos,format=yuv420p[v];[0:a]atempo=0.5,atempo=0.5,atempo=$(python3 -c "print(round(4/$FACTOR,4))"),volume=0.3[a]" -map "[v]" -map "[a]" -t $F -c:v libx264 -crf 14 -preset fast -c:a pcm_s16le "$T/base.mov"
NODE_PATH="$(npm root -g)" node "$DIR/cuadros.cjs" "$DIR/$CAPAS_HTML#$IDIOMA,$CAPAS" "$T/c" "$F"
KB=$(python3 -c "print(int((8.8*8*1024)/$F - 140))")
FA="[0:a]volume=1[amb];[2:a]adelay=200|200,apad[voz];[amb][voz]amix=inputs=2:duration=first:normalize=0,afade=t=out:st=$(python3 -c "print($F-.6)"):d=0.6[a]"
ffmpeg -nostdin -loglevel error -y -i "$T/base.mov" -framerate 30 -i "$T/c/%05d.png" -filter_complex "[0:v][1:v]overlay=0:0,format=yuv420p[v]" -map "[v]" -c:v libx264 -preset slow -b:v ${KB}k -pass 1 -passlogfile "$T/p" -an -t $F -f mp4 /dev/null
ffmpeg -nostdin -loglevel error -y -i "$T/base.mov" -framerate 30 -i "$T/c/%05d.png" -i "$DIR/voz/$IDIOMA.mp3" -filter_complex "[0:v][1:v]overlay=0:0,format=yuv420p[v];$FA" -map "[v]" -map "[a]" -c:v libx264 -preset slow -b:v ${KB}k -pass 2 -passlogfile "$T/p" -c:a aac -b:a 128k -t $F -movflags +faststart "$SALIDA"
rm -rf "$T"; echo "listo: $SALIDA ($F s, $(du -h "$SALIDA" | cut -f1))"
