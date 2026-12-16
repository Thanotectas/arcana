#!/usr/bin/env python3
"""Subtítulos del Ep4 de «El almanaque viaja» (temporada 2). Uso: python3 subs.py es|ar|hi → subs-<idioma>.ass.
Los cortes entre frases salen de las pausas de cada voz (silencedetect); los estilos son los de la temporada 1."""
import re, subprocess, sys
RLM = "‏"
# Inicio de cada voz (s): cinco planos de 8 s, el sexto de 7,3 s (0–47,3) y la tarjeta de cierre (47,3–52,5).
# La voz 6 entra tarde para que «Y estaba aquí» caiga cuando ella levanta la mirada.
INICIO = {1: 0.6, 2: 8.8, 3: 16.6, 4: 24.4, 5: 32.4, 6: 43.0}
FIN = 52.5
T = {
 "es": {"serie": "EL ALMANAQUE VIAJA · EPISODIO 4", "gancho": "El cuarto círculo:\\Nun rey que quiso medir\\Nel tiempo con edificios.",
  1: ["Jaipur.", "El rey Jai Singh construyó relojes de sol\\Ndel tamaño de un palacio."],
  2: ["Quería que nadie pudiera discutir\\Nla hora exacta del cielo."],
  3: ["La sombra avanza un poco cada segundo.", "Puedes verla moverse."],
  4: ["Y para comprobar sus cálculos,", "usó las estrellas que Ali\\Nsalvó en Samarcanda."],
  5: ["La India, Persia y Samarcanda,", "otra vez juntas en un mismo cielo."],
  6: ["Quedaba un círculo.", "Y estaba aquí."],
  "fin": ["PRÓXIMO EPISODIO", "Aquí", "El último círculo ✦", "ARCANA · miarcana.com"]},
 "ar": {"serie": "التقويم يسافر · الحلقة 4", "gancho": "الدائرة الرابعة:\\Nملكٌ أراد أن يقيس الزمن بالمباني.",
  1: ["جايبور.", "الملك جاي سينغ بنى ساعات شمسية\\Nبحجم قصر."],
  2: ["أراد ألّا يستطيع أحد أن يجادل\\Nفي الوقت الدقيق للسماء."],
  3: ["الظلّ يتقدّم قليلًا كل ثانية.", "يمكن رؤيته وهو يتحرّك."],
  4: ["ولكي يتحقّق من حساباته،", "استعمل النجوم التي أنقذها علي\\Nفي سمرقند."],
  5: ["الهند وفارس وسمرقند،", "مجتمعة من جديد في سماء واحدة."],
  6: ["بقيت دائرة واحدة.", "وكانت هنا."],
  "fin": ["الحلقة القادمة", "هنا", "الدائرة الأخيرة ✦", "ARCANA · miarcana.com/ar"]},
 "hi": {"serie": "पंचांग की यात्रा · एपिसोड 4", "gancho": "चौथा घेरा:\\Nएक राजा, जिसने इमारतों से\\Nसमय नापना चाहा।",
  1: ["जयपुर।", "राजा जय सिंह ने महल जितनी बड़ी\\Nधूप-घड़ियाँ बनवाईं।"],
  2: ["वह चाहता था कि आकाश के सही समय पर\\Nकोई बहस न कर सके।"],
  3: ["छाया हर सेकंड थोड़ा आगे बढ़ती है।", "उसे चलते हुए देखा जा सकता है।"],
  4: ["और अपने हिसाब जाँचने के लिए", "उसने वे तारे इस्तेमाल किए\\Nजिन्हें अली ने समरकंद में बचाया था।"],
  5: ["भारत, फ़ारस और समरकंद,", "फिर एक ही आकाश में साथ।"],
  6: ["एक घेरा बाकी था।", "और वह यहीं था।"],
  "fin": ["अगला एपिसोड", "यहीं", "आख़िरी घेरा ✦", "ARCANA · miarcana.com/hi"]},
 "en": {"serie": "THE ALMANAC TRAVELS · EPISODE 4", "gancho": "The fourth circle:\\Na king who wanted to measure\\Ntime with buildings.",
  1: ["Jaipur.", "King Jai Singh built sundials\\Nthe size of a palace."],
  2: ["He wanted no one to argue about\\Nthe exact time of the sky."],
  3: ["The shadow moves a little every second.", "You can see it move."],
  4: ["And to check his calculations,", "he used the stars that Ali\\Nsaved in Samarkand."],
  5: ["India, Persia and Samarkand,", "together again in one sky."],
  6: ["One circle was left.", "And it was here."],
  "fin": ["NEXT EPISODE", "Here", "The last circle ✦", "ARCANA · miarcana.com/en"]},
 "tr": {"serie": "ALMANAK YOLCULUKTA · 4. BÖLÜM", "gancho": "Dördüncü daire:\\Nzamanı binalarla ölçmek\\Nisteyen bir kral.",
  1: ["Jaipur.", "Kral Jai Singh, saray büyüklüğünde\\Ngüneş saatleri yaptırdı."],
  2: ["Gökyüzünün tam saatini\\Nkimsenin tartışamamasını istiyordu."],
  3: ["Gölge her saniye biraz ilerler.", "Hareket ettiğini görebilirsin."],
  4: ["Ve hesaplarını doğrulamak için,", "Ali'nin Semerkant'ta kurtardığı\\Nyıldızları kullandı."],
  5: ["Hindistan, İran ve Semerkant,", "yeniden aynı gökyüzünde."],
  6: ["Geriye tek bir daire kalmıştı.", "Ve buradaydı."],
  "fin": ["SONRAKİ BÖLÜM", "Burada", "Son daire ✦", "ARCANA · miarcana.com/tr"]},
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
ev += [f"Dialogue: 0,{ts(47.6)},{ts(FIN)},Fin1,,0,0,0,,{{\\pos(540,800)\\fad(300,0)}}{w(f1)}",
       f"Dialogue: 0,{ts(48.0)},{ts(FIN)},Fin2,,0,0,0,,{{\\pos(540,930)\\fad(400,0)}}{w(f2)}",
       f"Dialogue: 0,{ts(48.6)},{ts(FIN)},Fin3,,0,0,0,,{{\\pos(540,1080)\\fad(400,0)}}{w(f3)}",
       f"Dialogue: 0,{ts(48.6)},{ts(FIN)},{'Fin1' if L == 'es' else 'Url'},,0,0,0,,{{\\pos(540,1700)\\fad(400,0)}}{url}"]
open(f"subs-{L}.ass", "w", encoding="utf-8").write(cab + "\n".join(ev) + "\n")
print("\n".join(ev[4:]))
