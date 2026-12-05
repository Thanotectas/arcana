#!/usr/bin/env bash
# Reel 90 · كيف تحب؟ اسمك يعرف (árabe). Tiempos de la voz: مثلاً · وجذره · وأنت · اكتب · fin+1,2
cd "$(dirname "$0")" && ../_plantillas/armar-raiz.sh 90-nombre-amor-ar.mp4 "7.52,14.24,19.12,21.12,25.84"
# Español: Por ejemplo · Su raíz · ¿Y tú · Escribe · fin+1,2
../_plantillas/armar-raiz.sh 90-nombre-amor-es.mp4 "6.93,12.76,17.39,19.4,23.92" capas-es.html voz/es.mp3
