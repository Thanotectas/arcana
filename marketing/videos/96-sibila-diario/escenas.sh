#!/usr/bin/env bash
# Prepara el repositorio de escenas de Sibila para los videos diarios automáticos (sibila-diario.tsx):
# 720×1280, 24 fps, 12 s, sin audio, a public/videos/sibila-escenas/. El cron las baja por URL (no van en la función).
# Las de 4 s (A, B, D) se ralentizan con cuadros intermedios para que duren lo mismo.
set -euo pipefail
cd "$(dirname "$0")/../../.."; S=public/videos/sibila-escenas; mkdir -p "$S"
declare -A ORIGEN=(
  [mapa-cielo]=marketing/videos/escenas-sibila/mapa-cielo.mp4 [mirada]=marketing/videos/escenas-sibila/mirada.mp4 [velo-oro]=marketing/videos/escenas-sibila/velo-oro.mp4
  [mesa-manana]=marketing/videos/escenas-sibila/mesa-manana.mp4 [diosa-noche]=marketing/videos/escenas-sibila/diosa-noche.mp4 [jardin-noche]=marketing/videos/escenas-sibila/jardin-noche.mp4
  [velas-agua]=marketing/videos/escenas-sibila/velas-agua.mp4 [almanaque]=marketing/videos/87-2027-por-signo/clips/V1.mp4 [vela-cartas]=marketing/videos/87-2027-por-signo/clips/V2.mp4
  [estrellas]=marketing/videos/87-2027-por-signo/clips/V3.mp4 [perfil]=marketing/videos/87-2027-por-signo/clips/V4.mp4 [cartas-colgadas]=marketing/videos/87-2027-por-signo/clips/A.mp4
  [signos]=marketing/videos/87-2027-por-signo/clips/B.mp4
)
for N in "${!ORIGEN[@]}"; do
  F="${ORIGEN[$N]}"; D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$F"); FAC=$(python3 -c "print(round(max(1.0,12.2/$D),4))")
  ffmpeg -nostdin -v error -y -i "$F" -an -vf "scale=720:1280:flags=lanczos,setpts=$FAC*PTS,minterpolate=fps=24:mi_mode=mci:mc_mode=aobmc:vsbmc=1,trim=0:12,setpts=PTS-STARTPTS,format=yuv420p" \
    -c:v libx264 -preset slow -crf 24 -movflags +faststart "$S/$N.mp4"
  echo "$N $(du -h "$S/$N.mp4" | cut -f1)"
done
