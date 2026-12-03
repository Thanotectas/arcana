"""Serie «2027 por signo»: contenido de las 12 tarjetas y guiones (es, ar, hi). `python3 contenido.py` regenera
datos.js (lo que leen las capas) y guiones.md (lo que se manda a ElevenLabs).
Español y árabe: astrología occidental por signo solar (2027: Saturno y Neptuno en Aries, Urano en Géminis, Plutón en
Acuario, Júpiter en Leo hasta agosto y luego en Virgo, eclipse anular de Sol en Acuario en febrero, eclipse de Luna en
Capricornio en julio, eclipse total de Sol en Leo el 2 de agosto). Hindi: jyotish por rashi lunar (sideral): Shani pasa
de Meena a Mesha a mediados de 2027 (sade sati: Meena, Mesha, Vrishabha; termina la de Kumbha; dhaiya: Kanya y Makar,
terminan Simha y Dhanu); Guru en Karka (uchcha) a comienzos de año. Confirmar fechas con un panchang antes de publicar.
Cada entrada: (nombre, [[tarjeta, detalle] x3], consejo con <br>, guion sin el cierre).
"""
import json

ES = {
 "aries": ("Aries", [["🪐 Saturno y Neptuno en tu signo", "madurar · saber quién quieres ser"], ["♃ Júpiter en Leo, hasta agosto", "amor · creatividad · disfrutar"], ["📅 Desde agosto", "el foco pasa al trabajo y tus rutinas"]], "Menos prisa,<br>más dirección",
  "Aries… tu 2027. Saturno y Neptuno siguen en tu signo: es el año de madurar y de saber quién quieres ser. Hasta agosto, Júpiter en Leo te trae amor, creatividad y ganas de disfrutar. Desde agosto, el foco pasa a tu trabajo y a tus rutinas. Mi consejo: menos prisa, más dirección."),
 "tauro": ("Tauro", [["♃ Júpiter en Leo, hasta agosto", "casa · familia · raíces"], ["♅ Urano mueve tu dinero", "nuevas formas de ganar"], ["🪐 Saturno y Neptuno", "cerrar ciclos por dentro"]], "Suelta lo que<br>ya terminó",
  "Tauro… tu 2027. Hasta agosto, Júpiter en Leo ilumina tu casa y tu familia: mudanzas, raíces, un hogar más tuyo. Urano en Géminis mueve tu dinero: nuevas formas de ganar. Saturno y Neptuno en tu sector oculto te piden cerrar ciclos. Mi consejo: suelta lo que ya terminó."),
 "geminis": ("Géminis", [["♅ Urano en tu signo", "reinvención · sorpresas"], ["♃ Júpiter en Leo, hasta agosto", "aprender · escribir · viajar"], ["🪐 Saturno en Aries", "amistades que se quedan"]], "Atrévete a ser<br>otra versión de ti",
  "Géminis… tu 2027. Urano en tu signo te reinventa: cambios de imagen, de planes, sorpresas. Hasta agosto, Júpiter en Leo abre caminos para aprender, escribir y viajar. Saturno en Aries pone a prueba tus amistades: quedan las de verdad. Mi consejo: atrévete a ser otra versión de ti."),
 "cancer": ("Cáncer", [["🪐 Saturno en tu carrera", "metas · reconocimiento"], ["♃ Júpiter en Leo, hasta agosto", "dinero · seguridad"], ["🌕 Eclipse de Luna en julio", "se mueven tus relaciones"]], "Constancia<br>antes que prisa",
  "Cáncer… tu 2027. Saturno en Aries pone tu carrera en el centro: responsabilidad, metas y reconocimiento por tu esfuerzo. Hasta agosto, Júpiter en Leo favorece tu dinero y tu seguridad. Y en julio, un eclipse de Luna en Capricornio mueve tus relaciones. Mi consejo: constancia antes que prisa."),
 "leo": ("Leo", [["♃ Júpiter en tu signo", "suerte · crecimiento · puertas"], ["🌑 2 de agosto: eclipse en Leo", "un antes y un después"], ["🪐 Saturno en Aries", "estudiar · viajar en serio"]], "Brilla, pero elige<br>bien dónde",
  "Leo… tu 2027 es tu año. Júpiter está en tu signo hasta agosto: suerte, crecimiento y gente que te abre puertas. Y el dos de agosto, un gran eclipse total de Sol en Leo marca un antes y un después. Saturno en Aries te invita a estudiar o a viajar en serio. Mi consejo: brilla, pero elige bien dónde."),
 "virgo": ("Virgo", [["♃ Agosto: Júpiter en tu signo", "un ciclo nuevo de 12 años"], ["♅ Urano en tu carrera", "cambios que te liberan"], ["🪐 Saturno en Aries", "orden con el dinero compartido"]], "Prepara el terreno<br>ahora",
  "Virgo… tu 2027. En agosto, Júpiter entra en tu signo y empieza un ciclo nuevo de doce años: crecimiento y oportunidades. Urano en Géminis sacude tu carrera: cambios que te liberan. Saturno en Aries te pide orden con el dinero compartido. Mi consejo: prepara el terreno ahora."),
 "libra": ("Libra", [["🪐 Saturno frente a ti", "relaciones en serio"], ["♃ Júpiter en Leo, hasta agosto", "amistades · proyectos"], ["♅ Urano en Géminis", "viajar · aprender"]], "Elige con quién<br>caminar",
  "Libra… tu 2027. Saturno en Aries, frente a ti, pone tus relaciones en serio: compromisos que se firman o vínculos que terminan. Hasta agosto, Júpiter en Leo trae amistades y proyectos en grupo. Urano en Géminis te empuja a viajar y a aprender. Mi consejo: elige con quién caminar."),
 "escorpio": ("Escorpio", [["♃ Júpiter en Leo, hasta agosto", "carrera · visibilidad"], ["🪐 Saturno en Aries", "orden diario · hábitos"], ["♅ Urano en Géminis", "lo que compartes se transforma"]], "Menos control,<br>más estrategia",
  "Escorpio… tu 2027. Hasta agosto, Júpiter en Leo impulsa tu carrera: visibilidad, ascensos, reconocimiento. Saturno en Aries te pide orden en el trabajo diario y en tus hábitos. Urano en Géminis transforma lo que compartes: dinero, confianza, intimidad. Mi consejo: menos control, más estrategia."),
 "sagitario": ("Sagitario", [["♃ Júpiter en Leo, hasta agosto", "viajes · estudios · horizontes"], ["🪐 Saturno en Aries", "amor y proyectos en serio"], ["♅ Urano en Géminis", "sorpresas en tus relaciones"]], "Di que sí a lo<br>que te expande",
  "Sagitario… tu 2027. Hasta agosto, Júpiter en Leo te lleva lejos: viajes, estudios, oportunidades fuera de casa. Saturno en Aries pide compromiso en el amor y en tus proyectos creativos. Urano en Géminis trae sorpresas en tus relaciones. Mi consejo: di que sí a lo que te expande."),
 "capricornio": ("Capricornio", [["🪐 Saturno en tu hogar", "bases firmes · familia"], ["🌕 Julio: eclipse en tu signo", "una etapa se cierra"], ["♃ Júpiter en Leo", "socios · inversiones"]], "Construye desde<br>adentro",
  "Capricornio… tu 2027. Saturno, tu regente, en Aries te pide cuidar tu casa y tu familia: bases firmes. En julio, un eclipse de Luna en tu signo cierra una etapa. Hasta agosto, Júpiter en Leo mueve lo compartido: socios e inversiones. Mi consejo: construye desde adentro."),
 "acuario": ("Acuario", [["🌑 Febrero: eclipse en tu signo", "renacer"], ["♇ Plutón en Acuario", "transformación profunda"], ["♃ Júpiter en Leo, hasta agosto", "pareja · alianzas"]], "Deja que lo viejo<br>se caiga",
  "Acuario… tu 2027. En febrero, un eclipse de Sol en tu signo te pone a renacer. Plutón sigue en Acuario: una transformación profunda de quién eres. Hasta agosto, Júpiter en Leo favorece tus relaciones y tus alianzas. Mi consejo: deja que lo viejo se caiga."),
 "piscis": ("Piscis", [["🌤️ Saturno salió de tu signo", "lo más pesado quedó atrás"], ["🪐 Saturno y Neptuno en Aries", "dinero · valor propio"], ["♃ Júpiter en Leo, hasta agosto", "trabajo · hábitos"]], "Cobra lo que<br>vales",
  "Piscis… tu 2027 llega con alivio. Saturno ya salió de tu signo y lo más pesado quedó atrás. Ahora Saturno y Neptuno en Aries ordenan tu dinero y tu valor propio. Hasta agosto, Júpiter en Leo mejora tu trabajo y tus hábitos. Mi consejo: cobra lo que vales."),
}

