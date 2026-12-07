# Genera subs-{es,ar,hi}.ass del reel 94 «Sin trucos»: el gancho del estafador (arriba y abajo), el rigor de Arcana
# y el cierre (arriba) con la invitación y la dirección abajo, junto al logo.
import sys
R = "‏"
def ar(*l): return "\\N".join(R + x for x in l)
T = {
  "es": dict(f="Cormorant Garamond SemiBold", g1="¿Te dijeron que tienes\\Nun «trabajo hecho»…", g2="…y que quitarlo cuesta\\N200 dólares?", m1="En Arcana no hay trucos", m2="Tu carta astral, con la posición\\Nreal de los planetas", p="Sin miedo.\\NSin promesas.", c="Una lectura escrita para ti", u="miarcana.com"),
  "ar": dict(f="Noto Naskh Arabic SemiBold", g1=ar("هل قيل لك إن حظك معطّل…"), g2=ar("…وإن فكّه يكلّف ٢٠٠ دولار؟"), m1=ar("في Arcana لا خدع"), m2=ar("خريطتك الفلكية بمواقع", "الكواكب الحقيقية"), p=ar("بلا خوف.", "بلا وعود."), c=ar("قراءة مكتوبة لك وحدك"), u="miarcana.com/ar"),
  "hi": dict(f="Noto Sans Devanagari SemiBold", g1="किसी ने कहा कि आप पर\\Nबुरी नज़र है…", g2="…और उसे हटाने के\\N200 डॉलर लगेंगे?", m1="Arcana में कोई चाल नहीं", m2="आपकी कुंडली, ग्रहों की\\Nअसली स्थिति से", p="न डर।\\Nन झूठे वादे।", c="सिर्फ़ आपके लिए लिखी गई रीडिंग", u="miarcana.com/hi"),
}
L = sys.argv[1]; t = T[L]
tam = {"es": (92, 84, 104, 60), "ar": (100, 96, 108, 68), "hi": (84, 80, 96, 58)}[L]
cab = f"""[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Arriba,{t['f']},{tam[0]},&H00FFFFFF,&H00FFFFFF,&H00101030,&H96000000,0,0,0,0,100,100,0,0,1,4,3,8,80,80,240,1
Style: Abajo,{t['f']},{tam[1]},&H009AD9F1,&H00FFFFFF,&H00101030,&H96000000,0,0,0,0,100,100,0,0,1,4,3,2,80,80,330,1
Style: Pregunta,{t['f']},{tam[2]},&H009AD9F1,&H00FFFFFF,&H00101030,&H96000000,0,0,0,0,100,100,0,0,1,4,3,8,80,80,230,1
Style: Cierre,{t['f']},{tam[3]},&H00FFFFFF,&H00FFFFFF,&H00101030,&H96000000,0,0,0,0,100,100,0,0,1,3,2,2,80,80,350,1
Style: Url,Inter SemiBold,40,&H009AD9F1,&H00FFFFFF,&H00101030,&H96000000,0,0,0,0,100,100,4,0,1,2,2,2,80,80,295,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
def ts(s):
    h = int(s // 3600); m = int(s % 3600 // 60); r = s % 60
    return f"{h}:{m:02d}:{r:05.2f}"
ev = [
  (0.2, 7.0, "Arriba", r"{\fad(250,400)}" + t["g1"]),
  (3.0, 7.0, "Abajo", r"{\fad(300,400)}" + t["g2"]),
  (8.0, 14.4, "Arriba", r"{\fad(500,400)}" + t["m1"]),
  (9.8, 14.4, "Abajo", r"{\fad(500,400)}" + t["m2"]),
  (15.4, 25.0, "Pregunta", r"{\fad(600,0)}" + t["p"]),
  (17.6, 25.0, "Cierre", r"{\fad(600,0)}" + t["c"]),
  (17.9, 25.0, "Url", r"{\fad(600,0)}" + t["u"]),
]
open(f"subs-{L}.ass", "w").write(cab + "".join(f"Dialogue: 0,{ts(a)},{ts(b)},{s},,0,0,0,,{x}\n" for a, b, s, x in ev))
