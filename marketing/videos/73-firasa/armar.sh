#!/usr/bin/env bash
# Video 73 · Firasa (علم الفراسة): dos clips de Flow (el espejo que revela el rostro y Sibila que mira a cámara)
# + rasgos que se iluminan con la voz + llamado a subir la foto.
# Uso: [IDIOMA=es] armar.sh [clip1.mp4] [clip2.mp4]  → 73-firasa-<ar|es>.mp4  (por omisión clips/1.mp4 y clips/2.mp4)
set -euo pipefail
IDIOMA="${IDIOMA:-ar}"; DIR="$(cd "$(dirname "$0")" && pwd)"; T="$(mktemp -d)"; SALIDA="$DIR/73-firasa-$IDIOMA.mp4"
C1="${1:-$DIR/clips/1.mp4}"; C2="${2:-$DIR/clips/2.mp4}"
# Momentos de la voz (faster-whisper): «الفراسة» «الجبهة» «العينان» «الشفتان» «الذقن» «ارفع» duración
M="4.96 7.92 10.16 12.58 14.84 17.36 24.32"; CAPAS_HTML=capas.html
[ "$IDIOMA" = es ] && { M="5.14 7.68 10.12 12.60 14.82 16.74 22.56"; CAPAS_HTML=capas-es.html; }
read -r F CAPAS CORTE <<< "$(python3 -c "
v=[float(x)+0.2 for x in '$M'.split()]
F=round(v[6]+1.2,2)
print(F, ','.join(f'{x:.2f}' for x in v[:6]+[F]), round(v[5]-0.3,2))")"
# Base: el clip 1 (el espejo, mientras se nombran los rasgos) hasta poco antes del llamado y el clip 2 (Sibila mira a
# cámara) hasta el final; cada uno estirado a su tramo con cuadros intermedios y unidos con un fundido.
tramo() { # clip, duración del tramo, salida
  local d; d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$1")
  local f; f=$(python3 -c "print(round(($2+0.6)/$d,4))")
  ffmpeg -nostdin -loglevel error -y -i "$1" -filter_complex "[0:v]setpts=$f*PTS,minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:vsbmc=1,scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,format=yuv420p[v]" -map "[v]" -t "$(python3 -c "print($2+0.6)")" -an -c:v libx264 -crf 14 -preset fast "$3"
}
tramo "$C1" "$CORTE" "$T/a.mp4"
tramo "$C2" "$(python3 -c "print(round($F-$CORTE,2))")" "$T/b.mp4"
ffmpeg -nostdin -loglevel error -y -i "$T/a.mp4" -i "$T/b.mp4" -filter_complex "[0:v][1:v]xfade=transition=fade:duration=0.6:offset=$CORTE,format=yuv420p[v]" -map "[v]" -t "$F" -c:v libx264 -crf 14 -preset fast "$T/base.mp4"
NODE_PATH="$(npm root -g)" node "$DIR/cuadros.cjs" "$DIR/$CAPAS_HTML#$IDIOMA,$CAPAS" "$T/c" "$F"
KB=$(python3 -c "print(int((8.8*8*1024)/$F - 140))")
FA="[2:a]adelay=200|200,apad,afade=t=out:st=$(python3 -c "print($F-.6)"):d=0.6[a]"
ffmpeg -nostdin -loglevel error -y -i "$T/base.mp4" -framerate 30 -i "$T/c/%05d.png" -filter_complex "[0:v][1:v]overlay=0:0,format=yuv420p[v]" -map "[v]" -c:v libx264 -preset slow -b:v ${KB}k -pass 1 -passlogfile "$T/p" -an -t $F -f mp4 /dev/null
ffmpeg -nostdin -loglevel error -y -i "$T/base.mp4" -framerate 30 -i "$T/c/%05d.png" -i "$DIR/voz/$IDIOMA.mp3" -filter_complex "[0:v][1:v]overlay=0:0,format=yuv420p[v];$FA" -map "[v]" -map "[a]" -c:v libx264 -preset slow -b:v ${KB}k -pass 2 -passlogfile "$T/p" -c:a aac -b:a 128k -t $F -movflags +faststart "$SALIDA"
rm -rf "$T"; echo "listo: $SALIDA ($F s, $(du -h "$SALIDA" | cut -f1))"
