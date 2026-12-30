/**
 * Textos de la prueba de matrimonio para la India: los 36 gunas sin cuenta (/gunas) y «¿Cuándo me caso?» (/vivah-yog).
 * El hindi manda; el inglés es el de la India y el español está para revisarla. Los nombres de los ocho kootas, los
 * rashis y los planetas salen de textosVedica.
 */
import type { Idioma } from "@/lib/i18n/idiomas";
import type { FuerzaVentana, RazonBoda } from "./ventanas";

export const IDIOMAS_BODA = ["hi", "en", "es"] as const;
export type IdiomaBoda = (typeof IDIOMAS_BODA)[number];

export function idiomaBoda(valor: unknown): IdiomaBoda | null {
  return IDIOMAS_BODA.find((i) => i === valor) ?? null;
}

export type ErrorGunas = "nombre" | "fecha" | "hora" | "lugar" | "edad";

export interface TextosBoda {
  gunas: {
    meta: { titulo: string; descripcion: string };
    seccion: string;
    titulo: string;
    intro: string;
    chico: string;
    chica: string;
    nombre: string;
    fecha: string;
    ciudad: string;
    conCiudad: string;
    ciudadNota: string;
    boton: string;
    calculando: string;
    errores: Record<ErrorGunas, string>;
    errorGeneral: string;
    privacidad: string;
    ejemplo: string;
    ejemploNota: string;
    partes: string;
    rango: string; // {min} {max}
    otros: string; // {n}
    manglikSin: string;
    manglikBoton: string;
    compartir: string;
    whatsapp: string;
    preparando: string;
    copiado: string;
    imagenAlt: string;
    imagenReto: string;
    mensaje: string; // {n}
    otra: string;
    cuandoTitulo: string;
    cuandoTexto: string;
    cuandoBoton: string;
    milanTitulo: string;
    milanTexto: string; // {n}
    milanBoton: string;
    como: { titulo: string; parrafos: string[] };
  };
  boda: {
    meta: { titulo: string; descripcion: string };
    seccion: string;
    titulo: string;
    intro: string;
    incluyeTitulo: string;
    incluye: string[];
    formTitulo: string;
    nombre: string;
    fecha: string;
    boton: string; // {n}
    calculando: string;
    nota: string;
    entrar: string; // {n}
    entrarNota: string; // {n}
    ejemplo: string;
    errorEdad: string;
    tituloLectura: string; // {nombre}
  };
  vista: {
    titulo: string;
    subtitulo: string;
    fuerza: Record<FuerzaVentana, string>;
    porque: string;
    razones: Record<RazonBoda, string>; // {antar} {maha}
    periodo: string; // {maha} {antar}
    casa7: string;
    casa7Texto: string; // {rashi} {senor} {casa}
    en7: string; // {lista}
    vacia7: string;
    sinHora: string;
    calma: string;
  };
}

