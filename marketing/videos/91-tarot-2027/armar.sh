#!/usr/bin/env bash
# Reel 91 · «Tu tarot de 2027»: tirada colectiva (12 meses + La Balanza) y la carta personal (día + mes + 2027).
# Uso: ./armar.sh <es|ar|hi|en|tr> → 91-tarot-2027-<idioma>.mp4 (< 10 MB). Capas: tarot.html + datos.js; fondo: clips/inicio.mp4 y clips/final.mp4.
set -euo pipefail
cd "$(dirname "$0")"; L=${1:-es}; T=$(mktemp -d)
# Momentos de cada voz (segundos desde su inicio): «La Balanza» · «Suma» · «14 de marzo» · «2044» · «10» · «Guarda»
case "$L" in
 es) W="4.32 2.72 7.04 8.56 10.64 4.80";; ar) W="3.28 2.05 7.20 9.16 11.44 4.64";; hi) W="4.40 2.84 8.08 9.32 11.04 5.24";; en) W="5.16 1.68 6.08 10.72 15.20 5.12";; tr) W="4.44 1.60 5.68 10.32 15.64 5.12";;
esac
J=$(python3 - "$L" "$W" <<'P'
import json,subprocess,sys
L,W=sys.argv[1],[float(x) for x in sys.argv[2].split()]
d=[float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f"voz/{L}/v{i}.mp3"],capture_output=True,text=True).stdout) for i in (1,2,3,4)]
t={}; t["v1"]=0.3; t["ganchoFin"]=round(t["v1"]+d[0]+0.2,2); t["reparto"]=round(t["ganchoFin"]-0.9,2); t["giros"]=round(t["reparto"]+1.9,2)
t["v2"]=round(t["giros"]+12+0.3,2); t["balanza"]=round(t["v2"]+W[0],2); t["v3"]=round(t["v2"]+d[1]+0.4,2)
t["formula"]=round(t["v3"]+W[1],2); t["ejemplo"]=round(t["v3"]+W[2],2); t["suma"]=round(t["v3"]+W[3],2); t["diez"]=round(t["v3"]+W[4],2)
t["v4"]=round(t["v3"]+d[2]+0.4,2); t["guardar"]=round(t["v4"]+W[5],2); t["fin"]=round(t["v4"]+d[3]+1.0,2)
print(json.dumps({"idioma":L,"t":t}))
P
)
F=$(python3 -c "import json,sys;print(json.loads(sys.argv[1])['t']['fin'])" "$J")
V4=$(python3 -c "import json,sys;print(json.loads(sys.argv[1])['t']['v4'])" "$J")
GF=$(python3 -c "import json,sys;print(json.loads(sys.argv[1])['t']['ganchoFin'])" "$J")
echo "$L: $J"
# Fondo: Sibila levanta el velo (gancho) · negro · Sibila da vuelta una carta (cierre).
MID=$(python3 -c "print(round($V4-($GF+0.5),2))"); FIN=$(python3 -c "print(round($F-$V4,2))")
ffmpeg -nostdin -v error -y -i clips/inicio.mp4 -i clips/final.mp4 -f lavfi -i color=black:s=1080x1920:r=30:d=$MID -filter_complex "\
[0:v]trim=0:$(python3 -c "print($GF+0.5)"),setpts=PTS-STARTPTS,fps=30,scale=1080:1920:flags=lanczos,setsar=1[a];\
[1:v]setpts=$(python3 -c "print(round(max(1,$FIN/10),3))")*PTS,fps=30,scale=1080:1920:flags=lanczos,setsar=1,trim=0:$FIN,setpts=PTS-STARTPTS[c];\
[a][2:v][c]concat=n=3:v=1:a=0,format=yuv420p[v]" -map "[v]" -c:v libx264 -crf 14 -preset fast -t $F $T/base.mp4
NODE_PATH="$(npm root -g)" node cuadros.cjs "$PWD/tarot.html#$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(sys.argv[1]))" "$J")" "$T/c" "$F"
P=($(python3 -c "import json,sys;t=json.loads(sys.argv[1])['t'];print(int(t['v1']*1000),int(t['v2']*1000),int(t['v3']*1000),int(t['v4']*1000))" "$J"))
ffmpeg -nostdin -v error -y $(for i in 1 2 3 4; do echo -i voz/$L/v$i.mp3; done) -ss 60 -i ../../series/sibila-historia/musica/where-the-river-bends.mp3 -filter_complex "\
[0:a]adelay=${P[0]}|${P[0]}[a1];[1:a]adelay=${P[1]}|${P[1]}[a2];[2:a]adelay=${P[2]}|${P[2]}[a3];[3:a]adelay=${P[3]}|${P[3]}[a4];\
[a1][a2][a3][a4]amix=inputs=4:normalize=0,volume=1.5,apad=whole_dur=$F,asplit=2[voz][k];\
[4:a]atrim=0:$F,asetpts=PTS-STARTPTS,volume=0.3,afade=t=in:d=1,afade=t=out:st=$(python3 -c "print($F-2)"):d=2[m0];\
[m0][k]sidechaincompress=threshold=0.03:ratio=6:attack=30:release=600[m];[voz][m]amix=inputs=2:normalize=0,alimiter=limit=0.95[a]" -map "[a]" -c:a aac -b:a 128k $T/a.m4a
KB=$(python3 -c "print(int(9.2*8*1024/$F-140))")
for p in 1 2; do ffmpeg -nostdin -v error -y -i $T/base.mp4 -framerate 30 -i "$T/c/%05d.png" -i $T/a.m4a -filter_complex "[0:v][1:v]overlay=0:0,format=yuv420p[v]" -map "[v]" -map 2:a -c:v libx264 -preset slow -b:v ${KB}k -pass $p -passlogfile $T/p -c:a copy -t $F -movflags +faststart $( [ $p = 1 ] && echo "-an -f mp4 /dev/null" || echo "91-tarot-2027-$L.mp4" ); done
rm -rf $T; ls -la 91-tarot-2027-$L.mp4
