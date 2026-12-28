#!/usr/bin/env python3
"""Subtítulos del Ep5 de «El almanaque viaja» (temporada 2). Uso: python3 subs.py es|ar|hi|en|tr → subs-<idioma>.ass.
Los cortes entre frases salen de las pausas de cada voz (silencedetect); los estilos son los de la temporada 1."""
import re, subprocess, sys
RLM = "‏"
# Inicio de cada voz (s). Planos: 8, 8, 5,3, 8, 8 y 8,3 s (0–45,6); tarjeta final 45,6–50,8.
INICIO = {1: 0.6, 2: 8.6, 3: 16.3, 4: 21.7, 5: 30.0, 6: 40.0}
FIN = 50.8; C = 45.6
T = {
 "es": {"serie": "EL ALMANAQUE VIAJA · EPISODIO 5", "gancho": "El último círculo del mapa\\Nestaba en mi propia casa.",
  1: ["Subí a la terraza con el mapa.", "La misma donde ella\\Nme enseñó a mirar."],
  2: ["El quinto círculo no era antiguo.", "Lo había dibujado mi abuela."],
  3: ["Debajo había escrito:", "«Aquí se juntan\\Ntodos los cielos.»"],
  4: ["La India, Samarcanda,\\NMilán, Jaipur.", "Mil años de gente\\Nmirando hacia arriba."],
  5: ["Soy Sibila.", "Leo el cielo en todas sus lenguas."],
  6: ["¿Qué dice el tuyo?"],
  "fin": ["FIN DE LA TEMPORADA", "¿Qué dice tu cielo?", "Pregúntale a Sibila ✦", "ARCANA · miarcana.com/sibila"]},
 "ar": {"serie": "التقويم يسافر · الحلقة 5", "gancho": "الدائرة الأخيرة في الخريطة\\Nكانت في بيتي.",
  1: ["صعدتُ إلى السطح ومعي الخريطة.", "السطح نفسه\\Nحيث علّمتني أن أنظر."],
  2: ["الدائرة الخامسة لم تكن قديمة.", "جدّتي هي من رسمتها."],
  3: ["وتحتها كتبت:", "«هنا تلتقي كل السماوات.»"],
  4: ["الهند، سمرقند، ميلانو، جايبور.", "ألف عام من أناسٍ\\Nينظرون إلى الأعلى."],
  5: ["أنا سيبيلا.", "أقرأ السماء بكل لغاتها."],
  6: ["وسماؤك، ماذا تقول؟"],
  "fin": ["نهاية الموسم", "ماذا تقول سماؤك؟", "اسأل سيبيلا ✦", "ARCANA · miarcana.com/ar/sibila"]},
 "hi": {"serie": "पंचांग की यात्रा · एपिसोड 5", "gancho": "नक्शे का आख़िरी घेरा\\Nमेरे अपने घर में था।",
  1: ["मैं नक्शा लेकर छत पर गई।", "वही छत, जहाँ उसने\\Nमुझे देखना सिखाया था।"],
  2: ["पाँचवाँ घेरा पुराना नहीं था।", "उसे मेरी दादी ने बनाया था।"],
  3: ["उसके नीचे लिखा था:", "«यहाँ सारे आकाश मिलते हैं।»"],
  4: ["भारत, समरकंद, मिलान, जयपुर।", "हज़ार साल से\\Nऊपर देखते लोग।"],
  5: ["मैं सिबिला हूँ।", "मैं आकाश को\\Nउसकी हर भाषा में पढ़ती हूँ।"],
  6: ["और आपका आकाश क्या कहता है?"],
  "fin": ["सीज़न समाप्त", "आपका आसमान क्या कहता है?", "सिबिला से पूछिए ✦", "ARCANA · miarcana.com/hi/sibila"]},
 "en": {"serie": "THE ALMANAC TRAVELS · EPISODE 5", "gancho": "The last circle on the map\\Nwas in my own house.",
  1: ["I climbed to the rooftop with the map.", "The same one where she\\Ntaught me to look."],
  2: ["The fifth circle wasn't old.", "My grandmother had drawn it."],
  3: ["Underneath, she had written:", "“Here, all the skies meet.”"],
  4: ["India, Samarkand,\\NMilan, Jaipur.", "A thousand years of people\\Nlooking up."],
  5: ["I'm Sibila.", "I read the sky in all its languages."],
  6: ["What does yours say?"],
  "fin": ["END OF THE SEASON", "What does your sky say?", "Ask Sibila ✦", "ARCANA · miarcana.com/en/sibila"]},
 "tr": {"serie": "ALMANAK YOLCULUKTA · 5. BÖLÜM", "gancho": "Haritadaki son daire\\Nbenim evimdeydi.",
  1: ["Haritayla terasa çıktım.", "Bana bakmayı öğrettiği\\No aynı terasa."],
  2: ["Beşinci daire eski değildi.", "Onu büyükannem çizmişti."],
  3: ["Altına şunu yazmıştı:", "«Bütün gökyüzleri\\Nburada buluşur.»"],
  4: ["Hindistan, Semerkant,\\NMilano, Jaipur.", "Bin yıldır\\Nyukarı bakan insanlar."],
  5: ["Ben Sibila.", "Gökyüzünü bütün dillerinde okurum."],
  6: ["Seninki ne diyor?"],
  "fin": ["SEZON FİNALİ", "Senin gökyüzün ne diyor?", "Sibila'ya sor ✦", "ARCANA · miarcana.com/tr/sibila"]},
}

