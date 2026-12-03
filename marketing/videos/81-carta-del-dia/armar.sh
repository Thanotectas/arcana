#!/usr/bin/env bash
# Video 81 · La carta del día gratis (tarot_carta, 1 por día). Fondo «mesa de la mañana» (café y una carta que brilla,
# marketing/videos/escenas-sibila) estirado a toda la voz; encima, el abanico del mazo propio de Arcana que se baraja,
# se elige una carta y gira: La Estrella (public/cartas/arcana). Uso: armar.sh [es | ar | hi] → 81-carta-del-dia-es.mp4
set -euo pipefail
IDIOMA="${1:-es}"; DIR="$(cd "$(dirname "$0")" && pwd)"; T="$(mktemp -d)"; SALIDA="$DIR/81-carta-del-dia-$IDIOMA.mp4"
# Momentos de la voz (tiempos de palabra de ElevenLabs): «Cada día» «Tú barajas» «Y yo te la leo» «Hoy me salió» «Entra» fin
case "$IDIOMA" in
 es) M="3.04 6.19 8.20 11.09 16.36 19.36";;
 ar) M="2.96 6.12 9.12 13.28 18.88 22.24";;
 hi) M="3.84 6.48 8.84 12.64 18.12 21.52";;
esac
read -r F CAPAS <<< "$(python3 -c "
v=[float(x)+0.2 for x in '$M'.split()]  # la voz entra 0,2 s después
F=round(v[5]+1.4,2)
print(F, ','.join(f'{x:.2f}' for x in v[:5]+[F]))")"
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$DIR/clips/fondo.mp4")
FACTOR=$(python3 -c "print(round($F/$DUR,4))")
ffmpeg -nostdin -loglevel error -y -i "$DIR/clips/fondo.mp4" -filter_complex "\
[0:v]setpts=$FACTOR*PTS,minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:vsbmc=1,scale=1080:1920:flags=lanczos,format=yuv420p,trim=0:$F,setpts=PTS-STARTPTS[v];\
[0:a]atempo=0.5,atempo=0.5,atempo=$(python3 -c "print(round(4/$FACTOR,4))"),atrim=0:$F,asetpts=PTS-STARTPTS,volume=0.3[a]" \
 -map "[v]" -map "[a]" -t $F -c:v libx264 -crf 14 -preset fast -c:a pcm_s16le "$T/base.mov"
NODE_PATH="$(npm root -g)" node "$DIR/cuadros.cjs" "$DIR/capas.html#$IDIOMA,$CAPAS" "$T/c" "$F"
KB=$(python3 -c "print(int((8.8*8*1024)/$F - 140))")
FA="[0:a]volume=1[amb];[2:a]adelay=200|200,apad[voz];[amb][voz]amix=inputs=2:duration=first:normalize=0,afade=t=out:st=$(python3 -c "print($F-.6)"):d=0.6[a]"
ffmpeg -nostdin -loglevel error -y -i "$T/base.mov" -framerate 30 -i "$T/c/%05d.png" -filter_complex "[0:v][1:v]overlay=0:0,format=yuv420p[v]" -map "[v]" -c:v libx264 -preset slow -b:v ${KB}k -pass 1 -passlogfile "$T/p" -an -t $F -f mp4 /dev/null
ffmpeg -nostdin -loglevel error -y -i "$T/base.mov" -framerate 30 -i "$T/c/%05d.png" -i "$DIR/voz/$IDIOMA.mp3" -filter_complex "[0:v][1:v]overlay=0:0,format=yuv420p[v];$FA" -map "[v]" -map "[a]" -c:v libx264 -preset slow -b:v ${KB}k -pass 2 -passlogfile "$T/p" -c:a aac -b:a 128k -t $F -movflags +faststart "$SALIDA"
rm -rf "$T"; echo "listo: $SALIDA ($F s, $(du -h "$SALIDA" | cut -f1))"
