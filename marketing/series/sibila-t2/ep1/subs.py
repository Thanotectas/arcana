#!/usr/bin/env python3
"""Subtítulos del Ep1 de «El almanaque viaja» (temporada 2). Uso: python3 subs.py es|ar|hi → subs-<idioma>.ass.
Los cortes entre frases salen de las pausas de cada voz (silencedetect); los estilos son los de la temporada 1."""
import re, subprocess, sys
RLM = "‏"
# Inicio de cada voz (s): seis planos de 8 s (0–48) y la tarjeta de cierre (48–52.5).
INICIO = {1: 0.6, 2: 8.5, 3: 16.4, 4: 24.6, 5: 32.5, 6: 40.6}
FIN = 52.5
T = {
 "es": {"serie": "EL ALMANAQUE VIAJA · EPISODIO 1", "gancho": "Bajo la tapa había un mapa.\\NCinco ciudades.",
  1: ["Al forrar la tapa vieja,\\Ncayó un mapa.", "Cinco círculos de tinta."],
  2: ["El primero estaba en la India,\\Nhace mil años."],
  3: ["Un sabio persa, Al-Biruni,\\Naprendió sánscrito…", "para entender cómo\\Nleían el cielo allí."],
  4: ["Copió sus tablas de estrellas\\Nen su propia lengua.", "Dos tradiciones\\Nen una misma página."],
  5: ["Y desde una montaña,\\Ncon solo mirar el horizonte…", "calculó el tamaño\\Nde la Tierra."],
  6: ["Junto al círculo,\\Nuna línea en árabe…", "«El cielo no tiene\\Nun solo idioma.»"],
  "fin": ["PRÓXIMO EPISODIO", "Samarcanda", "Mil estrellas y una huida ✦", "ARCANA · miarcana.com"]},
 "ar": {"serie": "التقويم يسافر · الحلقة 1", "gancho": "تحت الغلاف كانت هناك خريطة.\\Nخمس مدن.",
  1: ["حين بدّلتُ الغلاف القديم،\\Nسقطت خريطة.", "خمس دوائر من الحبر."],
  2: ["الأولى كانت في الهند،\\Nقبل ألف عام."],
  3: ["عالِم فارسي، البيروني،\\Nتعلّم السنسكريتية…", "ليفهم كيف يقرؤون\\Nالسماء هناك."],
  4: ["نسخ جداول نجومهم بلغته.", "تقليدان في صفحة واحدة."],
  5: ["ومن فوق جبل،\\Nبالنظر إلى الأفق وحده…", "حسب حجم الأرض."],
  6: ["بجانب الدائرة،\\Nسطر بالعربية…", "«السماء ليست لها\\Nلغة واحدة.»"],
  "fin": ["الحلقة القادمة", "سمرقند", "ألف نجمة وهروب ✦", "ARCANA · miarcana.com/ar"]},
 "hi": {"serie": "पंचांग की यात्रा · एपिसोड 1", "gancho": "कवर के नीचे एक नक्शा था।\\Nपाँच शहर।",
  1: ["पुराना कवर बदलते हुए\\Nएक नक्शा गिरा।", "स्याही के पाँच घेरे।"],
  2: ["पहला भारत में था,\\Nहज़ार साल पहले।"],
  3: ["एक फ़ारसी विद्वान, अल-बिरूनी,\\Nने संस्कृत सीखी…", "ताकि समझ सके कि वहाँ\\Nआकाश कैसे पढ़ा जाता है।"],
  4: ["उसने उनकी तारा-सारणियाँ\\Nअपनी भाषा में उतारीं।", "एक ही पन्ने पर\\Nदो परंपराएँ।"],
  5: ["और एक पहाड़ से,\\Nसिर्फ़ क्षितिज देखकर…", "उसने पृथ्वी का आकार\\Nनिकाल लिया।"],
  6: ["घेरे के पास\\Nअरबी में एक पंक्ति…", "«आकाश की कोई\\Nएक भाषा नहीं होती।»"],
  "fin": ["अगला एपिसोड", "समरकंद", "हज़ार तारे और एक पलायन ✦", "ARCANA · miarcana.com/hi"]},
 "en": {"serie": "THE ALMANAC TRAVELS · EPISODE 1", "gancho": "Under the cover there was a map.\\NFive cities.", 1: ["When I re-covered the old binding,\\Na map fell out.", "Five circles of ink."], 2: ["The first was in India,\\Na thousand years ago."], 3: ["A Persian scholar, Al-Biruni,\\Nlearned Sanskrit…", "to understand how they\\Nread the sky there."], 4: ["He copied their star tables\\Ninto his own language.", "Two traditions\\Non one page."], 5: ["And from a mountain,\\Njust by watching the horizon…", "he calculated the size\\Nof the Earth."], 6: ["Next to the circle,\\Na line in Arabic…", "«The sky does not have\\Njust one language.»"], "fin": ["NEXT EPISODE", "Samarkand", "A thousand stars and an escape ✦", "ARCANA · miarcana.com/en"]},
 "tr": {"serie": "ALMANAK YOLCULUKTA · 1. BÖLÜM", "gancho": "Kapağın altında bir harita vardı.\\NBeş şehir.", 1: ["Eski kapağı yenilerken\\Nbir harita düştü.", "Beş mürekkep dairesi."], 2: ["İlki Hindistan'daydı,\\Nbin yıl önce."], 3: ["Fars bir bilgin, Bîrûnî,\\Noradakilerin gökyüzünü…", "nasıl okuduğunu anlamak için\\NSanskritçe öğrendi."], 4: ["Onların yıldız tablolarını\\Nkendi diline aktardı.", "Aynı sayfada\\Niki gelenek."], 5: ["Ve bir dağın tepesinden,\\Nyalnızca ufka bakarak…", "Dünya'nın büyüklüğünü\\Nhesapladı."], 6: ["Dairenin yanında,\\NArapça bir satır…", "«Gökyüzünün tek bir\\Ndili yoktur.»"], "fin": ["SONRAKİ BÖLÜM", "Semerkant", "Bin yıldız ve bir kaçış ✦", "ARCANA · miarcana.com/tr"]}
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
ev += [f"Dialogue: 0,{ts(48.2)},{ts(FIN)},Fin1,,0,0,0,,{{\\pos(540,800)\\fad(300,0)}}{w(f1)}",
       f"Dialogue: 0,{ts(48.6)},{ts(FIN)},Fin2,,0,0,0,,{{\\pos(540,930)\\fad(400,0)}}{w(f2)}",
       f"Dialogue: 0,{ts(49.2)},{ts(FIN)},Fin3,,0,0,0,,{{\\pos(540,1080)\\fad(400,0)}}{w(f3)}",
       f"Dialogue: 0,{ts(49.2)},{ts(FIN)},{'Fin1' if L == 'es' else 'Url'},,0,0,0,,{{\\pos(540,1700)\\fad(400,0)}}{url}"]
open(f"subs-{L}.ass", "w", encoding="utf-8").write(cab + "\n".join(ev) + "\n")
print("\n".join(ev[4:]))
