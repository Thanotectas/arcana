#!/usr/bin/env bash
# Sube videos (mp4) o pósters (jpg) al bucket público «videos» de Supabase con la función de borde subir-video.
# Uso: SUBIR_VIDEO_CLAVE=… scripts/subir-videos.sh public/videos series/ep5t2-es.mp4 signos/2027-leo-tr.mp4 …
# La clave está en public.claves_internas (nombre «subir_video»; solo la lee el rol de servicio).
# URL pública resultante: https://wclgoyvcowauadfnfewe.supabase.co/storage/v1/object/public/videos/<ruta>
set -u
: "${SUBIR_VIDEO_CLAVE:?Falta SUBIR_VIDEO_CLAVE}"
BASE=$1; shift
for r in "$@"; do
  for i in 1 2 3; do
    out=$(curl -s -w ' %{http_code}' -X PUT --data-binary @"$BASE/$r" -H "x-clave: $SUBIR_VIDEO_CLAVE" \
      -H "Content-Type: application/octet-stream" "https://wclgoyvcowauadfnfewe.supabase.co/functions/v1/subir-video?ruta=$r")
    [[ "$out" == *" 200" ]] && break; sleep 3
  done
  echo "$r ${out##* }"
done
