import type { MercadoMitades, Relacion } from "./tipos";
import type { ErrorMitad } from "./calculo";

export interface TextosMitades {
  meta: { titulo: string; descripcion: string };
  /** Vista previa del enlace en WhatsApp e Instagram, con {nombre}. */
  og: { titulo: string; descripcion: string; listo: string };
  seccion: string;
  titulo: string;
  intro: string;
  conQuien: string;
  relaciones: Record<Relacion, string>;
  notaEspecial: string;
  tuNombre: string;
  ejemploNombre: string;
  tuFecha: string;
  dia: string;
  mes: string;
  anio: string;
  verMiMitad: string;
  unMomento: string;
  privacidad: string;
  errores: Record<ErrorMitad | "tope" | "general", string>;
  tuMitad: string;
  sinHora: string;
  falta: string;
  faltaTexto: string;
  cerrado: string;
  sellos: [string, string, string];
  whatsapp: string;
  copiar: string;
  copiado: string;
  otraApp: string;
  esperando: string;
  mensajeInvitar: string;
  invitado: { titulo: string; texto: string; boton: string; nota: string };
  soyA: string;
  volver: string;
  juntas: string;
  afinidad: string;
  tendencia: string;
  une: string;
  paciencia: string;
  avisar: string;
  mensajeAvisar: string;
  verMi: string;
  sibila: { titulo: string; texto: string; abrir: string; conCuenta: string; escribiendo: string; error: string; tope: string; topeEnlace: string };
  otra: { titulo: string; texto: string };
  compartirImagen: string;
  imagenPregunta: string;
  quienEres: { titulo: string; otro: string };
  borrar: string;
  borrarSeguro: string;
  siBorrar: string;
  noExiste: { titulo: string; texto: string; boton: string };
  banner: { titulo: string; texto: string; boton: string };
  aviso: string;
}

