#!/usr/bin/env python3
"""Anuncios de los rituales con foto (≈18-22 s, 1080×1920, < 10 MB).
Uso: python3 armar.py prosperidad|trabajo|abundancia es|en|tr|ar|hi → anuncio-<ritual>-<idioma>.mp4
Escenas: Sibila (gancho) → Sibila (voz 2) → imagen del ritual → tarjeta final. Clips de public/videos/sibila-escenas.
Voz en voz/<idioma>-<p|t|a><1..3>.mp3; la 4 («pruébalo en miarcana.com») es la del endulzamiento, salvo en árabe (voz/ar-4.mp3)."""
import re, subprocess, sys, tempfile, os
RIT, L = sys.argv[1], sys.argv[2]
R = "../.."
ESC = f"{R}/../public/videos/sibila-escenas"
CLIPS = {"prosperidad": ("mesa-manana", "vela-cartas"), "trabajo": ("mirada", "cartas-colgadas"), "abundancia": ("estrellas", "velas-agua"), "amor": ("jardin-noche", "velo-oro"), "mensaje": ("perfil", "almanaque")}
SUBS = {
 "prosperidad": {
  "es": ["¿Quieres que el dinero\\Nllegue y rinda?", "Con tu foto, preparo\\Ntu ritual de prosperidad:", "el lazo verde,\\Nlas monedas y tu frase."],
  "en": ["Want money\\Nto come and last?", "With your photo, I prepare\\Nyour prosperity ritual:", "the green ribbon,\\Nthe coins and your phrase."],
  "tr": ["Paranın gelip bereketlenmesini\\Nmi istiyorsun?", "Fotoğrafınla\\Nbolluk ritüelini hazırlıyorum:", "yeşil kurdele,\\Nmadeni paralar ve dileğin."],
  "ar": ["رزقٌ يأتي ويدوم؟", "بصورة واحدة،\\Nأُعدّ طقس الرزق:", "الشريط الأخضر\\Nوالعملات والعبارة."],
  "hi": ["धन आए और टिके?", "आपकी फ़ोटो से मैं आपका\\Nसमृद्धि अनुष्ठान तैयार करती हूँ:", "हरा रिबन, सिक्के\\Nऔर आपका वाक्य।"],
 },
 "trabajo": {
  "es": ["¿Buscas que se abran\\Npuertas en tu trabajo?", "Con tu foto, preparo\\Ntu ritual para el trabajo:", "el lazo naranja,\\Nel laurel y tu frase."],
  "en": ["Want doors to open\\Nin your work?", "With your photo, I prepare\\Nyour work ritual:", "the orange ribbon,\\Nthe bay leaves and your phrase."],
  "tr": ["İşinde kapıların\\Naçılmasını mı istiyorsun?", "Fotoğrafınla\\Niş ritüelini hazırlıyorum:", "turuncu kurdele,\\Ndefne ve dileğin."],
  "ar": ["أبوابٌ تنفتح\\Nفي طريق العمل؟", "بصورة واحدة،\\Nأُعدّ طقس العمل:", "الشريط البرتقالي\\Nوورق الغار والعبارة."],
  "hi": ["काम में नए\\Nदरवाज़े खुलें?", "आपकी फ़ोटो से मैं आपका\\Nकाम का अनुष्ठान तैयार करती हूँ:", "नारंगी रिबन, तेज़पत्ता\\Nऔर आपका वाक्य।"],
 },
 "abundancia": {
  "es": ["¿Quieres que en tu vida\\Nnunca falte lo que necesitas?", "Con tu foto, preparo\\Ntu ritual de abundancia:", "el lazo dorado,\\Nel trigo y tu frase."],
  "en": ["Want to never lack\\Nwhat you need?", "With your photo, I prepare\\Nyour abundance ritual:", "the golden ribbon,\\Nthe wheat and your phrase."],
  "tr": ["İhtiyacın olanın hiç\\Neksik olmamasını mı istiyorsun?", "Fotoğrafınla\\Nbereket ritüelini hazırlıyorum:", "altın kurdele,\\Nbuğday ve dileğin."],
  "ar": ["ألّا ينقص ما هو\\Nضروري أبدًا؟", "بصورة واحدة،\\Nأُعدّ طقس الوفرة:", "الشريط الذهبي\\Nوالقمح والعبارة."],
  "hi": ["ज़रूरत की चीज़\\Nकभी कम न हो?", "आपकी फ़ोटो से मैं आपका\\Nप्रचुरता अनुष्ठान तैयार करती हूँ:", "सुनहरा रिबन, गेहूँ\\Nऔर आपका वाक्य।"],
 },
 "amor": {
  "es": ["¿Quieres que el amor\\Npor fin te encuentre?", "Con tu foto, preparo tu ritual\\Npara abrir los caminos del amor:", "el lazo rosa,\\Nlas rosas y tu frase."],
  "en": ["Want love to\\Nfinally find you?", "With your photo, I prepare your ritual\\Nto open the paths of love:", "the pink ribbon,\\Nthe roses and your phrase."],
  "tr": ["Aşkın sonunda seni\\Nbulmasını mı istiyorsun?", "Fotoğrafınla aşkın yollarını\\Naçma ritüelini hazırlıyorum:", "pembe kurdele,\\Ngüller ve dileğin."],
  "ar": ["حبٌّ يجد طريقه أخيرًا؟", "بصورة واحدة،\\Nأُعدّ طقس فتح طريق الحب:", "الشريط الوردي\\Nوالورود والعبارة."],
  "hi": ["प्रेम आख़िरकार\\Nआप तक पहुँचे?", "आपकी फ़ोटो से मैं प्रेम के रास्ते\\Nखोलने का अनुष्ठान तैयार करती हूँ:", "गुलाबी रिबन, गुलाब\\Nऔर आपका वाक्य।"],
 },
 "mensaje": {
  "es": ["¿Esperas un mensaje\\Nque no llega?", "Con tu foto, preparo\\Nel ritual del mensaje:", "el lazo azul,\\Nlas plumas y tu frase."],
  "en": ["Waiting for a message\\Nthat never comes?", "With your photo, I prepare\\Nthe message ritual:", "the blue ribbon,\\Nthe feathers and your phrase."],
  "tr": ["Gelmeyen bir mesajı\\Nmı bekliyorsun?", "Fotoğrafınla\\Nmesaj ritüelini hazırlıyorum:", "mavi kurdele,\\Ntüyler ve dileğin."],
  "ar": ["رسالةٌ منتظرة لا تصل؟", "بصورة واحدة،\\Nأُعدّ طقس الرسالة:", "الشريط الأزرق\\Nوالريش والعبارة."],
  "hi": ["किसी संदेश का इंतज़ार है\\Nजो आता नहीं?", "आपकी फ़ोटो से मैं संदेश का\\Nअनुष्ठान तैयार करती हूँ:", "नीला रिबन, पंख\\Nऔर आपका वाक्य।"],
 },
}
RLM = "\u200f"
K = {"prosperidad": "p", "trabajo": "t", "abundancia": "a", "amor": "r", "mensaje": "m"}[RIT]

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

