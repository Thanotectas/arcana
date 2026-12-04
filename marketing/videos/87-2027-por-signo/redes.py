"""Genera redes.txt para la serie 87 (un texto por signo e idioma) a partir de contenido.py."""
exec(open("contenido.py").read().split("if __name__")[0])
import re
ORDEN = ["aries","tauro","geminis","cancer","leo","virgo","libra","escorpio","sagitario","capricornio","acuario","piscis"]
EMO = dict(zip(ORDEN, "♈♉♊♋♌♍♎♏♐♑♒♓"))
TAG_ES = dict(aries="#aries",tauro="#tauro",geminis="#geminis",cancer="#cancer",leo="#leo",virgo="#virgo",libra="#libra",escorpio="#escorpio",sagitario="#sagitario",capricornio="#capricornio",acuario="#acuario",piscis="#piscis")
limpio = lambda s: re.sub(r"<br>", " ", s)
def tarj(t): return " · ".join(f"{a} ({b})" for a, b in t)
out = ["Serie 87 · «2027 por signo» · 36 reels (12 signos × es/ar/hi), ~25-31 s, salidas/2027-<signo>-<idioma>.mp4",
"Sugerencia: un signo por día del 8 al 19 de diciembre en los tres idiomas, en orden zodiacal (o 3 signos por día si se quiere cerrar antes).",
"Español y árabe: astrología tropical, enlace a revolución solar. Hindi: védica (sidereal), enlace a kundli.",
"Antes de publicar hindi: confirmar en un panchang la fecha del ingreso de Shani a Mesha (el video dice «साल के बीच में»).",
"Nada de resultados garantizados: los textos hablan de tendencias.", ""]
for k in ORDEN:
    n, t, c, _ = ES[k]
    out += [f"=== {n.upper()} {EMO[k]} ===", "", "— ESPAÑOL · IG / FB / TikTok / Shorts —",
      f"{n} {EMO[k]}, así se ve tu 2027 ✨",
      tarj(t), f"Mi consejo: {limpio(c)}.",
      "👉 Tu año completo, mes a mes, en tu revolución solar: miarcana.com/revolucion-solar (link en bio)",
      f"💬 ¿Eres {n}? Etiqueta a alguien de tu signo 👇",
      f"#2027 {TAG_ES[k]} #horoscopo2027 #astrologia #revolucionsolar #arcana",
      f"Shorts · título: {n} 2027: lo que viene para ti {EMO[k]} #shorts", ""]
    n, t, c, _ = AR[k]
    out += ["— ÁRABE · IG / FB (Arcana Arabic) / TikTok / Shorts —",
      f"{n} {EMO[k]}… هكذا يبدو عامك ٢٠٢٧ ✨",
      tarj(t), f"نصيحتي: {limpio(c)}",
      "👈 عامك كاملًا، شهرًا بشهر، في عودتك الشمسية: miarcana.com/ar/revolucion-solar (الرابط في البايو)",
      f"💬 هل أنت من {n}؟ أشر إلى صديق من برجك 👇",
      "#٢٠٢٧ #الأبراج #توقعات_الأبراج #علم_الفلك #arcana",
      f"Shorts · العنوان: {n} ٢٠٢٧: ماذا ينتظرك {EMO[k]} #shorts", ""]
    n, t, c, _ = HI[k]
    out += ["— HINDI · IG / FB (Mi Arcana India) / Shorts —",
      f"{n} {EMO[k]}… आपका 2027 ऐसा दिखता है ✨",
      tarj(t), f"मेरी सलाह: {limpio(c)}",
      "👉 अपना पूरा साल जानिए, अपनी कुंडली के साथ: miarcana.com/hi/kundli (लिंक बायो में)",
      f"💬 क्या आप {n} हैं? अपनी राशि वाले दोस्त को टैग कीजिए 👇",
      "#2027 #राशिफल2027 #ज्योतिष #कुंडली #शनि #arcana",
      f"Shorts · शीर्षक: {n} 2027: आपके लिए क्या है {EMO[k]} #shorts", ""]
open("redes.txt", "w").write("\n".join(out))