export const TEXTOS_MITADES: Record<MercadoMitades, TextosMitades> = {
  es: {
    meta: { titulo: "Dos mitades: una lectura para los dos", descripcion: "Abre tu mitad gratis y mándale la otra a tu pareja, a una amistad o a tu familia. La lectura de los dos se abre cuando entra." },
    og: { titulo: "{nombre} te guardó la otra mitad", descripcion: "Es una lectura para los dos. Pon tu nombre y tu fecha, y se abre.", listo: "{nombre}: las dos mitades ya están abiertas" },
    seccion: "Lectura para dos · Gratis",
    titulo: "Dos mitades",
    intro: "Tú abres la tuya ahora. La otra la abre esa persona, y ahí aparece lo que sale de los dos.",
    conQuien: "¿Con quién la quieres abrir?",
    relaciones: { pareja: "Mi pareja", especial: "Alguien que estoy conociendo", amistad: "Una amistad", familia: "Mi familia" },
    notaEspecial: "Esto queda contigo. A la otra persona solo le decimos que es una lectura para los dos.",
    tuNombre: "Tu nombre",
    ejemploNombre: "Laura",
    tuFecha: "Tu fecha de nacimiento",
    dia: "Día", mes: "Mes", anio: "Año",
    verMiMitad: "Abrir mi mitad",
    unMomento: "Un momento…",
    privacidad: "Para mayores de 18 años. No guardamos tu fecha, solo tus signos. Quien tenga el enlace verá tu nombre, tu signo y lo que salga de los dos.",
    errores: { nombre: "Escribe tu nombre.", letras: "Escribe tu nombre con letras.", fecha: "Revisa tu fecha de nacimiento.", edad: "Esta lectura es para mayores de 18 años.", tope: "Por hoy ya abriste muchas. Vuelve mañana.", general: "No se pudo abrir. Intenta otra vez." },
    tuMitad: "Tu mitad, {nombre}",
    sinHora: "La Luna es aproximada: sin la hora puede ser el signo vecino.",
    falta: "Falta la otra mitad",
    faltaTexto: "Mándale el enlace. Pone su nombre y su fecha, y se abre para los dos.",
    cerrado: "Se abre cuando entre",
    sellos: ["Lo que los une", "Dónde tenerse paciencia", "Lo que Sibila les dice a los dos"],
    whatsapp: "Enviar por WhatsApp",
    copiar: "Copiar enlace",
    copiado: "Copiado",
    otraApp: "Otra app",
    esperando: "Cuando entre, lo verás en este mismo enlace. No le escribimos a nadie.",
    mensajeInvitar: "Abrí mi mitad de una lectura para los dos y me falta la tuya. Pones tu nombre y tu fecha, y se abre: {enlace}",
    invitado: { titulo: "{nombre} abrió su mitad y te guardó la otra", texto: "Pon tus datos y se abre lo que sale de los dos. No necesitas cuenta.", boton: "Abrir la otra mitad", nota: "Tú decides si la abres. {nombre} verá tu nombre, tu signo y la lectura de los dos." },
    soyA: "Soy {nombre}, ver mi mitad",
    volver: "No soy {nombre}",
    juntas: "{a} y {b}",
    afinidad: "afinidad",
    tendencia: "Es una tendencia, no una nota. Lo demás lo hacen ustedes.",
    une: "Lo que los une",
    paciencia: "Dónde tenerse paciencia",
    avisar: "Contarle a {nombre}",
    mensajeAvisar: "Ya abrí la otra mitad. Mira lo que salió de los dos: {enlace}",
    verMi: "Tu mitad",
    sibila: { titulo: "Lo que Sibila les dice a los dos", texto: "Un mensaje escrito para ustedes, con lo que se dan, lo que les cuesta y lo que se viene en los próximos meses.", abrir: "Leer el mensaje", conCuenta: "Leerlo gratis con mi cuenta", escribiendo: "Sibila les está escribiendo…", error: "No se pudo escribir. Intenta otra vez.", tope: "Este mes ya abriste 3 mensajes gratis.", topeEnlace: "Ver la compatibilidad completa" },
    otra: { titulo: "¿Y con quién más?", texto: "Tu mitad ya está lista. Elige con quién y manda otro enlace." },
    compartirImagen: "Compartir la imagen",
    imagenPregunta: "¿Y la de ustedes?",
    quienEres: { titulo: "Las dos mitades ya están abiertas. ¿Quién eres?", otro: "Otra persona" },
    borrar: "Borrar esta lectura",
    borrarSeguro: "Se borra para los dos y no se puede recuperar.",
    siBorrar: "Sí, borrarla",
    noExiste: { titulo: "Esta lectura ya no está", texto: "Puede que la hayan borrado o que el enlace esté incompleto.", boton: "Abrir una mía" },
    banner: { titulo: "Una lectura que se abre de a dos", texto: "Tú ves tu mitad ahora. La otra se abre cuando entra esa persona.", boton: "Abrir mi mitad" },
    aviso: "Para conocerse y conversar. No decide por ustedes.",
  },
  ar: {
    meta: { titulo: "نصفان: قراءة لاسمين", descripcion: "نصفك مفتوح الآن مجانًا، والنصف الآخر لشخص قريب منك. تظهر القراءة المشتركة حين يدخل اسمه." },
    og: { titulo: "النصف الآخر من {nombre} بانتظارك", descripcion: "قراءة لاسمين. يكفي اسمك الأول لتُفتح.", listo: "{nombre}: اكتمل النصفان" },
    seccion: "قراءة لشخصين · مجانًا",
    titulo: "نصفان",
    intro: "نصفك يُفتح الآن من حروف اسمك. والنصف الآخر يفتحه الشخص الذي تختاره، فيظهر ما يجمع الاسمين.",
    conQuien: "مع من هذه القراءة؟",
    relaciones: { pareja: "شريك حياتي", especial: "شخص أتعرّف إليه", amistad: "صداقة", familia: "من عائلتي" },
    notaEspecial: "هذا الاختيار يبقى عندك. الطرف الآخر يرى فقط أنها قراءة لاسمين.",
    tuNombre: "اسمك الأول",
    ejemploNombre: "مريم",
    tuFecha: "تاريخ ميلادك",
    dia: "اليوم", mes: "الشهر", anio: "السنة",
    verMiMitad: "فتح نصفي",
    unMomento: "لحظة…",
    privacidad: "لمن أتمّ 18 عامًا. لا نطلب تاريخ ميلادك. كل من لديه الرابط يرى اسمك وعدده وما يجمع الاسمين.",
    errores: { nombre: "نحتاج إلى اسمك أولًا.", letras: "لم نجد في الاسم حروفًا نقرؤها. تكفي كتابته بحروف عربية.", fecha: "تاريخ الميلاد غير صحيح.", edad: "هذه القراءة لمن أتمّ 18 عامًا.", tope: "وصلت إلى حدّ اليوم. الموعد غدًا.", general: "تعذّر الفتح. المحاولة مرة أخرى قد تنجح." },
    tuMitad: "نصفك يا {nombre}",
    sinHora: "",
    falta: "بقي النصف الآخر",
    faltaTexto: "يبقى إرسال الرابط. يكفي الاسم الأول، وتُفتح القراءة للطرفين.",
    cerrado: "يُفتح حين يدخل",
    sellos: ["ما يجمع الاسمين", "أين يلزم الصبر", "رسالة سيبيلا لكما"],
    whatsapp: "إرسال عبر واتساب",
    copiar: "نسخ الرابط",
    copiado: "تم النسخ",
    otraApp: "تطبيق آخر",
    esperando: "حين يدخل الطرف الآخر ستجد النتيجة في الرابط نفسه. نحن لا نراسل أحدًا.",
    mensajeInvitar: "فتحت نصفي من قراءة لاسمينا، وبقي نصفك. يكفي اسمك الأول لتظهر كاملة: {enlace}",
    invitado: { titulo: "نصف {nombre} مفتوح، والنصف الآخر بانتظارك", texto: "يكفي اسمك الأول ليظهر ما يجمع الاسمين. لا حاجة إلى حساب.", boton: "فتح النصف الآخر", nota: "الاختيار لك. سيظهر اسمك وعدده والقراءة المشتركة للطرفين." },
    soyA: "أنا {nombre}، أريد رؤية نصفي",
    volver: "لست {nombre}",
    juntas: "{a} و{b}",
    afinidad: "",
    tendencia: "هذه قراءة في الطباع من تراث الحروف، وليست حكمًا على العلاقة.",
    une: "ما يجمع الاسمين",
    paciencia: "أين يلزم الصبر",
    avisar: "إخبار {nombre}",
    mensajeAvisar: "فتحت النصف الآخر. هذا ما ظهر لاسمينا: {enlace}",
    verMi: "نصفك",
    sibila: { titulo: "رسالة سيبيلا لكما", texto: "رسالة مكتوبة لاسميكما: ما يعطيه كل منكما، وما يحتاج إلى صبر، وفكرة للأيام القادمة.", abrir: "قراءة الرسالة", conCuenta: "قراءتها مجانًا بحسابي", escribiendo: "سيبيلا تكتب لكما…", error: "تعذّرت الكتابة. المحاولة مرة أخرى قد تنجح.", tope: "فُتحت 3 رسائل مجانية هذا الشهر.", topeEnlace: "قراءة الاسم الكاملة" },
    otra: { titulo: "ومع من أيضًا؟", texto: "نصفك جاهز. يبقى اختيار الشخص وإرسال رابط جديد." },
    compartirImagen: "مشاركة الصورة",
    imagenPregunta: "وماذا عن اسميكما؟",
    quienEres: { titulo: "اكتمل النصفان. من أنت؟", otro: "شخص آخر" },
    borrar: "حذف هذه القراءة",
    borrarSeguro: "ستُحذف للطرفين ولا يمكن استعادتها.",
    siBorrar: "نعم، حذفها",
    noExiste: { titulo: "هذه القراءة لم تعد موجودة", texto: "ربما حُذفت، أو أن الرابط غير مكتمل.", boton: "فتح قراءة جديدة" },
    banner: { titulo: "قراءة لا تكتمل إلا باسمين", texto: "نصفك يُفتح الآن، والنصف الآخر حين يدخل الشخص الذي تختاره.", boton: "فتح نصفي" },
    aviso: "من تراث الحروف، للتأمل والحديث. القرار دائمًا لكما.",
  },
  tr: {
    meta: { titulo: "İki yarım: ikinize bir fal", descripcion: "Kendi yarını ücretsiz aç, öbürünü sevgiline, arkadaşına ya da ailene gönder. O girince ikinizin falı açılır." },
    og: { titulo: "{nombre} öbür yarıyı sana ayırdı", descripcion: "İkiniz için bir fal. Adını ve doğum tarihini yaz, açılsın.", listo: "{nombre}: iki yarım da açıldı" },
    seccion: "İki kişilik fal · Ücretsiz",
    titulo: "İki yarım",
    intro: "Sen kendi yarını şimdi açıyorsun. Öbürünü o kişi açıyor ve ikinizden ne çıktığı görünüyor.",
    conQuien: "Kiminle açmak istersin?",
    relaciones: { pareja: "Sevgilim ya da eşim", especial: "Yeni tanıdığım biri", amistad: "Bir arkadaşım", familia: "Ailemden biri" },
    notaEspecial: "Bu sende kalır. Karşı tarafa yalnızca ikiniz için bir fal olduğunu söylüyoruz.",
    tuNombre: "Adın",
    ejemploNombre: "Elif",
    tuFecha: "Doğum tarihin",
    dia: "Gün", mes: "Ay", anio: "Yıl",
    verMiMitad: "Yarımı aç",
    unMomento: "Bir dakika…",
    privacidad: "18 yaşından büyükler için. Doğum tarihini saklamıyoruz, yalnızca burçlarını. Bağlantıya sahip olan adını, burcunu ve ikinizin sonucunu görür.",
    errores: { nombre: "Adını yaz.", letras: "Adını harflerle yaz.", fecha: "Doğum tarihini kontrol et.", edad: "Bu fal 18 yaşından büyükler için.", tope: "Bugünlük bu kadar. Yarın yine gel.", general: "Açılamadı. Bir daha dene." },
    tuMitad: "Senin yarın, {nombre}",
    sinHora: "Ay yaklaşıktır: doğum saati olmadan komşu burç olabilir.",
    falta: "Öbür yarı eksik",
    faltaTexto: "Bağlantıyı gönder. Adını ve doğum tarihini yazınca ikinize de açılır.",
    cerrado: "O girince açılır",
    sellos: ["Sizi birleştiren", "Sabır isteyen yer", "Sibila'nın ikinize söylediği"],
    whatsapp: "WhatsApp'tan gönder",
    copiar: "Bağlantıyı kopyala",
    copiado: "Kopyalandı",
    otraApp: "Başka uygulama",
    esperando: "O girince sonucu bu bağlantıda göreceksin. Biz kimseye yazmıyoruz.",
    mensajeInvitar: "İkimiz için bir falın kendi yarısını açtım, seninki eksik. Adını ve doğum tarihini yazınca açılıyor: {enlace}",
    invitado: { titulo: "{nombre} kendi yarısını açtı, öbürünü sana ayırdı", texto: "Bilgilerini yaz, ikinizden ne çıktığı açılsın. Hesap gerekmiyor.", boton: "Öbür yarıyı aç", nota: "Açıp açmamak sana kalmış. {nombre} adını, burcunu ve ikinizin falını görecek." },
    soyA: "Ben {nombre}, yarımı göster",
    volver: "Ben {nombre} değilim",
    juntas: "{a} ve {b}",
    afinidad: "uyum",
    tendencia: "Bu bir eğilim, not değil. Gerisi size kalmış.",
    une: "Sizi birleştiren",
    paciencia: "Sabır isteyen yer",
    avisar: "{nombre} de görsün",
    mensajeAvisar: "Öbür yarıyı açtım. Bak ikimizden ne çıktı: {enlace}",
    verMi: "Senin yarın",
    sibila: { titulo: "Sibila'nın ikinize söylediği", texto: "Size yazılmış bir mesaj: birbirinize ne verdiğiniz, neyin zorladığı ve önünüzdeki ayların havası.", abrir: "Mesajı oku", conCuenta: "Hesabımla ücretsiz oku", escribiendo: "Sibila size yazıyor…", error: "Yazılamadı. Bir daha dene.", tope: "Bu ay 3 ücretsiz mesaj açtın.", topeEnlace: "Tam uyum falına bak" },
    otra: { titulo: "Başka kiminle?", texto: "Senin yarın hazır. Kiminle olduğunu seç, yeni bağlantı gönder." },
    compartirImagen: "Görseli paylaş",
    imagenPregunta: "Ya sizinki?",
    quienEres: { titulo: "İki yarım da açıldı. Sen kimsin?", otro: "Başka biri" },
    borrar: "Bu falı sil",
    borrarSeguro: "İkiniz için de silinir ve geri getirilemez.",
    siBorrar: "Evet, sil",
    noExiste: { titulo: "Bu fal artık yok", texto: "Silinmiş ya da bağlantı eksik kopyalanmış olabilir.", boton: "Kendiminkini aç" },
    banner: { titulo: "İki kişiyle açılan fal", texto: "Kendi yarını şimdi görürsün. Öbürü, o kişi girince açılır.", boton: "Yarımı aç" },
    aviso: "Birbirinizi tanımak ve konuşmak için. Kararı siz verirsiniz.",
  },
  hi: {
    meta: { titulo: "दो हिस्से: दोनों के लिए एक रीडिंग", descripcion: "अपना हिस्सा मुफ़्त खोलें और दूसरा अपने साथी, दोस्त या परिवार को भेजें। उनके आते ही दोनों की रीडिंग खुलती है।" },
    og: { titulo: "{nombre} ने दूसरा हिस्सा आपके लिए रखा है", descripcion: "दोनों के लिए एक रीडिंग। नाम और जन्मतिथि लिखें, और यह खुल जाएगी।", listo: "{nombre}: दोनों हिस्से खुल गए" },
    seccion: "दो लोगों की रीडिंग · मुफ़्त",
    titulo: "दो हिस्से",
    intro: "आपका हिस्सा अभी खुलता है। दूसरा वह व्यक्ति खोलता है, और तब दिखता है कि दोनों के अंक साथ में क्या कहते हैं।",
    conQuien: "किसके साथ खोलना है?",
    relaciones: { pareja: "मेरे साथी", especial: "जिनसे पहचान बढ़ रही है", amistad: "दोस्त", familia: "परिवार से कोई" },
    notaEspecial: "यह बात आपके पास ही रहती है। सामने वाले को बस इतना दिखता है कि यह दोनों की रीडिंग है।",
    tuNombre: "आपका नाम",
    ejemploNombre: "प्रिया",
    tuFecha: "आपकी जन्मतिथि",
    dia: "दिन", mes: "महीना", anio: "साल",
    verMiMitad: "मेरा हिस्सा खोलें",
    unMomento: "एक पल…",
    privacidad: "18 साल से ऊपर के लोगों के लिए। हम जन्मतिथि नहीं रखते, सिर्फ़ आपके अंक। जिसके पास लिंक होगा, वह आपका नाम, अंक और दोनों की रीडिंग देख सकेगा।",
    errores: { nombre: "अपना नाम लिखें।", letras: "नाम अक्षरों में लिखें।", fecha: "जन्मतिथि एक बार जाँच लें।", edad: "यह रीडिंग 18 साल से ऊपर के लोगों के लिए है।", tope: "आज के लिए इतना ही। कल फिर आइए।", general: "नहीं खुल पाया। फिर से कोशिश करें।" },
    tuMitad: "आपका हिस्सा, {nombre}",
    sinHora: "",
    falta: "दूसरा हिस्सा बाक़ी है",
    faltaTexto: "लिंक भेजें। नाम और जन्मतिथि लिखते ही यह दोनों के लिए खुल जाएगा।",
    cerrado: "उनके आने पर खुलेगा",
    sellos: ["जो आप दोनों को जोड़ता है", "जहाँ थोड़ा धीरज चाहिए", "दोनों के लिए सिबिला की बात"],
    whatsapp: "WhatsApp पर भेजें",
    copiar: "लिंक कॉपी करें",
    copiado: "कॉपी हो गया",
    otraApp: "दूसरा ऐप",
    esperando: "उनके आने पर नतीजा इसी लिंक पर दिखेगा। हम किसी को संदेश नहीं भेजते।",
    mensajeInvitar: "हम दोनों की एक रीडिंग में मेरा हिस्सा खुल गया है, आपका बाक़ी है। नाम और जन्मतिथि लिखते ही खुल जाएगी: {enlace}",
    invitado: { titulo: "{nombre} का हिस्सा खुल चुका है, दूसरा आपके लिए है", texto: "अपनी जानकारी लिखें और देखें कि दोनों के अंक साथ में क्या कहते हैं। खाते की ज़रूरत नहीं।", boton: "दूसरा हिस्सा खोलें", nota: "खोलना या न खोलना आपकी मर्ज़ी है। {nombre} को आपका नाम, अंक और दोनों की रीडिंग दिखेगी।" },
    soyA: "मैं {nombre} हूँ, मेरा हिस्सा दिखाएँ",
    volver: "मैं {nombre} नहीं हूँ",
    juntas: "{a} और {b}",
    afinidad: "",
    tendencia: "यह एक झुकाव है, फ़ैसला नहीं। बाक़ी आप दोनों के हाथ में है।",
    une: "जो आप दोनों को जोड़ता है",
    paciencia: "जहाँ थोड़ा धीरज चाहिए",
    avisar: "{nombre} को बताएँ",
    mensajeAvisar: "दूसरा हिस्सा खुल गया। देखिए हम दोनों का क्या निकला: {enlace}",
    verMi: "आपका हिस्सा",
    sibila: { titulo: "दोनों के लिए सिबिला की बात", texto: "आप दोनों के लिए लिखा एक संदेश: एक-दूसरे को क्या मिलता है, कहाँ मेहनत लगती है और आने वाले महीनों का रुख़।", abrir: "संदेश पढ़ें", conCuenta: "अपने खाते से मुफ़्त पढ़ें", escribiendo: "सिबिला आप दोनों के लिए लिख रही है…", error: "नहीं लिखा जा सका। फिर से कोशिश करें।", tope: "इस महीने के 3 मुफ़्त संदेश खुल चुके हैं।", topeEnlace: "पूरी अनुकूलता रीडिंग देखें" },
    otra: { titulo: "और किसके साथ?", texto: "आपका हिस्सा तैयार है। रिश्ता चुनें और नया लिंक भेजें।" },
    compartirImagen: "तस्वीर साझा करें",
    imagenPregunta: "और आप दोनों का?",
    quienEres: { titulo: "दोनों हिस्से खुल चुके हैं। आप कौन हैं?", otro: "कोई और" },
    borrar: "यह रीडिंग मिटाएँ",
    borrarSeguro: "यह दोनों के लिए मिट जाएगी और वापस नहीं आएगी।",
    siBorrar: "हाँ, मिटाएँ",
    noExiste: { titulo: "यह रीडिंग अब नहीं है", texto: "शायद मिटा दी गई, या लिंक अधूरा है।", boton: "अपनी रीडिंग खोलें" },
    banner: { titulo: "दो लोगों से खुलने वाली रीडिंग", texto: "आपका हिस्सा अभी दिखता है। दूसरा उनके आने पर खुलता है।", boton: "मेरा हिस्सा खोलें" },
    aviso: "एक-दूसरे को जानने और बात करने के लिए। फ़ैसला हमेशा आपका है।",
  },
};