def tiempos(f):
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f], capture_output=True, text=True).stdout)
    err = subprocess.run(["ffmpeg", "-nostdin", "-i", f, "-af", "silencedetect=noise=-35dB:d=0.18", "-f", "null", "-"], capture_output=True, text=True).stderr
    ini = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", err)]
    fin = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", err)]
    sil = [(a, b) for a, b in zip(ini, fin) if a > 0.05 and b < dur - 0.05]
    voz0 = fin[0] if ini and ini[0] <= 0.05 and fin else 0.0
    voz1 = ini[-1] if len(ini) > len(fin) or (ini and fin and fin[-1] >= dur - 0.05) else dur
    return voz0, voz1, sil

def cards(textos, voz0, voz1, sil):
    n = len(textos)
    if n == 1: return [(voz0, voz1)]
    cortes = sorted(sorted(sil, key=lambda s: s[1] - s[0], reverse=True)[:n - 1])
    if len(cortes) < n - 1:
        tot = sum(len(t) for t in textos); r = []; t = voz0
        for x in textos: d = (voz1 - voz0) * len(x) / tot; r.append((t, t + d)); t += d
        return r
    bordes = [voz0] + [c for s in cortes for c in s] + [voz1]
    return [(bordes[2 * i], bordes[2 * i + 1]) for i in range(n)]

def ts(t): return f"0:{int(t // 60):02d}:{t % 60:05.2f}"

L = sys.argv[1]; tx = T[L]
w = lambda s: s if L != "ar" else RLM + s.replace("\\N", RLM + "\\N" + RLM) + RLM
import os
cab = open(f"../../sibila-historia/ep3/subs-{L if os.path.exists(f'../../sibila-historia/ep3/subs-{L}.ass') else 'es'}.ass", encoding="utf-8").read().split("[Events]")[0]
ev = ["[Events]", "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text",
      f"Dialogue: 0,{ts(0)},{ts(4.4)},Serie,,0,0,0,,{{\\fad(200,300)}}{w(tx['serie'])}",
      f"Dialogue: 0,{ts(0)},{ts(4.4)},Gancho,,0,0,0,,{{\\fad(200,300)}}{w(tx['gancho'])}"]
for k in range(1, 7):
    estilo = "Dialogo" if k == 6 else "Sub"
    v0, v1, sil = tiempos(f"voz/{L}-{k}.mp3")
    cs = [(INICIO[k] + a, INICIO[k] + b) for a, b in cards(tx[k], v0, v1, sil)]
    for i, ((a, b), t) in enumerate(zip(cs, tx[k])):
        fin = min(b + 0.35, cs[i + 1][0] - 0.02) if i + 1 < len(cs) else b + 0.35
        ev.append(f"Dialogue: 0,{ts(a)},{ts(fin)},{estilo},,0,0,0,,{w(t)}")
f1, f2, f3, url = tx["fin"]
ev += [f"Dialogue: 0,{ts(C + 0.3)},{ts(FIN)},Fin1,,0,0,0,,{{\\pos(540,800)\\fad(300,0)}}{w(f1)}",
       f"Dialogue: 0,{ts(C + 0.7)},{ts(FIN)},Fin2,,0,0,0,,{{\\pos(540,930)\\fad(400,0)}}{w(f2)}",
       f"Dialogue: 0,{ts(C + 1.3)},{ts(FIN)},Fin3,,0,0,0,,{{\\pos(540,1080)\\fad(400,0)}}{w(f3)}",
       f"Dialogue: 0,{ts(C + 1.3)},{ts(FIN)},{'Fin1' if L == 'es' else 'Url'},,0,0,0,,{{\\pos(540,1700)\\fad(400,0)}}{url}"]
open(f"subs-{L}.ass", "w", encoding="utf-8").write(cab + "\n".join(ev) + "\n")
print("\n".join(ev[4:]))