AR = {
 "aries": ("برج الحمل", [["🪐 زحل ونبتون في برجك", "النضج · أن تعرف من تريد أن تكون"], ["♃ المشتري في الأسد حتى أغسطس", "الحب · الإبداع · متعة الحياة"], ["📅 من أغسطس", "التركيز على العمل والعادات اليومية"]], "سرعة أقل،<br>واتجاه أوضح",
  "برج الحمل… عامك ألفان وسبعة وعشرون. زحل ونبتون ما زالا في برجك: عام النضج، وعام أن تعرف من تريد أن تكون. حتى أغسطس، المشتري في برج الأسد يجلب لك الحب والإبداع ومتعة الحياة. ومن أغسطس، ينتقل التركيز إلى عملك وعاداتك اليومية. نصيحتي: سرعة أقل، واتجاه أوضح."),
 "tauro": ("برج الثور", [["♃ المشتري في الأسد حتى أغسطس", "البيت · العائلة · الجذور"], ["♅ أورانوس يحرّك مالك", "طرق جديدة للكسب"], ["🪐 زحل ونبتون", "إغلاق الدوائر من الداخل"]], "اترك ما<br>انتهى",
  "برج الثور… عامك ألفان وسبعة وعشرون. حتى أغسطس، المشتري في الأسد يضيء بيتك وعائلتك: انتقال وجذور وبيت يشبهك أكثر. أورانوس في الجوزاء يحرّك مالك: طرق جديدة للكسب. زحل ونبتون في قطاعك الخفي يطلبان منك إغلاق الدوائر. نصيحتي: اترك ما انتهى."),
 "geminis": ("برج الجوزاء", [["♅ أورانوس في برجك", "تجدّد · مفاجآت"], ["♃ المشتري في الأسد حتى أغسطس", "تعلّم · كتابة · سفر"], ["🪐 زحل في الحمل", "تبقى الصداقات الحقيقية"]], "تجرّأ أن تكون<br>نسخة جديدة منك",
  "برج الجوزاء… عامك ألفان وسبعة وعشرون. أورانوس في برجك يجدّدك: تغييرات في الصورة والخطط، ومفاجآت. حتى أغسطس، المشتري في الأسد يفتح طرق التعلّم والكتابة والسفر. زحل في الحمل يختبر صداقاتك: تبقى الحقيقية فقط. نصيحتي: تجرّأ أن تكون نسخة جديدة منك."),
 "cancer": ("برج السرطان", [["🪐 زحل في مسيرتك", "أهداف · تقدير"], ["♃ المشتري في الأسد حتى أغسطس", "المال · الأمان"], ["🌕 خسوف القمر في يوليو", "تتحرّك علاقاتك"]], "الثبات قبل<br>السرعة",
  "برج السرطان… عامك ألفان وسبعة وعشرون. زحل في الحمل يضع مسيرتك المهنية في المركز: مسؤولية وأهداف وتقدير لجهدك. حتى أغسطس، المشتري في الأسد يدعم مالك وأمانك. وفي يوليو، خسوف القمر في الجدي يحرّك علاقاتك. نصيحتي: الثبات قبل السرعة."),
 "leo": ("برج الأسد", [["♃ المشتري في برجك", "حظ · نمو · أبواب تُفتح"], ["🌑 ٢ أغسطس: كسوف في الأسد", "يُرى من مصر والسعودية"], ["🪐 زحل في الحمل", "دراسة · سفر بجدية"]], "تألّق، لكن<br>اختر أين",
  "برج الأسد… عام ألفين وسبعة وعشرين عامك أنت. المشتري في برجك حتى أغسطس: حظ ونمو وأشخاص يفتحون لك الأبواب. وفي الثاني من أغسطس، كسوف كلي للشمس في الأسد يصنع فارقًا كبيرًا. زحل في الحمل يدعوك للدراسة أو السفر بجدية. نصيحتي: تألّق، لكن اختر أين."),
 "virgo": ("برج العذراء", [["♃ أغسطس: المشتري في برجك", "دورة جديدة من ١٢ سنة"], ["♅ أورانوس في مسيرتك", "تغييرات تحرّرك"], ["🪐 زحل في الحمل", "ترتيب المال المشترك"]], "جهّز الأرض<br>الآن",
  "برج العذراء… عامك ألفان وسبعة وعشرون. في أغسطس يدخل المشتري برجك وتبدأ دورة جديدة من اثنتي عشرة سنة: نمو وفرص. أورانوس في الجوزاء يهزّ مسيرتك: تغييرات تحرّرك. زحل في الحمل يطلب ترتيب المال المشترك. نصيحتي: جهّز الأرض الآن."),
 "libra": ("برج الميزان", [["🪐 زحل مقابلك", "علاقات بجدية"], ["♃ المشتري في الأسد حتى أغسطس", "صداقات · مشاريع"], ["♅ أورانوس في الجوزاء", "سفر · تعلّم"]], "اختر من<br>تمشي معه",
  "برج الميزان… عامك ألفان وسبعة وعشرون. زحل في الحمل، مقابلك، يجعل علاقاتك جدية: التزامات تُوقَّع أو روابط تنتهي. حتى أغسطس، المشتري في الأسد يجلب صداقات ومشاريع جماعية. أورانوس في الجوزاء يدفعك للسفر والتعلّم. نصيحتي: اختر من تمشي معه."),
 "escorpio": ("برج العقرب", [["♃ المشتري في الأسد حتى أغسطس", "مسيرة · ظهور"], ["🪐 زحل في الحمل", "نظام يومي · عادات"], ["♅ أورانوس في الجوزاء", "يتغيّر ما تتشاركه"]], "تحكّم أقل،<br>واستراتيجية أكثر",
  "برج العقرب… عامك ألفان وسبعة وعشرون. حتى أغسطس، المشتري في الأسد يدفع مسيرتك: ظهور وترقية وتقدير. زحل في الحمل يطلب النظام في عملك اليومي وعاداتك. أورانوس في الجوزاء يغيّر ما تتشاركه: المال والثقة والقرب. نصيحتي: تحكّم أقل، واستراتيجية أكثر."),
 "sagitario": ("برج القوس", [["♃ المشتري في الأسد حتى أغسطس", "سفر · دراسة · آفاق"], ["🪐 زحل في الحمل", "حب ومشاريع بجدية"], ["♅ أورانوس في الجوزاء", "مفاجآت في علاقاتك"]], "قل نعم لما<br>يوسّعك",
  "برج القوس… عامك ألفان وسبعة وعشرون. حتى أغسطس، المشتري في الأسد يأخذك بعيدًا: سفر ودراسة وفرص خارج بيتك. زحل في الحمل يطلب الالتزام في الحب ومشاريعك الإبداعية. أورانوس في الجوزاء يجلب مفاجآت في علاقاتك. نصيحتي: قل نعم لما يوسّعك."),
 "capricornio": ("برج الجدي", [["🪐 زحل في بيتك", "أسس ثابتة · عائلة"], ["🌕 يوليو: خسوف في برجك", "مرحلة تُغلق"], ["♃ المشتري في الأسد", "شركاء · استثمارات"]], "ابنِ من<br>الداخل",
  "برج الجدي… عامك ألفان وسبعة وعشرون. زحل، كوكبك، في الحمل يطلب منك العناية ببيتك وعائلتك: أسس ثابتة. في يوليو، خسوف القمر في برجك يُغلق مرحلة. حتى أغسطس، المشتري في الأسد يحرّك ما هو مشترك: شركاء واستثمارات. نصيحتي: ابنِ من الداخل."),
 "acuario": ("برج الدلو", [["🌑 فبراير: كسوف في برجك", "ولادة جديدة"], ["♇ بلوتو في الدلو", "تحوّل عميق"], ["♃ المشتري في الأسد حتى أغسطس", "شراكة · تحالفات"]], "دع القديم<br>يسقط",
  "برج الدلو… عامك ألفان وسبعة وعشرون. في فبراير، كسوف للشمس في برجك يجعلك تولد من جديد. بلوتو ما زال في الدلو: تحوّل عميق في من تكون. حتى أغسطس، المشتري في الأسد يدعم علاقاتك وتحالفاتك. نصيحتي: دع القديم يسقط."),
 "piscis": ("برج الحوت", [["🌤️ زحل خرج من برجك", "الأثقل صار وراءك"], ["🪐 زحل ونبتون في الحمل", "المال · قيمتك"], ["♃ المشتري في الأسد حتى أغسطس", "العمل · العادات"]], "اطلب ما<br>تستحق",
  "برج الحوت… عامك ألفان وسبعة وعشرون يأتي بالراحة. زحل خرج من برجك، والأثقل صار وراءك. الآن زحل ونبتون في الحمل يرتّبان مالك وقيمتك. حتى أغسطس، المشتري في الأسد يحسّن عملك وعاداتك. نصيحتي: اطلب ما تستحق."),
}

