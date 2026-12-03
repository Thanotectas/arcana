// Serie «2027 por signo». Español y árabe: astrología occidental (signo solar, tránsitos de 2027: Saturno y Neptuno en
// Aries, Urano en Géminis, Plutón en Acuario, Júpiter en Leo hasta agosto y luego en Virgo, eclipse total de Sol en Leo
// el 2 de agosto). Hindi: jyotish (rashi lunar, sideral): Shani pasa de Meena a Mesha a mediados de 2027, Guru en Karka.
const GLIFOS = { aries: "♈", tauro: "♉", geminis: "♊", cancer: "♋", leo: "♌", virgo: "♍", libra: "♎", escorpio: "♏", sagitario: "♐", capricornio: "♑", acuario: "♒", piscis: "♓" };

const COMUN = {
  es: { consejo: "MI CONSEJO", cta: "Tu año completo<br>te espera ✨", producto: "Tu revolución solar", url: "miarcana.com/revolucion-solar" },
  ar: { consejo: "نصيحتي", cta: "عامك كاملًا<br>ينتظرك ✨", producto: "عودتك الشمسية", url: "miarcana.com/ar/revolucion-solar" },
  hi: { consejo: "मेरी सलाह", cta: "अपना पूरा साल<br>जानिए ✨", producto: "अपनी कुंडली के साथ", url: "miarcana.com/hi/kundli" },
};