const HI: TextosBoda = {
  gunas: {
    meta: {
      titulo: "36 गुण मिलान मुफ़्त: बिना अकाउंट के कुंडली मिलाएँ",
      descripcion: "जन्म तिथि और समय से वर-वधू के 36 गुण तुरंत मिलाएँ। मुफ़्त, बिना अकाउंट बनाए। आठों कूटों के अंक देखें और परिवार को WhatsApp पर भेजें।",
    },
    seccion: "विवाह",
    titulo: "आप दोनों के कितने गुण मिलते हैं?",
    intro: "दोनों की जन्म तिथि और समय भरें और 36 में से अपने गुण तुरंत देखें। मुफ़्त है और अकाउंट बनाने की ज़रूरत नहीं।",
    chico: "लड़का",
    chica: "लड़की",
    nombre: "नाम",
    fecha: "जन्म तिथि",
    ciudad: "जन्म स्थान",
    conCiudad: "जन्म का शहर भी जोड़ें",
    ciudadNota: "भारत में जन्म हुआ हो तो गुणों के लिए शहर ज़रूरी नहीं। शहर जोड़ने पर मांगलिक स्थिति भी दिखेगी। भारत से बाहर जन्म हुआ हो तो शहर ज़रूर चुनें।",
    boton: "गुण मिलाएँ",
    calculando: "गुण मिलाए जा रहे हैं…",
    errores: {
      nombre: "कृपया दोनों के नाम लिखें।",
      fecha: "कृपया दोनों की जन्म तिथि जाँच लें।",
      hora: "कृपया जन्म का समय लिखें, या “समय नहीं पता” पर निशान लगाएँ।",
      lugar: "कृपया सूची में से शहर चुनें।",
      edad: "यह मिलान 18 साल से ऊपर के लोगों के लिए है।",
    },
    errorGeneral: "अभी गुण नहीं मिल पाए। थोड़ी देर बाद फिर कोशिश करें।",
    privacidad: "18 साल से ऊपर के लोगों के लिए। हम नाम या जन्म तिथि नहीं रखते।",
    ejemplo: "एक उदाहरण",
    ejemploNota: "काल्पनिक जोड़ी",
    partes: "आठ कूट, आसान भाषा में",
    rango: "जन्म का समय पक्का नहीं है, इसलिए गुण {min} से {max} के बीच हो सकते हैं।",
    otros: "दोनों का नक्षत्र एक है और राशि अलग। कुछ पंचांग ऐसे में नाड़ी के 8 गुण गिनते हैं, इसलिए कहीं और {n} गुण भी दिख सकते हैं।",
    manglikSin: "मांगलिक स्थिति देखने के लिए दोनों का जन्म समय और शहर चाहिए।",
    manglikBoton: "मांगलिक स्थिति मुफ़्त देखें",
    compartir: "तस्वीर शेयर करें",
    whatsapp: "WhatsApp पर भेजें",
    preparando: "तस्वीर बन रही है…",
    copiado: "संदेश कॉपी हो गया",
    imagenAlt: "36 में से मिले गुणों की तस्वीर",
    imagenReto: "आपके कितने गुण मिलते हैं?",
    mensaje: "हमारे 36 में से {n} गुण मिले। आप भी मुफ़्त में मिलाकर देखें:",
    otra: "दूसरी जोड़ी मिलाएँ",
    cuandoTitulo: "मेरी शादी कब होगी?",
    cuandoTexto: "आपकी दशा और गुरु के गोचर से आने वाले सालों के वे महीने, जिन्हें परंपरा शादी के लिए शुभ मानती है।",
    cuandoBoton: "मेरे शुभ महीने देखें",
    milanTitulo: "आठों कूट विस्तार से",
    milanTexto: "सिबिला दोनों की कुंडली पढ़कर हर कूट समझाती हैं और दोनों के लिए सलाह देती हैं। {n} क्रेडिट।",
    milanBoton: "पूरा मिलान पढ़ें",
    como: {
      titulo: "गुण कैसे मिलते हैं?",
      parrafos: [
        "जन्म के समय चंद्रमा जिस राशि और नक्षत्र में था, उसी से आठ कूट मिलाए जाते हैं: वर्ण, वश्य, तारा, योनि, ग्रह मैत्री, गण, भकूट और नाड़ी। सबके अंक जोड़कर 36 बनते हैं।",
        "परंपरा में 18 या उससे ज़्यादा गुण ठीक माने जाते हैं। यह एक पुराना नक्शा है, फ़ैसला नहीं: रिश्ता आप दोनों की समझ, सम्मान और बातचीत से बनता है।",
        "गणना लाहिड़ी अयनांश से होती है। अलग-अलग पंचांगों की तालिकाओं में थोड़ा फ़र्क होता है, इसलिए कहीं आधे या एक गुण का अंतर दिख सकता है।",
      ],
    },
  },
  boda: {
    meta: {
      titulo: "मेरी शादी कब होगी? जन्म कुंडली से शुभ महीने",
      descripcion: "आपकी विंशोत्तरी दशा, सप्तम भाव और गुरु के गोचर से शादी के लिए शुभ माने जाने वाले महीने, सिबिला की व्याख्या के साथ।",
    },
    seccion: "विवाह",
    titulo: "मेरी शादी कब होगी?",
    intro: "जन्म की तारीख, समय और जगह से आपका विवाह योग: अगले छह सालों के वे महीने, जिन्हें परंपरा शादी के लिए ज़्यादा शुभ मानती है, और उसकी वजह।",
    incluyeTitulo: "आपकी रीडिंग में",
    incluye: [
      "आने वाले सालों के तीन तक शुभ दौर, महीने और साल के साथ",
      "हर दौर की वजह: कौन सी दशा चल रही है और गुरु कहाँ हैं",
      "आपका सप्तम भाव: आपको कैसा साथी और कैसा रिश्ता जँचता है",
      "उस समय के लिए तैयारी: परिवार से बात, मुलाकातें और फ़ैसले",
    ],
    formTitulo: "अपनी जन्म की जानकारी भरें",
    nombre: "आपका नाम",
    fecha: "जन्म तिथि",
    boton: "मेरे शुभ महीने देखें · {n} क्रेडिट",
    calculando: "आपकी दशा और गोचर देखे जा रहे हैं…",
    nota: "यह परंपरा का एक संकेत है, पक्की तारीख या वादा नहीं। 18 साल से ऊपर के लोगों के लिए।",
    entrar: "शुरू करें · {n} क्रेडिट",
    entrarNota: "पहले मुफ़्त अकाउंट बनता है, ताकि आपकी रीडिंग आपके पास रहे। यह रीडिंग {n} क्रेडिट की है।",
    ejemplo: "उदाहरण: काल्पनिक व्यक्ति",
    errorEdad: "यह रीडिंग 18 साल से ऊपर के लोगों के लिए है।",
    tituloLectura: "{nombre} का विवाह योग",
  },
  vista: {
    titulo: "शादी के लिए शुभ माने जाने वाले महीने",
    subtitulo: "अगले छह सालों में, तारीख के क्रम से",
    fuerza: { suave: "हल्का संकेत", buena: "अच्छा संकेत", fuerte: "मज़बूत संकेत" },
    porque: "क्यों",
    razones: {
      antar_senor7: "{antar} की अंतर्दशा है, और {antar} आपके सप्तम भाव (विवाह) के स्वामी हैं।",
      antar_en7: "{antar} की अंतर्दशा है, और {antar} आपके सप्तम भाव (विवाह) में बैठे हैं।",
      antar_shukra: "शुक्र की अंतर्दशा है: शुक्र प्रेम और विवाह के कारक हैं।",
      antar_guru: "गुरु की अंतर्दशा है: गुरु परिवार और विवाह के आशीर्वाद से जुड़े हैं।",
      antar_senor1: "{antar} की अंतर्दशा है, जो आपके अपने भाव के स्वामी हैं: खुद के बड़े फ़ैसलों का समय।",
      antar_rahu: "राहु की अंतर्दशा है: नए लोग और अचानक बनते रिश्ते।",
      maha: "{maha} की महादशा भी विवाह के विषय से जुड़ी है।",
      guru7: "गोचर में गुरु आपके सप्तम भाव में हैं।",
      guru_mira7: "गोचर में गुरु की दृष्टि आपके सप्तम भाव पर है।",
      guru_luna: "गोचर में गुरु आपके चंद्रमा से विवाह के भाव को देख रहे हैं।",
      shani7: "शनि सप्तम भाव को छू रहे हैं: गंभीर बातचीत और ज़िम्मेदारी का समय।",
      doble: "गुरु और शनि दोनों एक साथ सप्तम भाव को छू रहे हैं, इसे परंपरा खास मानती है।",
    },
    periodo: "{maha} महादशा, {antar} अंतर्दशा",
    casa7: "आपका सप्तम भाव (विवाह)",
    casa7Texto: "सप्तम भाव में {rashi} राशि है। इसके स्वामी {senor} आपकी कुंडली के भाव {casa} में हैं।",
    en7: "सप्तम भाव में बैठे ग्रह: {lista}।",
    vacia7: "सप्तम भाव में कोई ग्रह नहीं है। यह बहुत आम है और इसमें चिंता की कोई बात नहीं।",
    sinHora: "जन्म का समय नहीं पता था, इसलिए गिनती चंद्रमा से हुई है। महीने कम सटीक हैं।",
    calma: "ये महीने एक पुरानी परंपरा के संकेत हैं, वादा नहीं। इनके बाहर भी अच्छी शादियाँ होती हैं, और फ़ैसला हमेशा आपका है।",
  },
};

