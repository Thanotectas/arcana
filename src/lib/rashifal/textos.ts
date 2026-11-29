import type { Idioma } from "@/lib/i18n/idiomas";

/** Textos del Rashifal (horóscopo védico diario por signo lunar, /rashifal) en los 8 idiomas. */
export interface TextosRashifal {
  meta: { titulo: string; descripcion: string };
  metaRashi: { titulo: string; descripcion: string }; // {rashi}
  seccion: string;
  titulo: string;
  intro: string;
  elige: string;
  sinRashi: string;
  sinRashiBoton: string;
  panchang: { titulo: string; tithi: string; paksha: { shukla: string; krishna: string }; nakshatra: string; luna: string; dia: string };
  tituloRashi: string; // {rashi}
  gochar: { titulo: string; casa: string; favorable: string; cuidado: string; vakri: string };
  colorDia: string;
  numeroDia: string;
  leyendo: string;
  noDisponible: string;
  cta: { titulo: string; texto: string; boton: string; boton2: string };
  otros: string;
  aviso: string;
}

const TITHIS_LATINO = ["Pratipada", "Dwitiya", "Tritiya", "Chaturthi", "Panchami", "Shashthi", "Saptami", "Ashtami", "Navami", "Dashami", "Ekadashi", "Dwadashi", "Trayodashi", "Chaturdashi", "Purnima", "Amavasya"];
const TITHIS_HI = ["प्रतिपदा", "द्वितीया", "तृतीया", "चतुर्थी", "पंचमी", "षष्ठी", "सप्तमी", "अष्टमी", "नवमी", "दशमी", "एकादशी", "द्वादशी", "त्रयोदशी", "चतुर्दशी", "पूर्णिमा", "अमावस्या"];

/** Nombre del tithi 1-30 (el 15 es Purnima y el 30 Amavasya). */
export function nombreTithi(tithi: number, idioma: Idioma) {
  const lista = idioma === "hi" ? TITHIS_HI : TITHIS_LATINO;
  if (tithi === 15) return lista[14];
  if (tithi === 30) return lista[15];
  return lista[(tithi - 1) % 15];
}

