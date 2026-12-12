# Crea pantallas-<idioma>.html a partir de pantallas.html (español), con textos traducidos y su tipografía.
import json, sys

base = open('pantallas.html', encoding='utf-8').read()

T = {
    'ar': {
        'lang': 'ar', 'dir': 'rtl',
        'fuentes': ['fuentes/fontsource-noto-naskh-arabic-5.3.1/files/noto-naskh-arabic-arabic-700-normal.woff2',
                    'fuentes/fontsource-noto-sans-arabic-5.3.1/files/noto-sans-arabic-arabic-400-normal.woff2'],
        'familia': "'Noto Sans Arabic'", 'titulo': "'Noto Naskh Arabic'",
        'Sibila': 'سيبيلا', 'en línea': 'متصلة', 'escribiendo…': 'تكتب…', 'hablando…': 'تتحدث…',
        'En vivo · solo para ti': 'مباشر · لك وحدك',
        '¿Va a volver conmigo?': 'هل ستعود العلاقة؟',
        'Respira y piensa en esa persona… escoge tres cartas: lo que siente, lo que lo frena y lo que viene.':
            'لحظةُ هدوء… والآن ثلاث أوراق: ما في القلب، وما يعيق، وما هو آتٍ.',
        'La Estrella': 'النجمة', 'El Encuentro': 'اللقاء', 'El Sol': 'الشمس',
        '«La Estrella me dice que el contacto vuelve…»': '«النجمة تقول إن التواصل يعود…»',
        '«…lo más probable, antes de que termine el mes.»': '«…على الأرجح قبل نهاية الشهر.»',
        '✆ Colgar': '✆ إنهاء', 'Llamada privada · en tu idioma': 'مكالمة خاصة · بأيّ لغة',
    },
    'hi': {
        'lang': 'hi', 'dir': 'ltr',
        'fuentes': ['fuentes/fontsource-noto-serif-devanagari-5.3.1/files/noto-serif-devanagari-devanagari-700-normal.woff2',
                    'fuentes/fontsource-noto-sans-devanagari-5.3.2/files/noto-sans-devanagari-devanagari-400-normal.woff2'],
        'familia': "'Noto Sans Devanagari'", 'titulo': "'Noto Serif Devanagari'",
        'Sibila': 'सिबिला', 'en línea': 'ऑनलाइन', 'escribiendo…': 'लिख रही है…', 'hablando…': 'बोल रही है…',
        'En vivo · solo para ti': 'लाइव · सिर्फ़ आपके लिए',
        '¿Va a volver conmigo?': 'क्या रिश्ता फिर से जुड़ेगा?',
        'Respira y piensa en esa persona… escoge tres cartas: lo que siente, lo que lo frena y lo que viene.':
            'एक गहरी साँस… अब तीन कार्ड: दिल में क्या है, क्या रोक रहा है, और आगे क्या है।',
        'La Estrella': 'तारा', 'El Encuentro': 'मिलन', 'El Sol': 'सूर्य',
        '«La Estrella me dice que el contacto vuelve…»': '«तारा कहता है कि संपर्क लौट रहा है…»',
        '«…lo más probable, antes de que termine el mes.»': '«…सबसे ज़्यादा संभावना, महीना ख़त्म होने से पहले।»',
        '✆ Colgar': '✆ कॉल ख़त्म', 'Llamada privada · en tu idioma': 'निजी कॉल · आपकी भाषा में',
    },
}

l = sys.argv[1]
t = T[l]
s = base
for k, v in sorted(t.items(), key=lambda kv: -len(kv[0])):
    if k in ('lang', 'dir', 'fuentes', 'familia', 'titulo'):
        continue
    assert k in s, k
    s = s.replace(k, v)
s = s.replace('<html lang="es">', f'<html lang="{t["lang"]}" dir="{t["dir"]}">')
caras = ''.join(
    f"@font-face {{ font-family: {fam}; src: url('{src}'); font-weight: {peso}; }}\n"
    for fam, src, peso in [(t['titulo'], t['fuentes'][0], 700), (t['familia'], t['fuentes'][1], 400)]
)
s = s.replace('<style>', '<style>\n' + caras, 1)
s = s.replace('font-family: "Inter", system-ui, sans-serif;', f'font-family: {t["familia"]}, system-ui, sans-serif;')
s = s.replace('font-family: Georgia, serif;', f'font-family: {t["titulo"]}, serif;')
s = s.replace('font-family:Georgia,serif;', f'font-family:{t["titulo"]},serif;')
s = s.replace('$("estado").textContent = "escribiendo…"', f'$("estado").textContent = "{t["escribiendo…"]}"')
s = s.replace('$("estado").textContent = "en línea"', f'$("estado").textContent = "{t["en línea"]}"')
if t['dir'] == 'rtl':
    s = s.replace('.p { margin-left:auto;', '.p { margin-right:auto; margin-left:0;')
    s = s.replace('.reloj { margin-left:auto;', '.reloj { margin-right:auto; margin-left:0;')
    s = s.replace('.vivo { position:absolute; left:18px;', '.vivo { position:absolute; right:18px;')
open(f'pantallas-{l}.html', 'w', encoding='utf-8').write(s)
print('ok', l)
