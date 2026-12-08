# subs-{es,ar,hi}.ass del reel 95 «Un mismo cielo»: una frase por ciudad (el cierre lleva su texto en la animación).
import sys
R = "‏"
def ar(*l): return "\\N".join(R + x for x in l)
T = {
  "es": dict(f="Cormorant Garamond SemiBold", a="Esta noche, todos miramos\\Nel mismo cielo…", b="desde Bogotá… desde Riad…\\Ndesde Delhi", c="Tres culturas.\\NUn mismo cielo."),
  "ar": dict(f="Noto Naskh Arabic SemiBold", a=ar("الليلة، ننظر جميعًا", "إلى السماء نفسها…"), b=ar("من بوغوتا… من الرياض…", "من دلهي"), c=ar("ثلاث ثقافات.", "سماء واحدة.")),
  "hi": dict(f="Noto Sans Devanagari SemiBold", a="आज रात, हम सब\\Nएक ही आसमान देखते हैं…", b="बोगोटा से… रियाद से…\\Nदिल्ली से", c="तीन संस्कृतियाँ।\\Nएक ही आसमान।"),
}
L = sys.argv[1]; t = T[L]; tam = {"es": 92, "ar": 100, "hi": 84}[L]
cab = f"""[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Frase,{t['f']},{tam},&H00FFFFFF,&H00FFFFFF,&H00101030,&H96000000,0,0,0,0,100,100,0,0,1,4,3,2,80,80,300,1
Style: Oro,{t['f']},{tam + 8},&H009AD9F1,&H00FFFFFF,&H00101030,&H96000000,0,0,0,0,100,100,0,0,1,4,3,2,80,80,300,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
def ts(s):
    h = int(s // 3600); m = int(s % 3600 // 60); r = s % 60
    return f"{h}:{m:02d}:{r:05.2f}"
ev = [(0.9, 7.1, "Frase", t["a"]), (8.1, 14.5, "Frase", t["b"]), (15.5, 21.8, "Oro", t["c"])]
open(f"subs-{L}.ass", "w").write(cab + "".join(f"Dialogue: 0,{ts(a)},{ts(b)},{s},,0,0,0,,{{\\fad(500,500)}}{x}\n" for a, b, s, x in ev))