const EN: TextosBoda = {
  gunas: {
    meta: {
      titulo: "Free 36 guna milan: match kundli without an account",
      descripcion: "Match the 36 gunas of a couple from birth date and time. Free and with no sign-up. See all eight kootas and send the result to the family on WhatsApp.",
    },
    seccion: "Marriage",
    titulo: "How many gunas do you two match?",
    intro: "Enter both birth dates and times and see your score out of 36 right away. It is free and you do not need an account.",
    chico: "Boy",
    chica: "Girl",
    nombre: "Name",
    fecha: "Date of birth",
    ciudad: "Place of birth",
    conCiudad: "Add the birth cities too",
    ciudadNota: "For births in India, the gunas do not need the city. Add it to also see the Manglik status. If someone was born outside India, please choose the city.",
    boton: "Match gunas",
    calculando: "Matching the gunas…",
    errores: {
      nombre: "Please write both names.",
      fecha: "Please check both dates of birth.",
      hora: "Please enter the birth time, or tick that you do not know it.",
      lugar: "Please choose the city from the list.",
      edad: "This matching is for people over 18.",
    },
    errorGeneral: "We could not match the gunas right now. Please try again in a moment.",
    privacidad: "For people over 18. We do not keep names or birth dates.",
    ejemplo: "An example",
    ejemploNota: "An invented couple",
    partes: "The eight kootas in simple words",
    rango: "The birth time is not certain, so the score can be anywhere from {min} to {max}.",
    otros: "You share the same nakshatra with different rashis. Some calendars count the 8 Nadi points in that case, so elsewhere you may see {n} gunas.",
    manglikSin: "To see the Manglik status we need the birth time and city of both.",
    manglikBoton: "Check Manglik for free",
    compartir: "Share the picture",
    whatsapp: "Send on WhatsApp",
    preparando: "Preparing the picture…",
    copiado: "Message copied",
    imagenAlt: "Picture with the gunas matched out of 36",
    imagenReto: "How many gunas do you match?",
    mensaje: "We matched {n} gunas out of 36. Check yours for free:",
    otra: "Match another couple",
    cuandoTitulo: "When will I get married?",
    cuandoTexto: "The months ahead that tradition sees as favourable for marriage, from your dasha and the transit of Guru.",
    cuandoBoton: "See my favourable months",
    milanTitulo: "All eight kootas in depth",
    milanTexto: "Sibila reads both charts, explains each koota and gives advice for both of you. {n} credits.",
    milanBoton: "Read the full matching",
    como: {
      titulo: "How are gunas matched?",
      parrafos: [
        "Eight kootas are compared from the rashi and nakshatra of the Moon at each birth: Varna, Vashya, Tara, Yoni, Graha Maitri, Gana, Bhakoot and Nadi. Their points add up to 36.",
        "Tradition considers 18 gunas or more acceptable. It is an old map, not a verdict: a relationship is built with understanding, respect and conversation.",
        "We use the Lahiri ayanamsa. The tables differ slightly between calendars, so you may see a difference of half a guna or one guna elsewhere.",
      ],
    },
  },
  boda: {
    meta: {
      titulo: "When will I get married? Favourable months from your kundli",
      descripcion: "The months tradition sees as favourable for marriage, from your Vimshottari dasha, your seventh house and the transit of Guru, explained by Sibila.",
    },
    seccion: "Marriage",
    titulo: "When will I get married?",
    intro: "Your vivah yog from your date, time and place of birth: the months in the next six years that tradition sees as more favourable for marriage, and why.",
    incluyeTitulo: "In your reading",
    incluye: [
      "Up to three favourable periods, with month and year",
      "The reason for each one: which dasha is running and where Guru is",
      "Your seventh house: the kind of partner and relationship that suits you",
      "How to prepare: family conversations, meetings and decisions",
    ],
    formTitulo: "Enter your birth details",
    nombre: "Your name",
    fecha: "Date of birth",
    boton: "See my favourable months · {n} credits",
    calculando: "Looking at your dasha and transits…",
    nota: "This is a sign from tradition, not a fixed date or a promise. For people over 18.",
    entrar: "Start · {n} credits",
    entrarNota: "You create a free account first, so your reading stays with you. This reading costs {n} credits.",
    ejemplo: "Example: an invented person",
    errorEdad: "This reading is for people over 18.",
    tituloLectura: "Vivah yog of {nombre}",
  },
  vista: {
    titulo: "Months seen as favourable for marriage",
    subtitulo: "In the next six years, in order of date",
    fuerza: { suave: "Soft sign", buena: "Good sign", fuerte: "Strong sign" },
    porque: "Why",
    razones: {
      antar_senor7: "It is the antardasha of {antar}, lord of your seventh house (marriage).",
      antar_en7: "It is the antardasha of {antar}, who sits in your seventh house (marriage).",
      antar_shukra: "It is the antardasha of Shukra, the planet of love and marriage.",
      antar_guru: "It is the antardasha of Guru, linked to family and the blessing of marriage.",
      antar_senor1: "It is the antardasha of {antar}, lord of your own first house: a time for big personal decisions.",
      antar_rahu: "It is the antardasha of Rahu: new people and sudden connections.",
      maha: "The mahadasha of {maha} is also linked to marriage.",
      guru7: "Guru is transiting your seventh house.",
      guru_mira7: "Guru is aspecting your seventh house in transit.",
      guru_luna: "Counting from your Moon, Guru touches the house of marriage.",
      shani7: "Shani is touching the seventh house: a time for serious talks and responsibility.",
      doble: "Guru and Shani touch the seventh house together, which tradition finds special.",
    },
    periodo: "{maha} mahadasha, {antar} antardasha",
    casa7: "Your seventh house (marriage)",
    casa7Texto: "Your seventh house is in {rashi}. Its lord, {senor}, is in house {casa} of your kundli.",
    en7: "Planets in your seventh house: {lista}.",
    vacia7: "There are no planets in your seventh house. This is very common and nothing to worry about.",
    sinHora: "The birth time was not known, so we counted from the Moon. The months are less precise.",
    calma: "These months are signs from an old tradition, not a promise. Good marriages also happen outside them, and the decision is always yours.",
  },
};