HI = {
 "aries": ("मेष राशि", [["🪐 साल के बीच शनि मेष में", "साढ़ेसाती का सबसे अहम दौर"], ["💪 घबराइए नहीं", "मेहनत · धैर्य · मज़बूत नींव"], ["♃ शुरुआत में गुरु कर्क में", "घर और परिवार को सहारा"]], "जल्दबाज़ी कम,<br>अनुशासन ज़्यादा",
  "मेष राशि… आपका दो हज़ार सत्ताईस। साल के बीच में शनि आपकी राशि में आते हैं: साढ़ेसाती का सबसे अहम दौर। घबराइए नहीं: यह मेहनत, धैर्य और मज़बूत नींव का समय है। साल की शुरुआत में गुरु कर्क राशि में, आपके घर और परिवार को सहारा देते हैं। मेरी सलाह: जल्दबाज़ी कम, अनुशासन ज़्यादा।"),
 "tauro": ("वृषभ राशि", [["🪐 साल के बीच शनि मेष में", "साढ़ेसाती की शुरुआत"], ["💰 घबराइए नहीं", "खर्चों पर नज़र · भीतर की तैयारी"], ["♃ शुरुआत में गुरु कर्क में", "साहस · भाई-बहनों का साथ"]], "बचत और<br>धैर्य",
  "वृषभ राशि… आपका दो हज़ार सत्ताईस। साल के बीच में शनि मेष में आते हैं और आपकी साढ़ेसाती शुरू होती है। घबराइए नहीं: यह खर्चों पर नज़र और भीतर की तैयारी का समय है। साल की शुरुआत में गुरु कर्क में, आपके साहस और भाई-बहनों का साथ देते हैं। मेरी सलाह: बचत और धैर्य।"),
 "geminis": ("मिथुन राशि", [["🪐 शनि लाभ भाव में", "मेहनत का फल · नए संपर्क"], ["♃ गुरु कर्क में", "धन · परिवार"], ["🎯 बड़े लक्ष्यों का साल", "योजना से आगे बढ़िए"]], "पुराने दोस्तों को<br>मत भूलिए",
  "मिथुन राशि… आपका दो हज़ार सत्ताईस। साल के बीच में शनि मेष में, आपके लाभ भाव में आते हैं: मेहनत का फल और नए संपर्क। साल की शुरुआत में गुरु कर्क में, धन और परिवार को बढ़ाते हैं। बड़े लक्ष्यों के लिए यह अच्छा साल है। मेरी सलाह: पुराने दोस्तों को मत भूलिए।"),
 "cancer": ("कर्क राशि", [["♃ गुरु आपकी राशि में, उच्च के", "आत्मविश्वास · अवसर"], ["🪐 शनि कर्म भाव में", "करियर · ज़िम्मेदारी · पहचान"], ["🏆 मेहनत का साल", "सम्मान का साल"]], "बड़ा सोचिए,<br>धीरे बढ़िए",
  "कर्क राशि… आपका दो हज़ार सत्ताईस। साल की शुरुआत में गुरु आपकी ही राशि में, उच्च के: आत्मविश्वास, अवसर और आशीर्वाद। साल के बीच में शनि मेष में, आपके कर्म भाव में: करियर में ज़िम्मेदारी और पहचान। मेहनत का साल, सम्मान का साल। मेरी सलाह: बड़ा सोचिए, धीरे बढ़िए।"),
 "leo": ("सिंह राशि", [["🪐 शनि की ढैया खत्म", "शनि भाग्य भाव में"], ["♃ गुरु बारहवें भाव में", "खर्च · यात्राएँ · आत्मचिंतन"], ["🌤️ दूसरा हिस्सा", "ज़्यादा हल्का और खुला"]], "पहले संभलकर,<br>फिर पूरी ताकत से",
  "सिंह राशि… आपका दो हज़ार सत्ताईस राहत लेकर आता है। साल के बीच में शनि की ढैया खत्म होती है, और शनि भाग्य भाव में आते हैं। साल की शुरुआत में गुरु कर्क में: खर्च, यात्राएँ और आत्मचिंतन। साल का दूसरा हिस्सा ज़्यादा हल्का और खुला होता है। मेरी सलाह: पहले संभलकर, फिर पूरी ताकत से।"),
 "virgo": ("कन्या राशि", [["♃ गुरु लाभ भाव में", "इच्छाएँ · नए दोस्त"], ["🪐 साल के बीच शनि की ढैया", "धैर्य का समय"], ["📋 ध्यान दीजिए", "दिनचर्या · बचत"]], "धीरे चलिए,<br>पर रुकिए मत",
  "कन्या राशि… आपका दो हज़ार सत्ताईस। साल की शुरुआत में गुरु कर्क में, आपके लाभ भाव में: इच्छाएँ पूरी होने और नए दोस्तों का समय। साल के बीच में शनि मेष में आते हैं और आपकी ढैया शुरू होती है। दिनचर्या और बचत पर ध्यान दीजिए। मेरी सलाह: धीरे चलिए, पर रुकिए मत।"),
 "libra": ("तुला राशि", [["♃ गुरु कर्म भाव में", "करियर · नए मौके"], ["🪐 शनि सप्तम भाव में", "रिश्ते · साझेदारी"], ["🤝 सोच-समझकर", "वादे कीजिए"]], "सही साथी<br>चुनिए",
  "तुला राशि… आपका दो हज़ार सत्ताईस। साल की शुरुआत में गुरु कर्क में, आपके कर्म भाव में: करियर में तरक्की और नए मौके। साल के बीच में शनि मेष में, आपके सप्तम भाव में: रिश्ते और साझेदारी गंभीर होते हैं। सोच-समझकर वादे कीजिए। मेरी सलाह: सही साथी चुनिए।"),
 "escorpio": ("वृश्चिक राशि", [["♃ गुरु भाग्य भाव में", "यात्रा · पढ़ाई · किस्मत"], ["🪐 शनि छठे भाव में", "रुकावटें पीछे छूटती हैं"], ["💪 मेहनत रंग लाती है", "लगातार कोशिश"]], "बड़ों की<br>सुनिए",
  "वृश्चिक राशि… आपका दो हज़ार सत्ताईस। साल की शुरुआत में गुरु कर्क में, आपके भाग्य भाव में: यात्रा, पढ़ाई और किस्मत का साथ। साल के बीच में शनि मेष में, छठे भाव में: रुकावटें और विरोध पीछे छूटते हैं। मेहनत रंग लाती है। मेरी सलाह: अपने गुरु और बड़ों की सुनिए।"),
 "sagitario": ("धनु राशि", [["🪐 शनि की ढैया खत्म", "बोझ उतरता है"], ["♃ गुरु आठवें भाव में", "गहरे बदलाव"], ["📚 शनि पाँचवें भाव में", "पढ़ाई · रचनात्मकता"]], "बदलाव से<br>डरिए मत",
  "धनु राशि… आपका दो हज़ार सत्ताईस। साल के बीच में शनि की ढैया खत्म होती है: घर और मन पर से बोझ उतरता है। साल की शुरुआत में गुरु कर्क में, आठवें भाव में: गहरे बदलाव और गुप्त ज्ञान। फिर शनि पाँचवें भाव में: पढ़ाई और रचनात्मकता में अनुशासन। मेरी सलाह: बदलाव से डरिए मत।"),
 "capricornio": ("मकर राशि", [["♃ गुरु सप्तम भाव में", "विवाह · साझेदारी के योग"], ["🪐 साल के बीच ढैया", "घर और परिवार पर ध्यान"], ["🏛️ नींव का साल", "धीरे-धीरे मज़बूती"]], "रिश्तों को<br>समय दीजिए",
  "मकर राशि… आपका दो हज़ार सत्ताईस। साल की शुरुआत में गुरु कर्क में, आपके सप्तम भाव में: विवाह और साझेदारी के योग। साल के बीच में शनि मेष में आते हैं और ढैया शुरू होती है: घर और परिवार पर ध्यान। धीरे-धीरे, नींव मज़बूत करने का साल। मेरी सलाह: रिश्तों को समय दीजिए।"),
 "acuario": ("कुंभ राशि", [["🎉 साढ़ेसाती खत्म", "साल के बीच शनि मेष में"], ["♃ गुरु छठे भाव में", "काम · मेहनत · अनुशासन"], ["🌅 दूसरा हिस्सा", "हिम्मत · नई शुरुआत"]], "जो सीखा,<br>साथ रखिए",
  "कुंभ राशि… आपका दो हज़ार सत्ताईस। आपके लिए बड़ी खबर: साल के बीच में शनि मेष में जाते हैं और आपकी साढ़ेसाती खत्म होती है। साल की शुरुआत में गुरु कर्क में, छठे भाव में: काम में मेहनत और अनुशासन। साल का दूसरा हिस्सा हिम्मत और नई शुरुआत का है। मेरी सलाह: जो सीखा, उसे साथ रखिए।"),
 "piscis": ("मीन राशि", [["🌤️ शनि राशि से निकलते हैं", "साढ़ेसाती का आखिरी दौर"], ["♃ गुरु पाँचवें भाव में", "प्रेम · संतान · पढ़ाई"], ["💰 ध्यान रखिए", "धन · परिवार"]], "वाणी मीठी,<br>खर्च सोच-समझकर",
  "मीन राशि… आपका दो हज़ार सत्ताईस। साल के बीच में शनि आपकी राशि से निकलते हैं: साढ़ेसाती का आखिरी दौर शुरू होता है, और सबसे भारी हिस्सा पीछे छूटता है। साल की शुरुआत में गुरु कर्क में, पाँचवें भाव में: प्रेम, संतान और पढ़ाई के लिए शुभ। धन और परिवार पर ध्यान रखिए। मेरी सलाह: वाणी मीठी, खर्च सोच-समझकर।"),
}

