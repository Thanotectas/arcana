# Genera subs-{es,ar,hi}.ass: gancho arriba, frase de la alineación y cierre (pregunta arriba, invitación abajo).
import sys
RLM = "‏"
T = {
  "es": dict(f="Cormorant Garamond SemiBold", g="El cielo se está alineando…", m="…y tu año también", p="¿Qué dice el cielo\\Nde tu 2027?", c="Descúbrelo con Sibila", u="miarcana.com"),
  "ar": dict(f="Noto Naskh Arabic SemiBold", g=RLM+"السماء تصطفّ الآن…", m=RLM+"…وعامك أيضًا", p=RLM+"ماذا تقول السماء\\N"+RLM+"عن عامك ٢٠٢٧؟", c=RLM+"اكتشفه مع سيبيلا", u="miarcana.com/ar"),
  "hi": dict(f="Noto Sans Devanagari SemiBold", g="आकाश एक सीध में आ रहा है…", m="…और आपका साल भी", p="2027 के लिए\\Nआकाश क्या कहता है?", c="सिबिला के साथ जानिए", u="miarcana.com/hi"),
}
L = sys.argv[1]; t = T[L]
tam = {"es": (96, 84, 100, 60), "ar": (108, 100, 104, 68), "hi": (92, 86, 92, 62)}[L]
cab = f"""[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Gancho,{t['f']},{tam[0]},&H00DFF6FF,&H00FFFFFF,&H00101030,&H96000000,0,0,0,0,100,100,0,0,1,4,3,8,80,80,260,1
Style: Medio,{t['f']},{tam[1]},&H00FFFFFF,&H00FFFFFF,&H00101030,&H96000000,0,0,0,0,100,100,0,0,1,4,3,8,80,80,300,1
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
  (0.15, 4.2, "Gancho", r"{\fad(250,400)}" + t["g"]),
  (8.2, 13.9, "Medio", r"{\fad(500,500)}" + t["m"]),
  (15.9, 25.0, "Pregunta", r"{\fad(600,0)}" + t["p"]),
  (17.6, 25.0, "Cierre", r"{\fad(600,0)}" + t["c"]),
  (17.9, 25.0, "Url", r"{\fad(600,0)}" + t["u"]),
]
open(f"subs-{L}.ass", "w").write(cab + "".join(f"Dialogue: 0,{ts(a)},{ts(b)},{s},,0,0,0,,{x}\n" for a, b, s, x in ev))