voces = [f"voz/{L}-{K}{i}.mp3" for i in (1, 2, 3)] + [f"voz/ar-4.mp3" if L == "ar" else f"../97-endulzamiento/voz/{L}-4.mp3"]
d = [dur(f) for f in voces]
v1 = 0.3
v2 = max(3.0, v1 + d[0] + 0.3)
v3 = v2 + d[1] + 0.35
v4 = v3 + d[2] + 1.8
T = v4 + d[3] + 1.6

ts = lambda t: f"0:{int(t // 60):02d}:{t % 60:05.2f}"
w = (lambda s: RLM + s.replace("\\N", RLM + "\\N" + RLM) + RLM) if L == "ar" else (lambda s: s)
cab = open(f"{R}/series/sibila-historia/ep3/subs-{L if L in ('ar', 'hi') else 'es'}.ass", encoding="utf-8").read().split("[Events]")[0]
a, b = corte(voces[1])
S = SUBS[RIT][L]
ev = ["[Events]", "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text",
      f"Dialogue: 0,{ts(v1)},{ts(v1 + d[0] + 0.3)},Sub,,0,0,0,,{w(S[0])}",
      f"Dialogue: 0,{ts(v2)},{ts(v2 + a + 0.1)},Sub,,0,0,0,,{w(S[1])}",
      f"Dialogue: 0,{ts(v2 + b - 0.05)},{ts(v3 - 0.05)},Sub,,0,0,0,,{w(S[2])}"]
