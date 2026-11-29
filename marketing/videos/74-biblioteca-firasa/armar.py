#!/usr/bin/env python3
"""Video 74 · La Biblioteca de Sibila · La firasa (documental, ~50 s, voz de Sibila).

Tramos: el desierto (qiyāfa) → Bagdad (Polemón y el Sirr al-asrār) → el manuscrito (Kitāb al-firāsa y los rasgos) →
China e India → el espejo (clip de Flow) → Sibila invita (clip de Flow). Las imágenes van con zoom lento y fundidos;
los títulos salen de capas.html sincronizados con la voz (tiempos medidos con faster-whisper).

Uso: armar.py <es | ar | en | pt | fr | tr | id | hi>  (los cuatro últimos con voz en español y subtítulos)   → 74-biblioteca-firasa-<idioma>.mp4 (y la versión liviana de 720p para /public/arcano)
"""
import os, subprocess, sys, tempfile

DIR = os.path.dirname(os.path.abspath(__file__))
IDIOMA = sys.argv[1]
# Solo hay voz en español y árabe; los demás idiomas usan la voz en español con subtítulos en su idioma.
VOZ = "ar" if IDIOMA == "ar" else "es"
# libros, bagdad, siglo XII, frente, ojos, labios, China, hoy, sube, fin (s)
MOMENTOS = {
    "es": [15.26, 21.56, 26.08, 30.04, 32.42, 34.90, 36.98, 41.22, 45.90, 48.88],
    "ar": [14.56, 20.92, 26.08, 30.68, 32.22, 34.86, 36.74, 42.08, 47.64, 51.92],
}[VOZ]
RETRASO = 0.2  # la voz entra 0,2 s después
m = [x + RETRASO for x in MOMENTOS]
libros, bagdad, siglo, frente, ojos, labios, china, hoy, sube, fin = m
F = round(fin + 1.4, 2)
X = 0.5  # fundido entre tramos

def corre(cmd):
    subprocess.run(cmd, check=True)

t = tempfile.mkdtemp()
CACHE = os.path.join(tempfile.gettempdir(), f"74-base-{VOZ}.mp4")  # el fondo es igual para todos los idiomas de una voz
# (fuente, inicio, final, recorte previo w:h:x:y o None)
tramos = [
    ("imagenes/1-desierto.jpg", 0, libros, "880:1564:180:120"),
    ("imagenes/2-bagdad.jpg", libros, siglo, None),
    ("imagenes/3-manuscrito.jpg", siglo, china, None),
    ("imagenes/4-china.jpg", china, hoy, None),
    ("clips/espejo.mp4", hoy, sube, None),
    ("clips/sibila.mp4", sube, F, None),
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
            # Zoom lento hacia el centro (en el desierto, hacia la caravana), con la imagen al doble para que no tiemble.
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

capas = ",".join(f"{x:.2f}" for x in [libros, bagdad, siglo, frente, ojos, labios, china, hoy, sube, F])
env = dict(os.environ, NODE_PATH=subprocess.check_output(["npm", "root", "-g"]).decode().strip())
subprocess.run(["node", f"{DIR}/cuadros.cjs", f"{DIR}/capas.html#{IDIOMA},{capas}", f"{t}/c", str(F)], check=True, env=env)

salida = f"{DIR}/74-biblioteca-firasa-{IDIOMA}.mp4"
kb = int((8.8 * 8 * 1024) / F - 140)
fa = f"[2:a]adelay={int(RETRASO * 1000)}|{int(RETRASO * 1000)},apad,afade=t=out:st={F - 0.8:.2f}:d=0.8[a]"
base = ["ffmpeg", "-nostdin", "-loglevel", "error", "-y", "-i", CACHE, "-framerate", "30", "-i", f"{t}/c/%05d.png"]
corre(base + ["-filter_complex", "[0:v][1:v]overlay=0:0,format=yuv420p[v]", "-map", "[v]", "-c:v", "libx264", "-preset", "slow", "-b:v", f"{kb}k", "-pass", "1", "-passlogfile", f"{t}/p", "-an", "-t", f"{F}", "-f", "mp4", "/dev/null"])
corre(base + ["-i", f"{DIR}/voz/{VOZ}.mp3", "-filter_complex", f"[0:v][1:v]overlay=0:0,format=yuv420p[v];{fa}", "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-preset", "slow", "-b:v", f"{kb}k", "-pass", "2", "-passlogfile", f"{t}/p", "-c:a", "aac", "-b:a", "128k", "-t", f"{F}", "-movflags", "+faststart", salida])
# Versión liviana para la ficha de la Biblioteca (720p, ~4 MB), como las demás de /public/arcano.
liviana = f"{DIR}/74-biblioteca-firasa-{IDIOMA}-720.mp4"
corre(["ffmpeg", "-nostdin", "-loglevel", "error", "-y", "-i", salida, "-vf", "scale=720:1280", "-c:v", "libx264", "-preset", "slow", "-b:v", "560k", "-maxrate", "700k", "-bufsize", "1400k", "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart", liviana])
print(f"listo: {salida} ({F} s) · liviana {liviana}")