const ES: TextosBoda = {
  gunas: {
    meta: {
      titulo: "Los 36 gunas gratis: compatibilidad de pareja de la India",
      descripcion: "El puntaje de pareja de la India con la fecha y la hora de nacimiento de los dos. Gratis y sin crear cuenta, con las ocho partes explicadas.",
    },
    seccion: "Matrimonio",
    titulo: "¿Cuántos gunas suman ustedes dos?",
    intro: "Escribe la fecha y la hora de nacimiento de los dos y mira tu puntaje sobre 36 al instante. Es gratis y no hay que crear cuenta.",
    chico: "Él",
    chica: "Ella",
    nombre: "Nombre",
    fecha: "Fecha de nacimiento",
    ciudad: "Lugar de nacimiento",
    conCiudad: "Agregar también las ciudades",
    ciudadNota: "Para quien nació en la India, los gunas no necesitan la ciudad. Al agregarla sale también si alguno es Manglik. Si alguien nació fuera de la India, elige su ciudad.",
    boton: "Ver nuestros gunas",
    calculando: "Sumando los gunas…",
    errores: {
      nombre: "Escribe los dos nombres.",
      fecha: "Revisa las dos fechas de nacimiento.",
      hora: "Escribe la hora de nacimiento o marca que no la conoces.",
      lugar: "Elige la ciudad en la lista.",
      edad: "Esta lectura es para mayores de 18 años.",
    },
    errorGeneral: "No pudimos sumar los gunas ahora. Intenta otra vez en un momento.",
    privacidad: "Para mayores de 18 años. No guardamos los nombres ni las fechas.",
    ejemplo: "Un ejemplo",
    ejemploNota: "Pareja inventada",
    partes: "Las ocho partes en palabras sencillas",
    rango: "La hora de nacimiento no es segura, así que el puntaje puede ir de {min} a {max}.",
    otros: "Comparten el mismo nakshatra con distinto rashi. Algunos calendarios cuentan en ese caso los 8 puntos de Nadi, así que en otro lugar pueden ver {n} gunas.",
    manglikSin: "Para ver si alguno es Manglik hacen falta la hora y la ciudad de los dos.",
    manglikBoton: "Ver Manglik gratis",
    compartir: "Compartir la imagen",
    whatsapp: "Enviar por WhatsApp",
    preparando: "Preparando la imagen…",
    copiado: "Mensaje copiado",
    imagenAlt: "Imagen con los gunas de la pareja sobre 36",
    imagenReto: "¿Cuántos gunas suman ustedes?",
    mensaje: "Sumamos {n} de 36 gunas. Mira los tuyos gratis:",
    otra: "Probar otra pareja",
    cuandoTitulo: "¿Cuándo me caso?",
    cuandoTexto: "Los meses que la tradición ve favorables para una boda, según tu dasha y el paso de Guru (Júpiter).",
    cuandoBoton: "Ver mis meses favorables",
    milanTitulo: "Las ocho partes a fondo",
    milanTexto: "Sibila lee las dos cartas, explica cada parte y les da consejos a los dos. {n} créditos.",
    milanBoton: "Leer la compatibilidad completa",
    como: {
      titulo: "¿Cómo se suman los gunas?",
      parrafos: [
        "Se comparan ocho partes a partir del rashi y el nakshatra de la Luna de cada uno: Varna, Vashya, Tara, Yoni, Graha Maitri, Gana, Bhakoot y Nadi. Juntas suman 36.",
        "La tradición ve bien 18 gunas o más. Es un mapa antiguo, no un veredicto: la relación la hacen el entendimiento, el respeto y la conversación.",
        "Usamos la ayanamsa Lahiri. Las tablas cambian un poco de un calendario a otro, así que en otro lugar puedes ver medio guna o un guna de diferencia.",
      ],
    },
  },
  boda: {
    meta: {
      titulo: "¿Cuándo me caso? Meses favorables según tu carta védica",
      descripcion: "Los meses que la tradición de la India ve favorables para casarse, según tu Vimshottari dasha, tu casa siete y el paso de Guru, explicados por Sibila.",
    },
    seccion: "Matrimonio",
    titulo: "¿Cuándo me caso?",
    intro: "Tu vivah yog con la fecha, la hora y el lugar de nacimiento: los meses de los próximos seis años que la tradición ve más favorables para una boda, y por qué.",
    incluyeTitulo: "En tu lectura",
    incluye: [
      "Hasta tres momentos favorables, con mes y año",
      "La razón de cada uno: qué dasha corre y dónde está Guru",
      "Tu casa siete: qué pareja y qué relación te sientan bien",
      "Cómo prepararte: conversaciones en familia, encuentros y decisiones",
    ],
    formTitulo: "Escribe tus datos de nacimiento",
    nombre: "Tu nombre",
    fecha: "Fecha de nacimiento",
    boton: "Ver mis meses favorables · {n} créditos",
    calculando: "Mirando tu dasha y los tránsitos…",
    nota: "Es una señal de la tradición, no una fecha segura ni una promesa. Para mayores de 18 años.",
    entrar: "Empezar · {n} créditos",
    entrarNota: "Primero creas una cuenta gratis, para que la lectura quede contigo. Esta lectura cuesta {n} créditos.",
    ejemplo: "Ejemplo: una persona inventada",
    errorEdad: "Esta lectura es para mayores de 18 años.",
    tituloLectura: "Vivah yog de {nombre}",
  },
  vista: {
    titulo: "Meses que la tradición ve favorables para una boda",
    subtitulo: "En los próximos seis años, por orden de fecha",
    fuerza: { suave: "Señal suave", buena: "Señal buena", fuerte: "Señal fuerte" },
    porque: "Por qué",
    razones: {
      antar_senor7: "Corre el antardasha de {antar}, que rige tu casa siete (el matrimonio).",
      antar_en7: "Corre el antardasha de {antar}, que está en tu casa siete (el matrimonio).",
      antar_shukra: "Corre el antardasha de Shukra (Venus), el planeta del amor y el matrimonio.",
      antar_guru: "Corre el antardasha de Guru (Júpiter), ligado a la familia y a la bendición de la boda.",
      antar_senor1: "Corre el antardasha de {antar}, que rige tu casa uno: tiempo de grandes decisiones personales.",
      antar_rahu: "Corre el antardasha de Rahu: gente nueva y vínculos que llegan de pronto.",
      maha: "El mahadasha de {maha} también toca el matrimonio.",
      guru7: "Guru pasa por tu casa siete.",
      guru_mira7: "Guru mira tu casa siete en su paso por el cielo.",
      guru_luna: "Contando desde tu Luna, Guru toca la casa del matrimonio.",
      shani7: "Shani toca la casa siete: tiempo de hablar en serio y comprometerse.",
      doble: "Guru y Shani tocan la casa siete a la vez, algo que la tradición ve especial.",
    },
    periodo: "Mahadasha de {maha}, antardasha de {antar}",
    casa7: "Tu casa siete (el matrimonio)",
    casa7Texto: "Tu casa siete está en {rashi}. Su regente, {senor}, está en la casa {casa} de tu carta.",
    en7: "Planetas en tu casa siete: {lista}.",
    vacia7: "No hay planetas en tu casa siete. Es muy común y no tiene nada de malo.",
    sinHora: "No se conocía la hora de nacimiento, así que se contó desde la Luna. Los meses son menos precisos.",
    calma: "Estos meses son señales de una tradición antigua, no una promesa. También hay buenas bodas fuera de ellos, y la decisión siempre es tuya.",
  },
};

const TEXTOS: Record<IdiomaBoda, TextosBoda> = { hi: HI, en: EN, es: ES };

/** Los demás idiomas ven el inglés: solo pasa al abrir una lectura guardada después de cambiar de idioma. */
export function textosBoda(idioma: Idioma): TextosBoda {
  return TEXTOS[idiomaBoda(idioma) ?? "en"];
}