export const TEXTOS_RASHIFAL: Record<Idioma, TextosRashifal> = {
  es: {
    meta: { titulo: "Rashifal de hoy: horóscopo védico diario por signo lunar", descripcion: "El rashifal de hoy para los 12 rashis, leído desde tu Luna como en la India, con el gochar real de los grahas, el panchang del día, tu color y tu número. Gratis." },
    metaRashi: { titulo: "Rashifal de {rashi} hoy: horóscopo védico", descripcion: "El horóscopo védico de hoy para {rashi}: amor, trabajo y ánimo según el tránsito real de los grahas desde tu Luna. Gratis." },
    seccion: "Astrología védica · Gratis cada día",
    titulo: "Rashifal de hoy",
    intro: "En la India el horóscopo se lee desde la Luna: tu rashi es el signo donde estaba la Luna cuando naciste. Elige el tuyo y mira qué traen hoy los grahas.",
    elige: "Elige tu rashi lunar",
    sinRashi: "¿No sabes tu rashi lunar? Lo calculas en un minuto con tu fecha, hora y lugar de nacimiento.",
    sinRashiBoton: "Calcular mi rashi",
    panchang: { titulo: "Panchang de hoy", tithi: "Tithi", paksha: { shukla: "Shukla paksha (Luna creciente)", krishna: "Krishna paksha (Luna menguante)" }, nakshatra: "Nakshatra", luna: "Chandra en", dia: "Día de" },
    tituloRashi: "Rashifal de {rashi}",
    gochar: { titulo: "Los grahas hoy, desde tu Luna", casa: "casa {n}", favorable: "favorable", cuidado: "pide cuidado", vakri: "vakri" },
    colorDia: "Color del día",
    numeroDia: "Número del día",
    leyendo: "Sibila está leyendo el cielo de hoy…",
    noDisponible: "El rashifal de hoy aún no está listo. Vuelve en un momento.",
    cta: { titulo: "Tu Kundli completo", texto: "El rashifal es para todos los de tu rashi. Tu Kundli mira los nueve grahas en el instante exacto en que naciste.", boton: "Mi Kundli", boton2: "¿Estoy en Sade Sati?" },
    otros: "Otros rashis",
    aviso: "Una guía de la tradición para tu día, no una predicción segura.",
  },
  en: {
    meta: { titulo: "Today's Rashifal: daily Vedic horoscope by Moon sign", descripcion: "Today's rashifal for all 12 rashis, read from your Moon as in India, with the real gochar of the grahas, today's panchang, your colour and number. Free." },
    metaRashi: { titulo: "{rashi} Rashifal today: Vedic horoscope", descripcion: "Today's Vedic horoscope for {rashi}: love, work and mood from the real transit of the grahas from your Moon. Free." },
    seccion: "Vedic astrology · Free every day",
    titulo: "Today's Rashifal",
    intro: "In India the horoscope is read from the Moon: your rashi is the sign the Moon was in when you were born. Pick yours and see what the grahas bring today.",
    elige: "Pick your Moon sign",
    sinRashi: "Don't know your Moon sign? Find it in a minute with your birth date, time and place.",
    sinRashiBoton: "Find my rashi",
    panchang: { titulo: "Today's panchang", tithi: "Tithi", paksha: { shukla: "Shukla paksha (waxing Moon)", krishna: "Krishna paksha (waning Moon)" }, nakshatra: "Nakshatra", luna: "Chandra in", dia: "Day of" },
    tituloRashi: "{rashi} Rashifal",
    gochar: { titulo: "The grahas today, from your Moon", casa: "house {n}", favorable: "favourable", cuidado: "needs care", vakri: "vakri" },
    colorDia: "Colour of the day",
    numeroDia: "Number of the day",
    leyendo: "Sibila is reading today's sky…",
    noDisponible: "Today's rashifal isn't ready yet. Come back in a moment.",
    cta: { titulo: "Your full Kundli", texto: "The rashifal is for everyone with your rashi. Your Kundli looks at the nine grahas at the exact moment you were born.", boton: "My Kundli", boton2: "Am I in Sade Sati?" },
    otros: "Other rashis",
    aviso: "A guide from the tradition for your day, not a certain prediction.",
  },
  pt: {
    meta: { titulo: "Rashifal de hoje: horóscopo védico diário pelo signo lunar", descripcion: "O rashifal de hoje para os 12 rashis, lido a partir da sua Lua como na Índia, com o gochar real dos grahas, o panchang do dia, sua cor e seu número. Grátis." },
    metaRashi: { titulo: "Rashifal de {rashi} hoje: horóscopo védico", descripcion: "O horóscopo védico de hoje para {rashi}: amor, trabalho e ânimo pelo trânsito real dos grahas a partir da sua Lua. Grátis." },
    seccion: "Astrologia védica · Grátis todo dia",
    titulo: "Rashifal de hoje",
    intro: "Na Índia o horóscopo se lê a partir da Lua: seu rashi é o signo onde estava a Lua quando você nasceu. Escolha o seu e veja o que os grahas trazem hoje.",
    elige: "Escolha seu rashi lunar",
    sinRashi: "Não sabe seu rashi lunar? Calcule em um minuto com sua data, hora e lugar de nascimento.",
    sinRashiBoton: "Calcular meu rashi",
    panchang: { titulo: "Panchang de hoje", tithi: "Tithi", paksha: { shukla: "Shukla paksha (Lua crescente)", krishna: "Krishna paksha (Lua minguante)" }, nakshatra: "Nakshatra", luna: "Chandra em", dia: "Dia de" },
    tituloRashi: "Rashifal de {rashi}",
    gochar: { titulo: "Os grahas hoje, a partir da sua Lua", casa: "casa {n}", favorable: "favorável", cuidado: "pede cuidado", vakri: "vakri" },
    colorDia: "Cor do dia",
    numeroDia: "Número do dia",
    leyendo: "A Sibila está lendo o céu de hoje…",
    noDisponible: "O rashifal de hoje ainda não está pronto. Volte daqui a pouco.",
    cta: { titulo: "Seu Kundli completo", texto: "O rashifal é para todos do seu rashi. Seu Kundli olha os nove grahas no instante exato em que você nasceu.", boton: "Meu Kundli", boton2: "Estou em Sade Sati?" },
    otros: "Outros rashis",
    aviso: "Um guia da tradição para o seu dia, não uma previsão certa.",
  },
  fr: {
    meta: { titulo: "Rashifal du jour : horoscope védique quotidien par signe lunaire", descripcion: "Le rashifal du jour pour les 12 rashis, lu depuis ta Lune comme en Inde, avec le gochar réel des grahas, le panchang du jour, ta couleur et ton nombre. Gratuit." },
    metaRashi: { titulo: "Rashifal {rashi} aujourd'hui : horoscope védique", descripcion: "L'horoscope védique du jour pour {rashi} : amour, travail et moral selon le transit réel des grahas depuis ta Lune. Gratuit." },
    seccion: "Astrologie védique · Gratuit chaque jour",
    titulo: "Rashifal du jour",
    intro: "En Inde, l'horoscope se lit depuis la Lune : ton rashi est le signe où se trouvait la Lune à ta naissance. Choisis le tien et vois ce que les grahas apportent aujourd'hui.",
    elige: "Choisis ton rashi lunaire",
    sinRashi: "Tu ne connais pas ton rashi lunaire ? Calcule-le en une minute avec ta date, ton heure et ton lieu de naissance.",
    sinRashiBoton: "Calculer mon rashi",
    panchang: { titulo: "Panchang du jour", tithi: "Tithi", paksha: { shukla: "Shukla paksha (Lune croissante)", krishna: "Krishna paksha (Lune décroissante)" }, nakshatra: "Nakshatra", luna: "Chandra en", dia: "Jour de" },
    tituloRashi: "Rashifal {rashi}",
    gochar: { titulo: "Les grahas aujourd'hui, depuis ta Lune", casa: "maison {n}", favorable: "favorable", cuidado: "demande de la prudence", vakri: "vakri" },
    colorDia: "Couleur du jour",
    numeroDia: "Nombre du jour",
    leyendo: "Sibila lit le ciel du jour…",
    noDisponible: "Le rashifal du jour n'est pas encore prêt. Reviens dans un instant.",
    cta: { titulo: "Ton Kundli complet", texto: "Le rashifal vaut pour tout ton rashi. Ton Kundli regarde les neuf grahas au moment exact de ta naissance.", boton: "Mon Kundli", boton2: "Suis-je en Sade Sati ?" },
    otros: "Autres rashis",
    aviso: "Un guide de la tradition pour ta journée, pas une prédiction certaine.",
  },
  tr: {
    meta: { titulo: "Bugünün Rashifal'ı: Ay burcuna göre günlük Vedik burç yorumu", descripcion: "12 rashi için bugünün rashifal'ı, Hindistan'daki gibi Ay'dan okunur: grahaların gerçek gochar'ı, günün panchang'ı, rengin ve sayın. Ücretsiz." },
    metaRashi: { titulo: "{rashi} Rashifal bugün: Vedik burç yorumu", descripcion: "{rashi} için bugünün Vedik burç yorumu: Ay'ından grahaların gerçek transitine göre aşk, iş ve ruh hâli. Ücretsiz." },
    seccion: "Vedik astroloji · Her gün ücretsiz",
    titulo: "Bugünün Rashifal'ı",
    intro: "Hindistan'da burç yorumu Ay'dan okunur: rashi'n, doğduğunda Ay'ın bulunduğu burçtur. Kendininkini seç, grahaların bugün ne getirdiğine bak.",
    elige: "Ay burcunu (rashi) seç",
    sinRashi: "Ay burcunu bilmiyor musun? Doğum tarihin, saatin ve yerinle bir dakikada hesapla.",
    sinRashiBoton: "Rashi'mi hesapla",
    panchang: { titulo: "Bugünün panchang'ı", tithi: "Tithi", paksha: { shukla: "Shukla paksha (büyüyen Ay)", krishna: "Krishna paksha (küçülen Ay)" }, nakshatra: "Nakshatra", luna: "Chandra", dia: "Günün yöneticisi" },
    tituloRashi: "{rashi} Rashifal",
    gochar: { titulo: "Bugün grahalar, Ay'ından bakınca", casa: "{n}. ev", favorable: "olumlu", cuidado: "dikkat ister", vakri: "vakri" },
    colorDia: "Günün rengi",
    numeroDia: "Günün sayısı",
    leyendo: "Sibila bugünün gökyüzünü okuyor…",
    noDisponible: "Bugünün rashifal'ı henüz hazır değil. Birazdan tekrar gel.",
    cta: { titulo: "Tam Kundli'n", texto: "Rashifal, rashi'ndeki herkes için. Kundli'n ise doğduğun andaki dokuz grahaya bakar.", boton: "Kundli'm", boton2: "Sade Sati'de miyim?" },
    otros: "Diğer rashiler",
    aviso: "Günün için gelenekten bir rehber, kesin bir kehanet değil.",
  },
  ar: {
    meta: { titulo: "راشيفال اليوم: الأبراج الفيدية اليومية حسب البرج القمري", descripcion: "راشيفال اليوم للأبراج الاثني عشر، يُقرأ من قمرك كما في الهند، مع العبور الحقيقي للكواكب وبانشانغ اليوم ولونك ورقمك. مجانًا." },
    metaRashi: { titulo: "راشيفال {rashi} اليوم: الأبراج الفيدية", descripcion: "الأبراج الفيدية اليوم لبرج {rashi}: الحب والعمل والمزاج حسب العبور الحقيقي للكواكب من قمرك. مجانًا." },
    seccion: "التنجيم الفيدي · مجانًا كل يوم",
    titulo: "راشيفال اليوم",
    intro: "في الهند يُقرأ البرج من القمر: الراشي هو البرج الذي كان فيه القمر عند ميلادك. اختر برجك وانظر ماذا تحمل الكواكب اليوم.",
    elige: "اختر برجك القمري",
    sinRashi: "لا تعرف برجك القمري؟ احسبه في دقيقة بتاريخ ميلادك وساعته ومكانه.",
    sinRashiBoton: "احسب برجي القمري",
    panchang: { titulo: "بانشانغ اليوم", tithi: "تيثي", paksha: { shukla: "شوكلا باكشا (القمر المتزايد)", krishna: "كريشنا باكشا (القمر المتناقص)" }, nakshatra: "النكشترا", luna: "القمر في", dia: "يوم" },
    tituloRashi: "راشيفال {rashi}",
    gochar: { titulo: "الكواكب اليوم من قمرك", casa: "البيت {n}", favorable: "مواتٍ", cuidado: "يحتاج حذرًا", vakri: "متراجع" },
    colorDia: "لون اليوم",
    numeroDia: "رقم اليوم",
    leyendo: "سيبيلا تقرأ سماء اليوم…",
    noDisponible: "راشيفال اليوم لم يجهز بعد. عد بعد لحظات.",
    cta: { titulo: "الكوندلي الكامل", texto: "الراشيفال لكل أصحاب برجك القمري. أما الكوندلي فينظر إلى الكواكب التسعة في لحظة ميلادك بالضبط.", boton: "الكوندلي الخاص بي", boton2: "هل أنا في سادي ساتي؟" },
    otros: "أبراج أخرى",
    aviso: "دليل من التقليد ليومك، لا تنبؤ مؤكد.",
  },
  id: {
    meta: { titulo: "Rashifal hari ini: horoskop Weda harian menurut rasi Bulan", descripcion: "Rashifal hari ini untuk 12 rashi, dibaca dari Bulanmu seperti di India, dengan gochar nyata para graha, panchang hari ini, warna dan angkamu. Gratis." },
    metaRashi: { titulo: "Rashifal {rashi} hari ini: horoskop Weda", descripcion: "Horoskop Weda hari ini untuk {rashi}: cinta, kerja, dan suasana hati menurut transit nyata para graha dari Bulanmu. Gratis." },
    seccion: "Astrologi Weda · Gratis setiap hari",
    titulo: "Rashifal hari ini",
    intro: "Di India horoskop dibaca dari Bulan: rashi-mu adalah rasi tempat Bulan berada saat kamu lahir. Pilih milikmu dan lihat apa yang dibawa para graha hari ini.",
    elige: "Pilih rashi Bulanmu",
    sinRashi: "Belum tahu rashi Bulanmu? Hitung dalam semenit dengan tanggal, jam, dan tempat lahirmu.",
    sinRashiBoton: "Hitung rashi-ku",
    panchang: { titulo: "Panchang hari ini", tithi: "Tithi", paksha: { shukla: "Shukla paksha (Bulan membesar)", krishna: "Krishna paksha (Bulan mengecil)" }, nakshatra: "Nakshatra", luna: "Chandra di", dia: "Hari milik" },
    tituloRashi: "Rashifal {rashi}",
    gochar: { titulo: "Para graha hari ini, dari Bulanmu", casa: "rumah {n}", favorable: "baik", cuidado: "perlu hati-hati", vakri: "vakri" },
    colorDia: "Warna hari ini",
    numeroDia: "Angka hari ini",
    leyendo: "Sibila sedang membaca langit hari ini…",
    noDisponible: "Rashifal hari ini belum siap. Kembali sebentar lagi.",
    cta: { titulo: "Kundli lengkapmu", texto: "Rashifal berlaku untuk semua yang se-rashi denganmu. Kundli-mu melihat sembilan graha tepat saat kamu lahir.", boton: "Kundli-ku", boton2: "Apakah aku sedang Sade Sati?" },
    otros: "Rashi lainnya",
    aviso: "Panduan dari tradisi untuk harimu, bukan ramalan yang pasti.",
  },
  hi: {
    meta: { titulo: "आज का राशिफल: चंद्र राशि के अनुसार दैनिक वैदिक राशिफल", descripcion: "सभी 12 राशियों का आज का राशिफल, चंद्र राशि से, ग्रहों के असली गोचर, आज के पंचांग, शुभ रंग और शुभ अंक के साथ। बिल्कुल मुफ़्त।" },
    metaRashi: { titulo: "{rashi} राशिफल आज: दैनिक वैदिक राशिफल", descripcion: "{rashi} राशि का आज का राशिफल: चंद्र राशि से ग्रहों के असली गोचर के अनुसार प्रेम, काम और मन। मुफ़्त।" },
    seccion: "वैदिक ज्योतिष · रोज़ मुफ़्त",
    titulo: "आज का राशिफल",
    intro: "भारत में राशिफल चंद्रमा से देखा जाता है: आपकी राशि वह है जिसमें आपके जन्म के समय चंद्रमा था। अपनी राशि चुनिए और देखिए कि आज ग्रह क्या कहते हैं।",
    elige: "अपनी चंद्र राशि चुनिए",
    sinRashi: "अपनी चंद्र राशि नहीं पता? जन्मतिथि, समय और स्थान से एक मिनट में जानिए।",
    sinRashiBoton: "मेरी राशि जानें",
    panchang: { titulo: "आज का पंचांग", tithi: "तिथि", paksha: { shukla: "शुक्ल पक्ष", krishna: "कृष्ण पक्ष" }, nakshatra: "नक्षत्र", luna: "चंद्रमा", dia: "वार के स्वामी" },
    tituloRashi: "{rashi} राशिफल",
    gochar: { titulo: "आज के ग्रह, आपकी चंद्र राशि से", casa: "{n}वाँ भाव", favorable: "शुभ", cuidado: "सावधानी", vakri: "वक्री" },
    colorDia: "आज का शुभ रंग",
    numeroDia: "आज का शुभ अंक",
    leyendo: "सिबिला आज का आकाश पढ़ रही है…",
    noDisponible: "आज का राशिफल अभी तैयार नहीं है। थोड़ी देर में फिर आइए।",
    cta: { titulo: "आपकी पूरी कुंडली", texto: "राशिफल आपकी राशि वाले सभी लोगों के लिए है। आपकी कुंडली जन्म के ठीक उस पल के नौ ग्रह देखती है।", boton: "मेरी कुंडली", boton2: "क्या साढ़ेसाती चल रही है?" },
    otros: "अन्य राशियाँ",
    aviso: "परंपरा से आपके दिन के लिए एक मार्गदर्शन, कोई पक्की भविष्यवाणी नहीं।",
  },
};
