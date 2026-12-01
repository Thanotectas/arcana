#!/usr/bin/env bash
# Video 79 · Curso de rituales con Sibila (lista de espera): gancho con «la mirada» y fondo «velas y agua»
# (marketing/videos/escenas-sibila), 7 días, los elementos, Sibila lee tu ritual y «anótate: precio de fundadores».
# Uso: armar.sh [es | ar | hi]  → 79-curso-rituales-es.mp4
set -euo pipefail
IDIOMA="${1:-es}"; DIR="$(cd "$(dirname "$0")" && pwd)"; T="$(mktemp -d)"; SALIDA="$DIR/79-curso-rituales-$IDIOMA.mp4"
# Momentos de la voz (faster-whisper): «Estoy» «Un curso» «Siete días» «Las velas» «Yo te acompaño» «Anótate» duración
case "$IDIOMA" in
 es) M="3.48 5.58 7.26 13.18 17.86 21.12 26.48"; CAPAS_HTML=capas.html;;
 ar) M="3.92 5.86 7.42 15.60 20.42 23.68 29.36"; CAPAS_HTML=capas-ar.html;;
 hi) M="4.14 7.50 9.08 17.68 22.56 27.67 32.00"; CAPAS_HTML=capas-hi.html;;
esac
read -r F G CAPAS <<< "$(python3 -c "
v=[float(x)+0.2 for x in '$M'.split()]  # la voz entra 0,2 s después
F=round(v[6]+1.4,2); G=round(v[0]+1.0,2)  # el gancho dura hasta un segundo después de «Estoy preparando»
print(F, G, ','.join(f'{x:.2f}' for x in v[:6]+[F]))")"
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$DIR/clips/fondo.mp4")
RESTO=$(python3 -c "print(round($F-$G+1.0,2))"); FACTOR=$(python3 -c "print(round($RESTO/$DUR,4))")
# Gancho a velocidad normal; el fondo estirado (con cuadros intermedios) para el resto, con un fundido de 1 s.
ffmpeg -nostdin -loglevel error -y -i "$DIR/clips/gancho.mp4" -i "$DIR/clips/fondo.mp4" -filter_complex "\
[0:v]trim=0:$G,setpts=PTS-STARTPTS,fps=30,scale=1080:1920:flags=lanczos,format=yuv420p[g];\
[1:v]setpts=$FACTOR*PTS,minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:vsbmc=1,scale=1080:1920:flags=lanczos,format=yuv420p,trim=0:$RESTO,setpts=PTS-STARTPTS[f];\
[g][f]xfade=transition=fade:duration=1:offset=$(python3 -c "print($G-1.0)")[v];\
[0:a]atrim=0:$G,asetpts=PTS-STARTPTS,volume=0.25[ga];[1:a]atempo=0.5,atempo=0.5,atempo=$(python3 -c "print(round(4/$FACTOR,4))"),atrim=0:$RESTO,asetpts=PTS-STARTPTS,volume=0.3[fa];[ga][fa]acrossfade=d=1[a]" \
 -map "[v]" -map "[a]" -t $F -c:v libx264 -crf 14 -preset fast -c:a pcm_s16le "$T/base.mov"
NODE_PATH="$(npm root -g)" node "$DIR/cuadros.cjs" "$DIR/$CAPAS_HTML#$IDIOMA,$CAPAS" "$T/c" "$F"
KB=$(python3 -c "print(int((8.8*8*1024)/$F - 140))")
FA="[0:a]volume=1[amb];[2:a]adelay=200|200,apad[voz];[amb][voz]amix=inputs=2:duration=first:normalize=0,afade=t=out:st=$(python3 -c "print($F-.6)"):d=0.6[a]"
ffmpeg -nostdin -loglevel error -y -i "$T/base.mov" -framerate 30 -i "$T/c/%05d.png" -filter_complex "[0:v][1:v]overlay=0:0,format=yuv420p[v]" -map "[v]" -c:v libx264 -preset slow -b:v ${KB}k -pass 1 -passlogfile "$T/p" -an -t $F -f mp4 /dev/null
ffmpeg -nostdin -loglevel error -y -i "$T/base.mov" -framerate 30 -i "$T/c/%05d.png" -i "$DIR/voz/$IDIOMA.mp3" -filter_complex "[0:v][1:v]overlay=0:0,format=yuv420p[v];$FA" -map "[v]" -map "[a]" -c:v libx264 -preset slow -b:v ${KB}k -pass 2 -passlogfile "$T/p" -c:a aac -b:a 128k -t $F -movflags +faststart "$SALIDA"
rm -rf "$T"; echo "listo: $SALIDA ($F s, $(du -h "$SALIDA" | cut -f1))"
