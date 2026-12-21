#!/usr/bin/env python3
"""Anuncio del endulzamiento (≈18 s, 1080×1920, < 10 MB). Uso: python3 armar.py es|en|tr|ar|hi → anuncio-<idioma>.mp4
Escenas: pareja (clips/a.mp4; en árabe no, por las copas de vino) → miel → lazo → imagen del ritual → tarjeta final.
Voz de Sibila en voz/<idioma>-1..4.mp3; los subtítulos van solo sobre los clips (la imagen y la tarjeta ya llevan texto)."""
import re, subprocess, sys, tempfile, os
L = sys.argv[1]
R = "../.."
SUBS = {
 "es": ["¿Quieres más dulzura\\Nen tu relación?", "Con una foto de los dos,\\Npreparo tu endulzamiento:", "el lazo rojo,\\Nla miel y tu frase."],
 "en": ["Want more sweetness\\Nin your relationship?", "With one photo of you two,\\NI prepare your sweetening ritual:", "the red ribbon,\\Nthe honey and your phrase."],
 "tr": ["İlişkinde daha çok\\Ntatlılık mı istiyorsun?", "İkinizin bir fotoğrafıyla\\Ntatlandırma ritüelini hazırlıyorum:", "kırmızı kurdele,\\Nbal ve dileğin."],
 "ar": ["هل تتمنّيان مزيدًا من الحلاوة\\Nفي علاقتكما؟", "بصورة واحدة لكما،\\Nأُعدّ طقس العسل:", "الشريط الأحمر\\Nوالعسل وعبارتكما."],
 "hi": ["अपने रिश्ते में\\Nथोड़ी और मिठास?", "आप दोनों की एक फ़ोटो से\\Nमैं आपका मधु अनुष्ठान तैयार करती हूँ:", "लाल रिबन,\\Nशहद और आपका वाक्य।"],
}
RLM = "\u200f"

def dur(f):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f], capture_output=True, text=True).stdout)

def corte(f):
    """El silencio más largo dentro de la voz 2 (la pausa de los dos puntos)."""
    err = subprocess.run(["ffmpeg", "-nostdin", "-i", f, "-af", "silencedetect=noise=-35dB:d=0.15", "-f", "null", "-"], capture_output=True, text=True).stderr
    ini = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", err)]
    fin = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", err)]
    d = dur(f)
    sil = [(a, b) for a, b in zip(ini, fin) if 0.3 < a and b < d - 0.3]
    return max(sil, key=lambda s: s[1] - s[0]) if sil else (d * 0.55, d * 0.55)

d = [dur(f"voz/{L}-{i}.mp3") for i in range(1, 5)]
v1 = 0.3
v2 = max(3.0, v1 + d[0] + 0.25)
v3 = v2 + d[1] + 0.35
v4 = v3 + d[2] + 1.8
T = v4 + d[3] + 1.6
mitad = (v2 + v3) / 2 if L != "ar" else v3 / 2

ts = lambda t: f"0:{int(t // 60):02d}:{t % 60:05.2f}"
w = (lambda s: RLM + s.replace("\\N", RLM + "\\N" + RLM) + RLM) if L == "ar" else (lambda s: s)
cab = open(f"{R}/series/sibila-historia/ep3/subs-{L if L in ('ar', 'hi') else 'es'}.ass", encoding="utf-8").read().split("[Events]")[0]
a, b = corte(f"voz/{L}-2.mp3")
ev = ["[Events]", "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text",
      f"Dialogue: 0,{ts(v1)},{ts(v1 + d[0] + 0.3)},Sub,,0,0,0,,{w(SUBS[L][0])}",
      f"Dialogue: 0,{ts(v2)},{ts(v2 + a + 0.1)},Sub,,0,0,0,,{w(SUBS[L][1])}",
      f"Dialogue: 0,{ts(v2 + b - 0.05)},{ts(v3 - 0.05)},Sub,,0,0,0,,{w(SUBS[L][2])}"]
tmp = tempfile.mkdtemp()
subs = os.path.join(tmp, "subs.ass")
open(subs, "w", encoding="utf-8").write(cab + "\n".join(ev) + "\n")

