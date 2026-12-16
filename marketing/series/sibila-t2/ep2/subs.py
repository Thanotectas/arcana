#!/usr/bin/env python3
"""Subtítulos del Ep2 de «El almanaque viaja» (temporada 2). Uso: python3 subs.py es|ar|hi → subs-<idioma>.ass.
Los cortes entre frases salen de las pausas de cada voz (silencedetect); los estilos son los de la temporada 1."""
import re, subprocess, sys
RLM = "‏"
# Inicio de cada voz (s): seis planos de 8 s (0–48) y la tarjeta de cierre (48–52.5).
INICIO = {1: 0.4, 2: 10.6, 3: 16.6, 4: 24.8, 5: 32.5, 6: 40.4}
FIN = 52.5
T = {
 "es": {"serie": "EL ALMANAQUE VIAJA · EPISODIO 2", "gancho": "El segundo círculo:\\Nla ciudad de las mil estrellas.",
  1: ["Samarcanda.", "Un príncipe, Ulugh Beg,\\Nconstruyó un observatorio…", "tan grande que el arco del cielo\\Nse hundía en la tierra."],
  2: ["Cada noche, él dictaba\\Ny su alumno Ali escribía."],
  3: ["Mil dieciocho estrellas.", "Las más exactas\\Nde su tiempo."],
  4: ["Hasta que una noche\\Nllegaron sus enemigos."],
  5: ["El observatorio cayó.", "Pero Ali huyó\\Ncon el catálogo bajo el brazo."],
  6: ["Y una copia de esas estrellas…", "terminó escondida\\Nen mi almanaque."],
  "fin": ["PRÓXIMO EPISODIO", "Milán", "Las cartas pintadas en oro ✦", "ARCANA · miarcana.com"]},
 "ar": {"serie": "التقويم يسافر · الحلقة 2", "gancho": "الدائرة الثانية:\\Nمدينة الألف نجمة.",
  1: ["سمرقند.", "أميرٌ، ألغ بيك،\\Nبنى مرصدًا ضخمًا…", "حتى إن قوس قياس السماء\\Nكان يغوص في الأرض."],
  2: ["كل ليلة، كان يُملي\\Nوتلميذه علي يكتب."],
  3: ["ألف وثماني عشرة نجمة.", "الأدق في زمانها."],
  4: ["إلى أن جاء خصومه\\Nذات ليلة."],
  5: ["سقط المرصد.", "لكن علي هرب\\Nوالفهرس تحت ذراعه."],
  6: ["ونسخةٌ من تلك النجوم…", "انتهت مخبّأة في تقويمي."],
  "fin": ["الحلقة القادمة", "ميلانو", "البطاقات المرسومة بالذهب ✦", "ARCANA · miarcana.com/ar"]},
 "hi": {"serie": "पंचांग की यात्रा · एपिसोड 2", "gancho": "दूसरा घेरा:\\Nहज़ार तारों का शहर।",
  1: ["समरकंद।", "एक राजकुमार, उलुग बेग,\\Nने इतनी बड़ी वेधशाला बनाई…", "कि आकाश नापने वाला चाप\\Nज़मीन में धँसा हुआ था।"],
  2: ["हर रात वह बोलता\\Nऔर उसका शिष्य अली लिखता।"],
  3: ["एक हज़ार अठारह तारे।", "अपने समय में सबसे सटीक।"],
  4: ["फिर एक रात\\Nउसके दुश्मन आ गए।"],
  5: ["वेधशाला गिर गई।", "पर अली सूची को\\Nसीने से लगाए भाग निकला।"],
  6: ["और उन तारों की एक प्रति…", "मेरे पंचांग में छिपी मिली।"],
  "fin": ["अगला एपिसोड", "मिलान", "सोने से रंगे पत्ते ✦", "ARCANA · miarcana.com/hi"]},
 "en": {"serie": "THE ALMANAC TRAVELS · EPISODE 2", "gancho": "The second circle:\\Nthe city of a thousand stars.", 1: ["Samarkand.", "A prince, Ulugh Beg,\\Nbuilt an observatory so large…", "that its arc for measuring the sky\\Nsank into the earth."], 2: ["Every night, he dictated\\Nand his student Ali wrote."], 3: ["One thousand and eighteen stars.", "The most precise\\Nof their time."], 4: ["Until one night,\\Nhis enemies arrived."], 5: ["The observatory fell.", "But Ali escaped\\Nwith the catalogue under his arm."], 6: ["And a copy of those stars…", "ended up hidden\\Nin my almanac."], "fin": ["NEXT EPISODE", "Milan", "Cards painted in gold ✦", "ARCANA · miarcana.com/en"]},
 "tr": {"serie": "ALMANAK YOLCULUKTA · 2. BÖLÜM", "gancho": "İkinci daire:\\Nbin yıldızın şehri.", 1: ["Semerkant.", "Bir prens, Uluğ Bey,\\Nöyle büyük bir rasathane yaptırdı ki…", "gökyüzünü ölçen yayı\\Ntoprağın içine gömülüydü."], 2: ["Her gece o söylüyor,\\Nöğrencisi Ali yazıyordu."], 3: ["Bin on sekiz yıldız.", "Zamanının\\Nen doğruları."], 4: ["Ta ki bir gece\\Ndüşmanları gelene kadar."], 5: ["Rasathane yıkıldı.", "Ama Ali, katalogu\\Nkoltuğunun altında kaçırdı."], 6: ["Ve o yıldızların bir kopyası…", "benim almanağımda\\Nsaklı kaldı."], "fin": ["SONRAKİ BÖLÜM", "Milano", "Altınla boyanmış kartlar ✦", "ARCANA · miarcana.com/tr"]}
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
