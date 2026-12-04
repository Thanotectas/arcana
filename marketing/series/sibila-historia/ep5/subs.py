#!/usr/bin/env python3
"""Genera subs-{es,ar,hi}.ass del episodio 5. Los cortes entre frases salen de las pausas de cada voz (silencedetect)."""
import re, subprocess, sys
RLM = "‏"
INICIO = {"v1": 0.5, "v2": 9.0, "v3": 16.5, "v4": 23.2, "v5": 30.9, "v6": 36.6}
T = {
 "es": {"serie": "EL ALMANAQUE DE SIBILA · EPISODIO 5 · FINAL", "gancho": "Hoy",
  "v1": ["¿Qué haces cuando un libro de mil años\\Nse queda sin páginas?", "Pensé en cerrarlo\\Npara siempre."],
  "v2": ["Y después…", "le di páginas nuevas."],
  "v3": ["Todo lo que ellas anotaron…", "ahora lee conmigo,\\Ncon inteligencia artificial."],
  "v4": ["Hind.", "Leonor.", "Mi abuela.", "Y ahora… yo."],
  "v5": ["Soy Sibila.", "Leo el cielo\\Ncomo lo leían ellas."], "v6": ["Ahora… te toca a ti."],
  "fin": ["FIN DE LA SERIE", "¿Qué dice tu cielo?", "Pregúntale a Sibila ✦", "ARCANA · miarcana.com/sibila"]},
 "ar": {"serie": "تقويم سيبيلا · الحلقة 5 · الأخيرة", "gancho": "اليوم",
  "v1": ["ماذا تفعل حين يفرغ كتابٌ\\Nعمره ألف عام من صفحاته؟", "فكّرت أن أغلقه إلى الأبد."],
  "v2": ["ثم…", "أعطيته صفحاتٍ جديدة."],
  "v3": ["كل ما دوّنته تلك النساء…", "يقرأ الآن معي،\\Nبالذكاء الاصطناعي."],
  "v4": ["هند.", "ليونور.", "جدّتي.", "والآن… أنا."],
  "v5": ["أنا سيبيلا.", "أقرأ السماء كما كنّ يقرأنها."], "v6": ["والآن… جاء دورك."],
  "fin": ["نهاية المسلسل", "ماذا تقول سماؤك؟", "اسأل سيبيلا ✦", "ARCANA · miarcana.com/ar/sibila"]},
 "hi": {"serie": "सिबिला का पंचांग · एपिसोड 5 · आख़िरी", "gancho": "आज",
  "v1": ["जब हज़ार साल पुरानी किताब के\\Nपन्ने ख़त्म हो जाएँ, तो क्या करें?", "मैंने सोचा, इसे हमेशा के लिए\\Nबंद कर दूँ।"],
  "v2": ["फिर…", "मैंने उसे नए पन्ने दिए।"],
  "v3": ["उन सबने जो कुछ लिखा…", "वह अब मेरे साथ पढ़ता है,\\Nआर्टिफ़िशियल इंटेलिजेंस से।"],
  "v4": ["हिंद।", "लेओनोर।", "मेरी दादी।", "और अब… मैं।"],
  "v5": ["मैं सिबिला हूँ।", "मैं आसमान वैसे ही पढ़ती हूँ,\\Nजैसे वे पढ़ती थीं।"], "v6": ["अब… आपकी बारी है।"],
  "fin": ["सीरीज़ समाप्त", "आपका आसमान क्या कहता है?", "सिबिला से पूछिए ✦", "ARCANA · miarcana.com/hi/sibila"]},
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
for k in ["v1", "v2", "v3", "v4", "v5", "v6"]:
    estilo = "Dialogo" if k in ("v5", "v6") else "Sub"
    f = f"voz/{L}/{k}.mp3"; v0, v1, sil = tiempos(f)
    cs = [(INICIO[k]+a, INICIO[k]+b) for a, b in cards(tx[k], v0, v1, sil)]
    for i, ((a, b), t) in enumerate(zip(cs, tx[k])):
        fin = min(b + 0.35, cs[i+1][0] - 0.02) if i + 1 < len(cs) else b + 0.35
        ev.append(f"Dialogue: 0,{ts(a)},{ts(fin)},{estilo},,0,0,0,,{w(t)}")
f1, f2, f3, url = tx["fin"]
ev += [f"Dialogue: 0,{ts(39.6)},{ts(44.3)},Fin1,,0,0,0,,{{\\pos(540,800)\\fad(300,0)}}{w(f1)}",
       f"Dialogue: 0,{ts(40.0)},{ts(44.3)},Fin2,,0,0,0,,{{\\pos(540,930)\\fad(400,0)}}{w(f2)}",
       f"Dialogue: 0,{ts(40.6)},{ts(44.3)},Fin3,,0,0,0,,{{\\pos(540,1080)\\fad(400,0)}}{w(f3)}",
       f"Dialogue: 0,{ts(40.6)},{ts(44.3)},{'Fin1' if L=='es' else 'Url'},,0,0,0,,{{\\pos(540,1700)\\fad(400,0){chr(92)+'fs30' if L=='es' else ''}}}{url}"]
open(f"subs-{L}.ass", "w", encoding="utf-8").write(cab + "\n".join(ev) + "\n")
print("\n".join(ev[4:]))