CIERRE = {"es": " Tu año completo te espera en tu revolución solar, en miarcana.com.",
          "ar": " عامك كاملًا ينتظرك في عودتك الشمسية، على ميأركانا دوت كوم.",
          "hi": " अपना पूरा साल जानिए, अपनी कुंडली के साथ, मी आर्काना डॉट कॉम पर।"}
TODOS = {"es": ES, "ar": AR, "hi": HI}

if __name__ == "__main__":
    cab = open("datos.js").read().split("const DATOS")[0]
    js = cab + "const DATOS = {\n"
    for lang, d in TODOS.items():
        js += f"  {lang}: {{\n"
        for k, (nom, tar, con, _) in d.items():
            js += f"    {k}: {{ nombre: {json.dumps(nom, ensure_ascii=False)}, tarjetas: {json.dumps(tar, ensure_ascii=False)}, consejo: {json.dumps(con, ensure_ascii=False)} }},\n"
        js += "  },\n"
    js += "};\n"
    open("datos.js", "w").write(js)
    with open("guiones.md", "w") as f:
        f.write("# Serie 2027 por signo · guiones de voz (Marcela, eleven_v4, una toma)\n")
        for lang, d in TODOS.items():
            f.write(f"\n## {lang}\n")
            for k, v in d.items():
                f.write(f"\n### {k}\n{v[3]}{CIERRE[lang]}\n")
    print("ok", {l: len(d) for l, d in TODOS.items()})
