#!/usr/bin/env python3
"""Subtítulos del Ep3 de «El almanaque viaja» (temporada 2). Uso: python3 subs.py es|ar|hi → subs-<idioma>.ass.
Los cortes entre frases salen de las pausas de cada voz (silencedetect); los estilos son los de la temporada 1."""
import re, subprocess, sys
RLM = "‏"
# Inicio de cada voz (s): seis planos de 8 s (0–48) y la tarjeta de cierre (48–52.5).
INICIO = {1: 0.4, 2: 9.4, 3: 16.6, 4: 25.0, 5: 32.6, 6: 41.0}
FIN = 52.5
T = {
 "es": {"serie": "EL ALMANAQUE VIAJA · EPISODIO 3", "gancho": "El tercer círculo:\\Ndonde nacieron las cartas del tarot.",
  1: ["Milán, 1450.", "La familia más poderosa de la ciudad\\Nencargó una baraja como ninguna otra."],
  2: ["El pintor Bonifacio Bembo\\Nlas hizo a mano, con hoja de oro."],
  3: ["Bianca Maria Visconti le llevó\\Nun libro con dibujos del cielo.", "Mi almanaque."],
  4: ["La Estrella. La Luna.", "El Sol. El Mundo."],
  5: ["Al principio era un juego de cartas.", "Siglos después,\\Nalguien aprendió a leerlas."],
  6: ["La estrella de mi baraja…", "venía de este libro."],
  "fin": ["PRÓXIMO EPISODIO", "Jaipur", "Relojes del tamaño de un palacio ✦", "ARCANA · miarcana.com"]},
 "ar": {"serie": "التقويم يسافر · الحلقة 3", "gancho": "الدائرة الثالثة:\\Nحيث وُلدت أوراق التاروت.",
  1: ["ميلانو، 1450.", "أقوى عائلة في المدينة\\Nطلبت مجموعة أوراق لا مثيل لها."],
  2: ["الرسّام بونيفاتشو بيمبو\\Nصنعها يدويًا، بورق الذهب."],
  3: ["بيانكا ماريا فيسكونتي أحضرت له\\Nكتابًا فيه رسوم للسماء.", "تقويمي."],
  4: ["النجمة. القمر.", "الشمس. العالَم."],
  5: ["في البداية كانت لعبة أوراق.", "وبعد قرون،\\Nتعلّم أحدهم قراءتها."],
  6: ["النجمة في أوراقي…", "جاءت من هذا الكتاب."],
  "fin": ["الحلقة القادمة", "جايبور", "ساعات بحجم قصر ✦", "ARCANA · miarcana.com/ar"]},
 "hi": {"serie": "पंचांग की यात्रा · एपिसोड 3", "gancho": "तीसरा घेरा:\\Nजहाँ टैरो कार्ड पैदा हुए।",
  1: ["मिलान, 1450।", "शहर के सबसे ताक़तवर परिवार ने\\Nऐसी ताश बनवाई जैसी कोई नहीं थी।"],
  2: ["चित्रकार बोनिफ़ाचो बेम्बो ने उन्हें\\Nहाथ से, सोने की पत्ती से बनाया।"],
  3: ["बियांका मारिया विस्कोंटी उसके पास\\Nआकाश के चित्रों वाली एक किताब लाई।", "मेरा पंचांग।"],
  4: ["तारा। चंद्रमा।", "सूर्य। संसार।"],
  5: ["शुरू में यह ताश का एक खेल था।", "सदियों बाद\\Nकिसी ने उन्हें पढ़ना सीखा।"],
  6: ["मेरी गड्डी का तारा…", "इसी किताब से आया था।"],
  "fin": ["अगला एपिसोड", "जयपुर", "महल जितनी बड़ी घड़ियाँ ✦", "ARCANA · miarcana.com/hi"]},
 "en": {"serie": "THE ALMANAC TRAVELS · EPISODE 3", "gancho": "The third circle:\\Nwhere tarot cards were born.", 1: ["Milan, 1450.", "The most powerful family in the city\\Nordered a deck like no other."], 2: ["The painter Bonifacio Bembo\\Nmade the cards by hand, with gold leaf."], 3: ["Bianca Maria Visconti brought him\\Na book with drawings of the sky.", "My almanac."], 4: ["The Star. The Moon.", "The Sun. The World."], 5: ["At first it was a card game.", "Centuries later,\\Nsomeone learned to read them."], 6: ["The star in my deck…", "came from this book."], "fin": ["NEXT EPISODE", "Jaipur", "Clocks the size of a palace ✦", "ARCANA · miarcana.com/en"]},
 "tr": {"serie": "ALMANAK YOLCULUKTA · 3. BÖLÜM", "gancho": "Üçüncü daire:\\Ntarot kartlarının doğduğu yer.", 1: ["Milano, 1450.", "Şehrin en güçlü ailesi, benzeri\\Nolmayan bir deste ısmarladı."], 2: ["Ressam Bonifacio Bembo kartları\\Nelle, altın varakla yaptı."], 3: ["Bianca Maria Visconti ona gökyüzü\\Nçizimleriyle dolu bir kitap getirdi.", "Benim almanağım."], 4: ["Yıldız. Ay.", "Güneş. Dünya."], 5: ["Başta bir kart oyunuydu.", "Yüzyıllar sonra,\\Nbiri onları okumayı öğrendi."], 6: ["Destemdeki yıldız…", "bu kitaptan geliyordu."], "fin": ["SONRAKİ BÖLÜM", "Jaipur", "Saray büyüklüğünde saatler ✦", "ARCANA · miarcana.com/tr"]}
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