const DATOS = {
  es: {
    aries: { nombre: "Aries", tarjetas: [["🪐 Saturno y Neptuno en tu signo", "madurar · saber quién quieres ser"], ["♃ Júpiter en Leo, hasta agosto", "amor · creatividad · disfrutar"], ["📅 Desde agosto", "el foco pasa al trabajo y tus rutinas"]], consejo: "Menos prisa,<br>más dirección" },
    tauro: { nombre: "Tauro", tarjetas: [["♃ Júpiter en Leo, hasta agosto", "casa · familia · raíces"], ["♅ Urano mueve tu dinero", "nuevas formas de ganar"], ["🪐 Saturno y Neptuno", "cerrar ciclos por dentro"]], consejo: "Suelta lo que<br>ya terminó" },
    geminis: { nombre: "Géminis", tarjetas: [["♅ Urano en tu signo", "reinvención · sorpresas"], ["♃ Júpiter en Leo, hasta agosto", "aprender · escribir · viajar"], ["🪐 Saturno en Aries", "amistades que se quedan"]], consejo: "Atrévete a ser<br>otra versión de ti" },
    cancer: { nombre: "Cáncer", tarjetas: [["🪐 Saturno en tu carrera", "metas · reconocimiento"], ["♃ Júpiter en Leo, hasta agosto", "dinero · seguridad"], ["🌕 Eclipse de Luna en julio", "se mueven tus relaciones"]], consejo: "Constancia<br>antes que prisa" },
    leo: { nombre: "Leo", tarjetas: [["♃ Júpiter en tu signo", "suerte · crecimiento · puertas"], ["🌑 2 de agosto: eclipse en Leo", "un antes y un después"], ["🪐 Saturno en Aries", "estudiar · viajar en serio"]], consejo: "Brilla, pero elige<br>bien dónde" },
    virgo: { nombre: "Virgo", tarjetas: [["♃ Agosto: Júpiter en tu signo", "un ciclo nuevo de 12 años"], ["♅ Urano en tu carrera", "cambios que te liberan"], ["🪐 Saturno en Aries", "orden con el dinero compartido"]], consejo: "Prepara el terreno<br>ahora" },
    libra: { nombre: "Libra", tarjetas: [["🪐 Saturno frente a ti", "relaciones en serio"], ["♃ Júpiter en Leo, hasta agosto", "amistades · proyectos"], ["♅ Urano en Géminis", "viajar · aprender"]], consejo: "Elige con quién<br>caminar" },
    escorpio: { nombre: "Escorpio", tarjetas: [["♃ Júpiter en Leo, hasta agosto", "carrera · visibilidad"], ["🪐 Saturno en Aries", "orden diario · hábitos"], ["♅ Urano en Géminis", "lo que compartes se transforma"]], consejo: "Menos control,<br>más estrategia" },
    sagitario: { nombre: "Sagitario", tarjetas: [["♃ Júpiter en Leo, hasta agosto", "viajes · estudios · horizontes"], ["🪐 Saturno en Aries", "amor y proyectos en serio"], ["♅ Urano en Géminis", "sorpresas en tus relaciones"]], consejo: "Di que sí a lo<br>que te expande" },
    capricornio: { nombre: "Capricornio", tarjetas: [["🪐 Saturno en tu hogar", "bases firmes · familia"], ["🌕 Julio: eclipse en tu signo", "una etapa se cierra"], ["♃ Júpiter en Leo", "socios · inversiones"]], consejo: "Construye desde<br>adentro" },
    acuario: { nombre: "Acuario", tarjetas: [["🌑 Febrero: eclipse en tu signo", "renacer"], ["♇ Plutón en Acuario", "transformación profunda"], ["♃ Júpiter en Leo, hasta agosto", "pareja · alianzas"]], consejo: "Deja que lo viejo<br>se caiga" },
    piscis: { nombre: "Piscis", tarjetas: [["🌤️ Saturno salió de tu signo", "lo más pesado quedó atrás"], ["🪐 Saturno y Neptuno en Aries", "dinero · valor propio"], ["♃ Júpiter en Leo, hasta agosto", "trabajo · hábitos"]], consejo: "Cobra lo que<br>vales" },
  },
  ar: {
    aries: { nombre: "برج الحمل", tarjetas: [["🪐 زحل ونبتون في برجك", "النضج · أن تعرف من تريد أن تكون"], ["♃ المشتري في الأسد حتى أغسطس", "الحب · الإبداع · متعة الحياة"], ["📅 من أغسطس", "التركيز على العمل والعادات اليومية"]], consejo: "سرعة أقل،<br>واتجاه أوضح" },
    tauro: { nombre: "برج الثور", tarjetas: [["♃ المشتري في الأسد حتى أغسطس", "البيت · العائلة · الجذور"], ["♅ أورانوس يحرّك مالك", "طرق جديدة للكسب"], ["🪐 زحل ونبتون", "إغلاق الدوائر من الداخل"]], consejo: "اترك ما<br>انتهى" },
    geminis: { nombre: "برج الجوزاء", tarjetas: [["♅ أورانوس في برجك", "تجدّد · مفاجآت"], ["♃ المشتري في الأسد حتى أغسطس", "تعلّم · كتابة · سفر"], ["🪐 زحل في الحمل", "تبقى الصداقات الحقيقية"]], consejo: "تجرّأ أن تكون<br>نسخة جديدة منك" },
    cancer: { nombre: "برج السرطان", tarjetas: [["🪐 زحل في مسيرتك", "أهداف · تقدير"], ["♃ المشتري في الأسد حتى أغسطس", "المال · الأمان"], ["🌕 خسوف القمر في يوليو", "تتحرّك علاقاتك"]], consejo: "الثبات قبل<br>السرعة" },
    leo: { nombre: "برج الأسد", tarjetas: [["♃ المشتري في برجك", "حظ · نمو · أبواب تُفتح"], ["🌑 ٢ أغسطس: كسوف في الأسد", "يُرى من مصر والسعودية"], ["🪐 زحل في الحمل", "دراسة · سفر بجدية"]], consejo: "تألّق، لكن<br>اختر أين" },
    virgo: { nombre: "برج العذراء", tarjetas: [["♃ أغسطس: المشتري في برجك", "دورة جديدة من ١٢ سنة"], ["♅ أورانوس في مسيرتك", "تغييرات تحرّرك"], ["🪐 زحل في الحمل", "ترتيب المال المشترك"]], consejo: "جهّز الأرض<br>الآن" },
    libra: { nombre: "برج الميزان", tarjetas: [["🪐 زحل مقابلك", "علاقات بجدية"], ["♃ المشتري في الأسد حتى أغسطس", "صداقات · مشاريع"], ["♅ أورانوس في الجوزاء", "سفر · تعلّم"]], consejo: "اختر من<br>تمشي معه" },
    escorpio: { nombre: "برج العقرب", tarjetas: [["♃ المشتري في الأسد حتى أغسطس", "مسيرة · ظهور"], ["🪐 زحل في الحمل", "نظام يومي · عادات"], ["♅ أورانوس في الجوزاء", "يتغيّر ما تتشاركه"]], consejo: "تحكّم أقل،<br>واستراتيجية أكثر" },
    sagitario: { nombre: "برج القوس", tarjetas: [["♃ المشتري في الأسد حتى أغسطس", "سفر · دراسة · آفاق"], ["🪐 زحل في الحمل", "حب ومشاريع بجدية"], ["♅ أورانوس في الجوزاء", "مفاجآت في علاقاتك"]], consejo: "قل نعم لما<br>يوسّعك" },
    capricornio: { nombre: "برج الجدي", tarjetas: [["🪐 زحل في بيتك", "أسس ثابتة · عائلة"], ["🌕 يوليو: خسوف في برجك", "مرحلة تُغلق"], ["♃ المشتري في الأسد", "شركاء · استثمارات"]], consejo: "ابنِ من<br>الداخل" },
    acuario: { nombre: "برج الدلو", tarjetas: [["🌑 فبراير: كسوف في برجك", "ولادة جديدة"], ["♇ بلوتو في الدلو", "تحوّل عميق"], ["♃ المشتري في الأسد حتى أغسطس", "شراكة · تحالفات"]], consejo: "دع القديم<br>يسقط" },
    piscis: { nombre: "برج الحوت", tarjetas: [["🌤️ زحل خرج من برجك", "الأثقل صار وراءك"], ["🪐 زحل ونبتون في الحمل", "المال · قيمتك"], ["♃ المشتري في الأسد حتى أغسطس", "العمل · العادات"]], consejo: "اطلب ما<br>تستحق" },
  },
  hi: {
    aries: { nombre: "मेष राशि", tarjetas: [["🪐 साल के बीच शनि मेष में", "साढ़ेसाती का सबसे अहम दौर"], ["💪 घबराइए नहीं", "मेहनत · धैर्य · मज़बूत नींव"], ["♃ शुरुआत में गुरु कर्क में", "घर और परिवार को सहारा"]], consejo: "जल्दबाज़ी कम,<br>अनुशासन ज़्यादा" },
    tauro: { nombre: "वृषभ राशि", tarjetas: [["🪐 साल के बीच शनि मेष में", "साढ़ेसाती की शुरुआत"], ["💰 घबराइए नहीं", "खर्चों पर नज़र · भीतर की तैयारी"], ["♃ शुरुआत में गुरु कर्क में", "साहस · भाई-बहनों का साथ"]], consejo: "बचत और<br>धैर्य" },
    geminis: { nombre: "मिथुन राशि", tarjetas: [["🪐 शनि लाभ भाव में", "मेहनत का फल · नए संपर्क"], ["♃ गुरु कर्क में", "धन · परिवार"], ["🎯 बड़े लक्ष्यों का साल", "योजना से आगे बढ़िए"]], consejo: "पुराने दोस्तों को<br>मत भूलिए" },
    cancer: { nombre: "कर्क राशि", tarjetas: [["♃ गुरु आपकी राशि में, उच्च के", "आत्मविश्वास · अवसर"], ["🪐 शनि कर्म भाव में", "करियर · ज़िम्मेदारी · पहचान"], ["🏆 मेहनत का साल", "सम्मान का साल"]], consejo: "बड़ा सोचिए,<br>धीरे बढ़िए" },
    leo: { nombre: "सिंह राशि", tarjetas: [["🪐 शनि की ढैया खत्म", "शनि भाग्य भाव में"], ["♃ गुरु बारहवें भाव में", "खर्च · यात्राएँ · आत्मचिंतन"], ["🌤️ दूसरा हिस्सा", "ज़्यादा हल्का और खुला"]], consejo: "पहले संभलकर,<br>फिर पूरी ताकत से" },
    virgo: { nombre: "कन्या राशि", tarjetas: [["♃ गुरु लाभ भाव में", "इच्छाएँ · नए दोस्त"], ["🪐 साल के बीच शनि की ढैया", "धैर्य का समय"], ["📋 ध्यान दीजिए", "दिनचर्या · बचत"]], consejo: "धीरे चलिए,<br>पर रुकिए मत" },
    libra: { nombre: "तुला राशि", tarjetas: [["♃ गुरु कर्म भाव में", "करियर · नए मौके"], ["🪐 शनि सप्तम भाव में", "रिश्ते · साझेदारी"], ["🤝 सोच-समझकर", "वादे कीजिए"]], consejo: "सही साथी<br>चुनिए" },
    escorpio: { nombre: "वृश्चिक राशि", tarjetas: [["♃ गुरु भाग्य भाव में", "यात्रा · पढ़ाई · किस्मत"], ["🪐 शनि छठे भाव में", "रुकावटें पीछे छूटती हैं"], ["💪 मेहनत रंग लाती है", "लगातार कोशिश"]], consejo: "बड़ों की<br>सुनिए" },
    sagitario: { nombre: "धनु राशि", tarjetas: [["🪐 शनि की ढैया खत्म", "बोझ उतरता है"], ["♃ गुरु आठवें भाव में", "गहरे बदलाव"], ["📚 शनि पाँचवें भाव में", "पढ़ाई · रचनात्मकता"]], consejo: "बदलाव से<br>डरिए मत" },
    capricornio: { nombre: "मकर राशि", tarjetas: [["♃ गुरु सप्तम भाव में", "विवाह · साझेदारी के योग"], ["🪐 साल के बीच ढैया", "घर और परिवार पर ध्यान"], ["🏛️ नींव का साल", "धीरे-धीरे मज़बूती"]], consejo: "रिश्तों को<br>समय दीजिए" },
    acuario: { nombre: "कुंभ राशि", tarjetas: [["🎉 साढ़ेसाती खत्म", "साल के बीच शनि मेष में"], ["♃ गुरु छठे भाव में", "काम · मेहनत · अनुशासन"], ["🌅 दूसरा हिस्सा", "हिम्मत · नई शुरुआत"]], consejo: "जो सीखा,<br>साथ रखिए" },
    piscis: { nombre: "मीन राशि", tarjetas: [["🌤️ शनि राशि से निकलते हैं", "साढ़ेसाती का आखिरी दौर"], ["♃ गुरु पाँचवें भाव में", "प्रेम · संतान · पढ़ाई"], ["💰 ध्यान रखिए", "धन · परिवार"]], consejo: "वाणी मीठी,<br>खर्च सोच-समझकर" },
  },
};
