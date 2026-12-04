#!/usr/bin/env python3
"""Genera subs-{es,ar,hi}.ass del episodio 4. Los cortes entre frases salen de las pausas de cada voz (silencedetect)."""
import re, subprocess, sys
RLM = "‏"
INICIO = {"v1": 0.5, "v2": 10.0, "abuela": 18.9, "v4": 28.0, "v5": 33.6, "v6": 43.2}
T = {
 "es": {"serie": "EL ALMANAQUE DE SIBILA · EPISODIO 4", "gancho": "Las lectoras",
  "v1": ["El almanaque sobrevivió\\Nporque siempre hubo una mujer\\Nque lo escondía.", "Leonor huyó con él\\Nesa misma noche."],
  "v2": ["De mano en mano.", "De madre a hija.", "De amiga a amiga."],
  "abuela": ["Mira.", "Nunca está donde la buscas."],
  "v4": ["Esa niña… era yo."], "v5": ["Ella me enseñó a mirar.", "Nunca me dijo por qué."],
  "v6": ["Y el libro…", "se había quedado sin páginas."],
  "fin": ["PRÓXIMO EPISODIO", "Hoy", "Sígueme para no perdértelo ✦", "ARCANA · miarcana.com/sibila"]},
 "ar": {"serie": "تقويم سيبيلا · الحلقة 4", "gancho": "القارئات",
  "v1": ["نجا التقويم لأنه كانت هناك دائمًا\\Nامرأة تخبّئه.", "هربت به ليونور\\Nفي الليلة نفسها."],
  "v2": ["من يدٍ إلى يد.", "من أمٍّ إلى ابنتها.", "من صديقةٍ إلى صديقة."],
  "abuela": ["انظري.", "إنها لا تكون أبدًا\\Nحيث تبحثين عنها."],
  "v4": ["تلك الطفلة… كانت أنا."], "v5": ["علّمتني أن أنظر إلى السماء.", "ولم تقل لي أبدًا لماذا."],
  "v6": ["والكتاب…", "لم تبقَ فيه صفحات."],
  "fin": ["الحلقة القادمة", "اليوم", "تابعني حتى لا تفوتك ✦", "ARCANA · miarcana.com/ar/sibila"]},
 "hi": {"serie": "सिबिला का पंचांग · एपिसोड 4", "gancho": "पाठिकाएँ",
  "v1": ["यह पंचांग इसलिए बचा, क्योंकि हमेशा\\Nकोई औरत उसे छिपाती रही।", "लेओनोर उसी रात\\Nउसे लेकर भाग निकली।"],
  "v2": ["हाथ से हाथ।", "माँ से बेटी तक।", "सहेली से सहेली तक।"],
  "abuela": ["देखो।", "वह कभी वहाँ नहीं होता,\\Nजहाँ तुम उसे ढूँढती हो।"],
  "v4": ["वह बच्ची… मैं थी।"], "v5": ["उन्होंने मुझे आसमान देखना सिखाया।", "कभी नहीं बताया क्यों।"],
  "v6": ["और किताब में…", "अब एक भी पन्ना नहीं बचा था।"],
  "fin": ["अगला एपिसोड", "आज", "फ़ॉलो कीजिए, ताकि छूट न जाए ✦", "ARCANA · miarcana.com/hi/sibila"]},
}

def tiempos(f):
    dur = float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f],capture_output=True,text=True).stdout)
    err = subprocess.run(["ffmpeg","-nostdin","-i",f,"-af","silencedetect=noise=-35dB:d=0.18","-f","null","-"],capture_output=True,text=True).stderr
    ini = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", err)]
    fin = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", err)]
    sil = [(a, b) for a, b in zip(ini, fin) if a > 0.05 and b < dur - 0.05]
    voz0 = fin[0] if ini and ini[0] <= 0.05 and fin else 0.0
    voz1 = ini[-1] if len(ini) > len(fin) or (ini and fin and fin[-1] >= dur - 0.05) else dur
    return voz0, voz1, sil

def cards(textos, voz0, voz1, sil):
    n = len(textos)
    if n == 1: return [(voz0, voz1)]
    cortes = sorted(sorted(sil, key=lambda s: s[1]-s[0], reverse=True)[:n-1])
    if len(cortes) < n-1:  # sin pausas suficientes: reparto proporcional
        tot = sum(len(t) for t in textos); r=[]; t=voz0
        for x in textos: d=(voz1-voz0)*len(x)/tot; r.append((t,t+d)); t+=d
        return r
    bordes = [voz0] + [c for s in cortes for c in s] + [voz1]
    return [(bordes[2*i], bordes[2*i+1]) for i in range(n)]

def ts(t):
    return f"0:{int(t//60):02d}:{t%60:05.2f}"

L = sys.argv[1]; tx = T[L]
w = lambda s: s if L != "ar" else RLM + s.replace("\\N", RLM + "\\N" + RLM) + RLM
cab = open(f"../ep3/subs-{L}.ass", encoding="utf-8").read().split("[Events]")[0]
ev = ["[Events]", "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text",
      f"Dialogue: 0,{ts(0)},{ts(4.2)},Serie,,0,0,0,,{{\\fad(200,300)}}{w(tx['serie'])}",
      f"Dialogue: 0,{ts(0)},{ts(4.2)},Gancho,,0,0,0,,{{\\fad(200,300)}}{w(tx['gancho'])}"]
for k in ["v1", "v2", "abuela", "v4", "v5", "v6"]:
    estilo = "Dialogo" if k == "abuela" else "Sub"
    if k == "abuela" and L == "es":   # voz de Veo dentro del plano 3 (empieza en 18.7)
        cs = [(18.7, 19.5), (21.28, 23.9)]
    else:
        f = f"voz/{L}/{k}.mp3"; v0, v1, sil = tiempos(f)
        cs = [(INICIO[k]+a, INICIO[k]+b) for a, b in cards(tx[k], v0, v1, sil)]
    for i, ((a, b), t) in enumerate(zip(cs, tx[k])):
        fin = min(b + 0.35, cs[i+1][0] - 0.02) if i + 1 < len(cs) else b + 0.35
        ev.append(f"Dialogue: 0,{ts(a)},{ts(fin)},{estilo},,0,0,0,,{w(t)}")
f1, f2, f3, url = tx["fin"]
ev += [f"Dialogue: 0,{ts(48.3)},{ts(52)},Fin1,,0,0,0,,{{\\pos(540,800)\\fad(300,0)}}{w(f1)}",
       f"Dialogue: 0,{ts(48.5)},{ts(52)},Fin2,,0,0,0,,{{\\pos(540,930)\\fad(400,0)}}{w(f2)}",
       f"Dialogue: 0,{ts(49.0)},{ts(52)},Fin3,,0,0,0,,{{\\pos(540,1080)\\fad(400,0)}}{w(f3)}",
       f"Dialogue: 0,{ts(49.0)},{ts(52)},{'Fin1' if L=='es' else 'Url'},,0,0,0,,{{\\pos(540,1700)\\fad(400,0){chr(92)+'fs30' if L=='es' else ''}}}{url}"]
open(f"subs-{L}.ass", "w", encoding="utf-8").write(cab + "\n".join(ev) + "\n")
print("\n".join(ev[4:]))
