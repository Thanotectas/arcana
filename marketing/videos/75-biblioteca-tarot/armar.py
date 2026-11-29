#!/usr/bin/env python3
"""Video 75 · La Biblioteca de Sibila · El tarot (documental, ~50 s, voz de Sibila).

Tramos: Milán 1450 → París 1781 → Londres 1909 → los arcanos → la tirada (clip de Flow) → Sibila invita (clip de Flow).
Títulos de capas.html sincronizados con la voz (tiempos medidos con faster-whisper, ver voz/tiempos.txt).

Uso: armar.py <es | ar | en | pt | fr | tr | id | hi>  (los seis últimos con voz en español y subtítulos)
"""
import os, subprocess, sys, tempfile

DIR = os.path.dirname(os.path.abspath(__file__))
IDIOMA = sys.argv[1]
# Solo hay voz en español y árabe; los demás idiomas usan la voz en español con subtítulos en su idioma.
VOZ = "ar" if IDIOMA == "ar" else "es"
# París, Londres, 78 cartas, «22», «56», tirada, Sibila, fin (s)
MOMENTOS = {
    "es": [11.94, 21.60, 29.66, 31.38, 35.58, 39.12, 44.42, 48.60],
    "ar": [13.22, 25.40, 35.40, 37.06, 42.10, 45.90, 50.58, 56.00],
}[VOZ]
RETRASO = 0.2  # la voz entra 0,2 s después
m = [x + RETRASO for x in MOMENTOS]
paris, londres, cartas, n22, n56, tirada, sibila, fin = m
F = round(fin + 1.4, 2)
X = 0.5  # fundido entre tramos

def corre(cmd):
    subprocess.run(cmd, check=True)

t = tempfile.mkdtemp()
CACHE = os.path.join(tempfile.gettempdir(), f"75-base-{VOZ}.mp4")  # el fondo es igual para todos los idiomas de una voz
# (fuente, inicio, final, recorte previo w:h:x:y o None)
tramos = [
    ("imagenes/1-milan.jpg", 0, paris, None),
    ("imagenes/2-paris.jpg", paris, londres, None),
    ("imagenes/3-londres.jpg", londres, cartas, None),
    ("imagenes/4-arcanos.jpg", cartas, tirada, None),
    ("clips/tirada.mp4", tirada, sibila, None),
    ("clips/sibila.mp4", sibila, F, None),
]
if not os.path.exists(CACHE):
    partes = []
    for i, (fuente, a, b, recorte) in enumerate(tramos):
        dur = (b - a) + (X if i < len(tramos) - 1 else 0)
        salida = f"{t}/p{i}.mp4"
        ruta = os.path.join(DIR, fuente)
        if fuente.endswith(".jpg"):
            n = int(round(dur * 30))
            pre = f"crop={recorte}," if recorte else ""
            # Zoom lento hacia el centro , con la imagen al doble para que no tiemble.
            vf = (f"{pre}scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,scale=2160:3840,"
                  f"zoompan=z='1+0.10*on/{n}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={n}:s=1080x1920:fps=30,format=yuv420p")
            corre(["ffmpeg", "-nostdin", "-loglevel", "error", "-y", "-loop", "1", "-i", ruta, "-vf", vf, "-frames:v", str(n), "-c:v", "libx264", "-crf", "14", "-preset", "fast", salida])
        else:
            largo = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", ruta]).decode())
            if dur <= largo:
                # El final del clip (donde pasa lo importante: el rostro de luz, la mano que invita).
                inicio = max(0, largo - dur - 0.05)
                vf = f"trim=start={inicio:.2f},setpts=PTS-STARTPTS,scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30,format=yuv420p"
            else:
                f = dur / largo
                vf = f"setpts={f:.4f}*PTS,minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:vsbmc=1,scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,format=yuv420p"
            corre(["ffmpeg", "-nostdin", "-loglevel", "error", "-y", "-i", ruta, "-vf", vf, "-t", f"{dur:.2f}", "-an", "-c:v", "libx264", "-crf", "14", "-preset", "fast", salida])
        partes.append(salida)

    # Fundidos encadenados.
    entradas = sum([["-i", p] for p in partes], [])
    filtro, prev, off = [], "[0:v]", 0.0
    for i in range(1, len(partes)):
        off = tramos[i][1]
        filtro.append(f"{prev}[{i}:v]xfade=transition=fade:duration={X}:offset={off:.2f}[v{i}]")
        prev = f"[v{i}]"
    corre(["ffmpeg", "-nostdin", "-loglevel", "error", "-y", *entradas, "-filter_complex", ";".join(filtro), "-map", prev, "-t", f"{F}", "-c:v", "libx264", "-crf", "14", "-preset", "fast", CACHE])

capas = ",".join(f"{x:.2f}" for x in [paris, londres, cartas, n22, n56, tirada, sibila, F])
env = dict(os.environ, NODE_PATH=subprocess.check_output(["npm", "root", "-g"]).decode().strip())
subprocess.run(["node", f"{DIR}/cuadros.cjs", f"{DIR}/capas.html#{IDIOMA},{capas}", f"{t}/c", str(F)], check=True, env=env)

salida = f"{DIR}/75-biblioteca-tarot-{IDIOMA}.mp4"
kb = int((8.8 * 8 * 1024) / F - 140)
fa = f"[2:a]adelay={int(RETRASO * 1000)}|{int(RETRASO * 1000)},apad,afade=t=out:st={F - 0.8:.2f}:d=0.8[a]"
base = ["ffmpeg", "-nostdin", "-loglevel", "error", "-y", "-i", CACHE, "-framerate", "30", "-i", f"{t}/c/%05d.png"]
corre(base + ["-filter_complex", "[0:v][1:v]overlay=0:0,format=yuv420p[v]", "-map", "[v]", "-c:v", "libx264", "-preset", "slow", "-b:v", f"{kb}k", "-pass", "1", "-passlogfile", f"{t}/p", "-an", "-t", f"{F}", "-f", "mp4", "/dev/null"])
corre(base + ["-i", f"{DIR}/voz/{VOZ}.mp3", "-filter_complex", f"[0:v][1:v]overlay=0:0,format=yuv420p[v];{fa}", "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-preset", "slow", "-b:v", f"{kb}k", "-pass", "2", "-passlogfile", f"{t}/p", "-c:a", "aac", "-b:a", "128k", "-t", f"{F}", "-movflags", "+faststart", salida])
# Versión liviana para la ficha de la Biblioteca (720p, ~4 MB), como las demás de /public/arcano.
liviana = f"{DIR}/75-biblioteca-tarot-{IDIOMA}-720.mp4"
corre(["ffmpeg", "-nostdin", "-loglevel", "error", "-y", "-i", salida, "-vf", "scale=720:1280", "-c:v", "libx264", "-preset", "slow", "-b:v", "560k", "-maxrate", "700k", "-bufsize", "1400k", "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart", liviana])
print(f"listo: {salida} ({F} s) · liviana {liviana}")