N = "fps=30,scale=1080:1920:flags=lanczos,setsar=1"
esc = []  # (entrada, filtro)
if L != "ar":
    esc.append(("clips/a.mp4", f"trim=0.5:{0.5 + v2},setpts=PTS-STARTPTS,{N},fade=t=in:d=0.4"))
    esc.append(("clips/miel.mp4", f"trim=0:{mitad - v2},setpts=PTS-STARTPTS,{N}"))
else:
    esc.append(("clips/miel.mp4", f"trim=0:{mitad},setpts=PTS-STARTPTS,{N},fade=t=in:d=0.4"))
esc.append(("clips/lazo.mp4", f"trim=0:{v3 - mitad},setpts=PTS-STARTPTS,{N}"))
fr = round((v4 - 0.2 - v3) * 30)
esc.append((f"ritual-{L}.jpg", f"loop=loop={fr}:size=1:start=0,setpts=N/30/TB,scale=2160:3840,zoompan=z='1+0.07*on/{fr}':x='iw/2-iw/zoom/2':y='ih*0.46-ih/zoom/2':d=1:s=1080x1920:fps=30,trim=end_frame={fr},fade=t=in:d=0.35"))
fr2 = round((T - (v4 - 0.2)) * 30)
esc.append((f"fin-{L}.png", f"loop=loop={fr2}:size=1:start=0,setpts=N/30/TB,{N},trim=end_frame={fr2},format=yuv420p,fade=t=in:d=0.4,fade=t=out:st={T - v4 - 0.6:.2f}:d=0.6"))
entradas = []
for e, _ in esc:
    entradas += ["-i", e]
fc = ";".join(f"[{i}:v]{f},format=yuv420p[s{i}]" for i, (_, f) in enumerate(esc))
fc += ";" + "".join(f"[s{i}]" for i in range(len(esc))) + f"concat=n={len(esc)}:v=1:a=0,subtitles={subs}:fontsdir={R}/../src/app/fuentes[v]"
subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", *entradas, "-filter_complex", fc, "-map", "[v]", "-c:v", "libx264", "-crf", "14", "-preset", "fast", os.path.join(tmp, "v.mp4")], check=True)

voces = []
for i in range(4):
    voces += ["-i", f"voz/{L}-{i + 1}.mp3"]
ms = [int(x * 1000) for x in (v1, v2, v3, v4)]
fa = ";".join(f"[{i}:a]adelay={m}|{m}[a{i}]" for i, m in enumerate(ms))
fa += f";[a0][a1][a2][a3]amix=inputs=4:normalize=0,volume=1.7,apad=whole_dur={T:.2f},asplit=2[voz][clave]"
fa += f";[4:a]atrim=0:{T:.2f},asetpts=PTS-STARTPTS,volume=0.24,afade=t=in:d=1,afade=t=out:st={T - 1.5:.2f}:d=1.5[m0];[m0][clave]sidechaincompress=threshold=0.02:ratio=8:attack=30:release=600[mus]"
fa += f";[voz][mus]amix=inputs=2:normalize=0,alimiter=limit=0.95,atrim=0:{T:.2f}[out]"
subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", *voces, "-ss", "20", "-i", f"{R}/series/sibila-historia/musica/where-the-river-bends.mp3", "-filter_complex", fa, "-map", "[out]", "-c:a", "aac", "-b:a", "128k", os.path.join(tmp, "a.m4a")], check=True)
for p in (1, 2):
    destino = ["-f", "mp4", "/dev/null"] if p == 1 else [f"anuncio-{L}.mp4"]
    subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", os.path.join(tmp, "v.mp4"), "-i", os.path.join(tmp, "a.m4a"), "-map", "0:v", "-map", "1:a", "-c:v", "libx264", "-preset", "slow", "-b:v", "3200k", "-pass", str(p), "-passlogfile", os.path.join(tmp, "log"), "-c:a", "copy", "-movflags", "+faststart", "-t", f"{T:.2f}", *destino], check=True)
print(L, f"{T:.1f} s", os.path.getsize(f"anuncio-{L}.mp4") // 1024, "KB")