tmp = tempfile.mkdtemp()
subs = os.path.join(tmp, "subs.ass")
open(subs, "w", encoding="utf-8").write(cab + "\n".join(ev) + "\n")

N = "fps=30,scale=1080:1920:flags=lanczos,setsar=1"
c1, c2 = CLIPS[RIT]
esc = [(f"{ESC}/{c1}.mp4", f"trim=0.3:{0.3 + v2},setpts=PTS-STARTPTS,{N},fade=t=in:d=0.4"),
       (f"{ESC}/{c2}.mp4", f"trim=0.5:{0.5 + v3 - v2},setpts=PTS-STARTPTS,{N}")]
fr = round((v4 - 0.2 - v3) * 30)
esc.append((f"ritual-{RIT}-{L}.jpg", f"loop=loop={fr}:size=1:start=0,setpts=N/30/TB,scale=2160:3840,zoompan=z='1+0.07*on/{fr}':x='iw/2-iw/zoom/2':y='ih*0.46-ih/zoom/2':d=1:s=1080x1920:fps=30,trim=end_frame={fr},fade=t=in:d=0.35"))
fr2 = round((T - (v4 - 0.2)) * 30)
esc.append((f"fin-{RIT}-{L}.png", f"loop=loop={fr2}:size=1:start=0,setpts=N/30/TB,{N},trim=end_frame={fr2},format=yuv420p,fade=t=in:d=0.4,fade=t=out:st={T - v4 - 0.6:.2f}:d=0.6"))
entradas = []
for e, _ in esc:
    entradas += ["-i", e]
fc = ";".join(f"[{i}:v]{f},format=yuv420p[s{i}]" for i, (_, f) in enumerate(esc))
fc += ";" + "".join(f"[s{i}]" for i in range(len(esc))) + f"concat=n={len(esc)}:v=1:a=0,subtitles={subs}:fontsdir={R}/../src/app/fuentes[v]"
subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", *entradas, "-filter_complex", fc, "-map", "[v]", "-c:v", "libx264", "-crf", "14", "-preset", "fast", os.path.join(tmp, "v.mp4")], check=True)

ent = []
for f in voces:
    ent += ["-i", f]
ms = [int(x * 1000) for x in (v1, v2, v3, v4)]
fa = ";".join(f"[{i}:a]adelay={m}|{m}[a{i}]" for i, m in enumerate(ms))
fa += f";[a0][a1][a2][a3]amix=inputs=4:normalize=0,volume=1.7,apad=whole_dur={T:.2f},asplit=2[voz][clave]"
fa += f";[4:a]atrim=0:{T:.2f},asetpts=PTS-STARTPTS,volume=0.24,afade=t=in:d=1,afade=t=out:st={T - 1.5:.2f}:d=1.5[m0];[m0][clave]sidechaincompress=threshold=0.02:ratio=8:attack=30:release=600[mus]"
fa += f";[voz][mus]amix=inputs=2:normalize=0,alimiter=limit=0.95,atrim=0:{T:.2f}[out]"
subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", *ent, "-ss", "20", "-i", f"{R}/series/sibila-historia/musica/where-the-river-bends.mp3", "-filter_complex", fa, "-map", "[out]", "-c:a", "aac", "-b:a", "128k", os.path.join(tmp, "a.m4a")], check=True)
out = f"anuncio-{RIT}-{L}.mp4"
for p in (1, 2):
    destino = ["-f", "mp4", "/dev/null"] if p == 1 else [out]
    subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", os.path.join(tmp, "v.mp4"), "-i", os.path.join(tmp, "a.m4a"), "-map", "0:v", "-map", "1:a", "-c:v", "libx264", "-preset", "slow", "-b:v", os.environ.get("BITRATE", "3200k"), "-pass", str(p), "-passlogfile", os.path.join(tmp, "log"), "-c:a", "copy", "-movflags", "+faststart", "-t", f"{T:.2f}", *destino], check=True)
print(RIT, L, f"{T:.1f} s", os.path.getsize(out) // 1024, "KB")
