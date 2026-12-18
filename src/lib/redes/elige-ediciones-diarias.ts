import type { EdicionElige } from "./elige-carta-comentarios";

/**
 * Ediciones de «Elige una carta con Sibila», el video diario automático (sibila-diario.tsx): una por día, en rueda,
 * sin repetir hasta dar la vuelta. Cada título va en el video y en el texto del post, y con él elige-carta-comentarios
 * reconoce la edición y responde la carta elegida. Ningún título empieza como uno de las ediciones fijas («Amor»,
 * «Dinero y trabajo», «Un deseo»…), porque la búsqueda es por inclusión. Mensajes para reflexionar, nunca promesas.
 */
export const EDICIONES_DIARIAS: EdicionElige[] = [
  {
    id: "d-semana",
    titulo: { es: "Elige una carta · Tu semana", ar: "اختر ورقة · أسبوعك", hi: "एक कार्ड चुनें · आपका हफ़्ता", en: "Pick a card · Your week", tr: "Bir kart seç · Haftan" },
    cartas: ["el-mago", "la-rueda-de-la-fortuna", "el-mundo"],
    mensajes: [
      { es: "Esta semana tienes más recursos de los que crees: usa el primero que tengas a mano.", ar: "لديك هذا الأسبوع موارد أكثر مما تظن: ابدأ بأول ما في يدك.", hi: "इस हफ़्ते आपके पास सोच से ज़्यादा साधन हैं: जो सबसे पहले हाथ में है, उसी से शुरू कीजिए।", en: "This week you have more resources than you think: use the first one at hand.", tr: "Bu hafta sandığından fazla imkânın var: elindeki ilk şeyle başla." },
      { es: "Algo se mueve a tu favor: no lo frenes por miedo a que cambie lo conocido.", ar: "شيء يتحرّك لصالحك: لا توقفه خوفًا من تغيّر المألوف.", hi: "कुछ आपके पक्ष में घूम रहा है: जाने-पहचाने के बदलने के डर से उसे मत रोकिए।", en: "Something is turning in your favor: don't stop it out of fear of change.", tr: "Bir şey lehine dönüyor: alıştığın şeyin değişmesinden korkup onu durdurma." },
      { es: "Cierras un ciclo: date permiso de celebrar lo que ya lograste antes de empezar lo nuevo.", ar: "تُغلق دائرة: اسمح لنفسك بالاحتفال بما أنجزته قبل أن تبدأ الجديد.", hi: "एक चक्र पूरा हो रहा है: नया शुरू करने से पहले जो पाया है, उसका जश्न मनाइए।", en: "You're closing a cycle: let yourself celebrate what you achieved before starting anew.", tr: "Bir döngüyü kapatıyorsun: yeniye başlamadan önce başardıklarını kutlamaya izin ver." },
    ],
  },
  {
    id: "d-decision",
    titulo: { es: "Elige una carta · Esa decisión", ar: "اختر ورقة · ذلك القرار", hi: "एक कार्ड चुनें · वह फ़ैसला", en: "Pick a card · That decision", tr: "Bir kart seç · O karar" },
    cartas: ["el-carro", "la-justicia", "los-enamorados"],
    mensajes: [
      { es: "Ya sabes hacia dónde ir: lo que falta es soltar el freno y avanzar con decisión.", ar: "تعرف إلى أين تتجه: ما ينقصك هو أن تُفلت المكابح وتتقدّم بعزم.", hi: "आप जानते हैं किधर जाना है: बस ब्रेक छोड़कर दृढ़ता से आगे बढ़ना है।", en: "You already know where to go: what's missing is to release the brake and move.", tr: "Nereye gideceğini biliyorsun: eksik olan, freni bırakıp kararlılıkla ilerlemek." },
      { es: "Pon los hechos sobre la mesa: la respuesta justa aparece cuando miras sin prisa.", ar: "ضع الوقائع على الطاولة: الجواب العادل يظهر حين تنظر بلا عجلة.", hi: "तथ्यों को सामने रखिए: बिना जल्दबाज़ी के देखेंगे तो सही जवाब दिखेगा।", en: "Put the facts on the table: the fair answer shows up when you look without rush.", tr: "Gerçekleri masaya koy: adil cevap, acele etmeden baktığında ortaya çıkar." },
      { es: "Elige lo que te deja en paz, no lo que te deja bien con los demás.", ar: "اختر ما يمنحك السلام، لا ما يُرضي الآخرين عنك.", hi: "वह चुनिए जो आपको शांति दे, न कि वह जो दूसरों को अच्छा लगे।", en: "Choose what leaves you at peace, not what keeps others pleased.", tr: "Başkalarını memnun edeni değil, seni huzurlu bırakanı seç." },
    ],
  },
  {
    id: "d-energia",
    titulo: { es: "Elige una carta · Tu energía", ar: "اختر ورقة · طاقتك", hi: "एक कार्ड चुनें · आपकी ऊर्जा", en: "Pick a card · Your energy", tr: "Bir kart seç · Enerjin" },
    cartas: ["la-fuerza", "la-templanza", "la-estrella"],
    mensajes: [
      { es: "Tu fuerza hoy es la calma: con suavidad logras más que empujando.", ar: "قوتك اليوم في الهدوء: باللين تنجز أكثر من الدفع.", hi: "आज आपकी ताक़त शांति है: नरमी से आप धक्का देने से ज़्यादा पाएँगे।", en: "Your strength today is calm: gentleness gets you further than pushing.", tr: "Bugün gücün sakinlikte: zorlamaktan çok yumuşaklıkla ilerlersin." },
      { es: "Busca el punto medio: ni darlo todo ni guardarlo todo; equilibra y vuelve a ti.", ar: "ابحث عن الوسط: لا تعطِ كل شيء ولا تحتفظ بكل شيء؛ وازن وعُد إلى نفسك.", hi: "बीच का रास्ता खोजिए: न सब दे दीजिए, न सब रोक लीजिए; संतुलन बनाइए।", en: "Find the middle: don't give it all, don't hold it all; balance and come back to you.", tr: "Ortayı bul: ne hepsini ver ne hepsini sakla; dengele ve kendine dön." },
      { es: "Se renueva tu esperanza: date un rato hoy para algo que te devuelva la luz.", ar: "يتجدّد أملك: خصّص اليوم وقتًا لشيء يعيد إليك النور.", hi: "आपकी उम्मीद नई हो रही है: आज कुछ समय ऐसी चीज़ को दीजिए जो रोशनी लौटाए।", en: "Your hope is renewing: give yourself time today for something that brings back your light.", tr: "Umudun tazeleniyor: bugün sana ışığını geri veren bir şeye zaman ayır." },
    ],
  },
  {
    id: "d-mente",
    titulo: { es: "Elige una carta · Alguien en tu mente", ar: "اختر ورقة · شخص في بالك", hi: "एक कार्ड चुनें · मन में कोई", en: "Pick a card · Someone on your mind", tr: "Bir kart seç · Aklındaki biri" },
    cartas: ["la-sacerdotisa", "el-colgado", "el-sol"],
    mensajes: [
      { es: "Tu intuición ya te dijo algo de esa persona: confía en lo que sentiste primero.", ar: "حدسك قال لك شيئًا عن هذا الشخص: ثق بما شعرت به أولًا.", hi: "आपकी अंतरात्मा उस व्यक्ति के बारे में कुछ कह चुकी है: पहली भावना पर भरोसा कीजिए।", en: "Your intuition already told you something about this person: trust what you felt first.", tr: "Sezgin o kişi hakkında sana bir şey söyledi bile: ilk hissettiğine güven." },
      { es: "Mira la situación desde su lado por un momento: ahí está la pieza que faltaba.", ar: "انظر إلى الموقف من جهته للحظة: هناك القطعة الناقصة.", hi: "एक पल के लिए स्थिति को उनकी ओर से देखिए: वहीं गायब टुकड़ा है।", en: "Look at it from their side for a moment: that's where the missing piece is.", tr: "Bir an durumu onun tarafından gör: eksik parça orada." },
      { es: "Lo que hay entre ustedes pide claridad y luz: una conversación sincera lo ilumina.", ar: "ما بينكما يحتاج إلى وضوح ونور: حديث صادق يضيئه.", hi: "आपके बीच जो है, उसे साफ़गोई चाहिए: एक सच्ची बातचीत उसे रोशन करेगी।", en: "What's between you asks for clarity: an honest conversation lights it up.", tr: "Aranızdaki şey netlik istiyor: içten bir konuşma onu aydınlatır." },
    ],
  },
  {
    id: "d-proteccion",
    titulo: { es: "Elige una carta · Protección", ar: "اختر ورقة · الحماية", hi: "एक कार्ड चुनें · सुरक्षा", en: "Pick a card · Protection", tr: "Bir kart seç · Koruma" },
    cartas: ["el-ermitano", "la-luna", "el-sumo-sacerdote"],
    mensajes: [
      { es: "Protégete con límites: no todo el mundo necesita saber lo que estás construyendo.", ar: "احمِ نفسك بالحدود: ليس على الجميع أن يعرفوا ما تبنيه.", hi: "सीमाओं से अपनी रक्षा कीजिए: हर किसी को नहीं जानना कि आप क्या बना रहे हैं।", en: "Protect yourself with boundaries: not everyone needs to know what you're building.", tr: "Kendini sınırlarla koru: herkesin ne inşa ettiğini bilmesi gerekmiyor." },
      { es: "No todo es lo que parece: espera a ver más claro antes de confiar del todo.", ar: "ليس كل شيء كما يبدو: انتظر حتى ترى بوضوح قبل أن تثق تمامًا.", hi: "सब कुछ वैसा नहीं जैसा दिखता है: पूरा भरोसा करने से पहले साफ़ दिखने का इंतज़ार कीजिए।", en: "Not everything is as it seems: wait until you see clearly before trusting fully.", tr: "Her şey göründüğü gibi değil: tamamen güvenmeden önce netleşmesini bekle." },
      { es: "Apóyate en lo que te enseñaron tus mayores: esa sabiduría te cuida hoy.", ar: "استند إلى ما علّمك إياه كبارك: تلك الحكمة تحميك اليوم.", hi: "अपने बड़ों की सीख पर टिकिए: वह समझ आज आपकी रक्षा करती है।", en: "Lean on what your elders taught you: that wisdom looks after you today.", tr: "Büyüklerinin sana öğrettiklerine dayan: o bilgelik bugün seni korur." },
    ],
  },
  {
    id: "d-suerte",
    titulo: { es: "Elige una carta · Tu suerte", ar: "اختر ورقة · حظك", hi: "एक कार्ड चुनें · आपकी क़िस्मत", en: "Pick a card · Your luck", tr: "Bir kart seç · Şansın" },
    cartas: ["la-rueda-de-la-fortuna", "el-sol", "la-emperatriz"],
    mensajes: [
      { es: "La suerte gira cuando te mueves: di sí a la invitación que no esperabas.", ar: "الحظ يدور حين تتحرّك: قل نعم للدعوة التي لم تتوقعها.", hi: "क़िस्मत तब घूमती है जब आप चलते हैं: उस न्योते को हाँ कहिए जिसकी उम्मीद नहीं थी।", en: "Luck turns when you move: say yes to the invitation you didn't expect.", tr: "Şans sen hareket edince döner: beklemediğin davete evet de." },
      { es: "Tu luz atrae: muéstrate como eres y deja que lo bueno te encuentre.", ar: "نورك يجذب: أظهر كما أنت ودع الخير يجدك.", hi: "आपकी रोशनी खींचती है: जैसे हैं वैसे दिखिए और अच्छाई को आपको ढूँढने दीजिए।", en: "Your light attracts: show up as you are and let the good find you.", tr: "Işığın çekiyor: olduğun gibi görün ve iyiliğin seni bulmasına izin ver." },
      { es: "Lo que siembras con cariño florece: cuida un proyecto pequeño, va a crecer.", ar: "ما تزرعه بمحبة يُزهر: اعتنِ بمشروع صغير، سيكبر.", hi: "जो प्यार से बोते हैं, वह खिलता है: एक छोटे काम की देखभाल कीजिए, वह बढ़ेगा।", en: "What you plant with care blooms: tend a small project, it will grow.", tr: "Sevgiyle ektiğin çiçek açar: küçük bir işe özen göster, büyüyecek." },
    ],
  },
  {
    id: "d-sanar",
    titulo: { es: "Elige una carta · Lo que tu corazón sana", ar: "اختر ورقة · ما يشفيه قلبك", hi: "एक कार्ड चुनें · जो दिल भर रहा है", en: "Pick a card · What your heart is healing", tr: "Bir kart seç · Kalbinin iyileştirdiği" },
    cartas: ["la-templanza", "la-estrella", "el-juicio"],
    mensajes: [
      { es: "Vas sanando a tu ritmo: no te compares, cada paso pequeño cuenta.", ar: "أنت تُشفى على إيقاعك: لا تقارن نفسك، كل خطوة صغيرة تُحسب.", hi: "आप अपनी गति से भर रहे हैं: तुलना मत कीजिए, हर छोटा क़दम मायने रखता है।", en: "You're healing at your own pace: don't compare, every small step counts.", tr: "Kendi hızında iyileşiyorsun: kıyaslama, her küçük adım önemli." },
      { es: "Después de la herida viene la calma: permítete creer de nuevo en algo bueno.", ar: "بعد الجرح يأتي الهدوء: اسمح لنفسك أن تؤمن من جديد بشيء جميل.", hi: "घाव के बाद शांति आती है: फिर से किसी अच्छी चीज़ पर भरोसा करने दीजिए।", en: "After the wound comes calm: let yourself believe in something good again.", tr: "Yaradan sonra sükûnet gelir: yeniden iyi bir şeye inanmana izin ver." },
      { es: "Es momento de perdonarte: lo que aprendiste ya te está cambiando.", ar: "حان وقت أن تسامح نفسك: ما تعلّمته يغيّرك الآن.", hi: "ख़ुद को माफ़ करने का समय है: जो सीखा है, वह आपको बदल रहा है।", en: "It's time to forgive yourself: what you learned is already changing you.", tr: "Kendini affetme zamanı: öğrendiklerin seni zaten değiştiriyor." },
    ],
  },
  {
    id: "d-camino",
    titulo: { es: "Elige una carta · Tu camino", ar: "اختر ورقة · طريقك", hi: "एक कार्ड चुनें · आपकी राह", en: "Pick a card · Your path", tr: "Bir kart seç · Yolun" },
    cartas: ["el-loco", "el-ermitano", "el-carro"],
    mensajes: [
      { es: "Un comienzo te llama: da el primer paso aunque no veas todo el camino.", ar: "بداية تناديك: خطُ الخطوة الأولى ولو لم ترَ الطريق كله.", hi: "एक शुरुआत आपको बुला रही है: पूरा रास्ता न दिखे, तब भी पहला क़दम रखिए।", en: "A beginning is calling: take the first step even if you can't see the whole path.", tr: "Bir başlangıç seni çağırıyor: yolun tamamını görmesen de ilk adımı at." },
      { es: "Detente y escucha: la dirección correcta llega en el silencio, no en el ruido.", ar: "توقّف وأصغِ: الاتجاه الصحيح يأتي في الصمت لا في الضجيج.", hi: "रुकिए और सुनिए: सही दिशा शोर में नहीं, ख़ामोशी में मिलती है।", en: "Stop and listen: the right direction comes in silence, not in noise.", tr: "Dur ve dinle: doğru yön gürültüde değil, sessizlikte gelir." },
      { es: "Tienes el impulso: enfoca tu energía en una sola meta y vas a llegar.", ar: "لديك الاندفاع: ركّز طاقتك على هدف واحد وستصل.", hi: "जोश आपके पास है: अपनी ऊर्जा एक लक्ष्य पर लगाइए, आप पहुँचेंगे।", en: "You have the momentum: focus your energy on one goal and you'll get there.", tr: "İvme sende: enerjini tek bir hedefe odakla, varacaksın." },
    ],
  },
  {
    id: "d-secreto",
    titulo: { es: "Elige una carta · Lo que no te dicen", ar: "اختر ورقة · ما لا يُقال لك", hi: "एक कार्ड चुनें · जो आपसे नहीं कहा गया", en: "Pick a card · What they don't tell you", tr: "Bir kart seç · Sana söylenmeyen" },
    cartas: ["la-luna", "la-sacerdotisa", "la-torre"],
    mensajes: [
      { es: "Hay algo sin decir alrededor tuyo: observa los gestos más que las palabras.", ar: "هناك شيء لم يُقَل حولك: راقب الإشارات أكثر من الكلمات.", hi: "आपके आसपास कुछ अनकहा है: शब्दों से ज़्यादा इशारों को देखिए।", en: "Something unsaid is around you: watch gestures more than words.", tr: "Etrafında söylenmemiş bir şey var: kelimelerden çok jestlere bak." },
      { es: "Tú ya lo intuyes: date permiso de creer lo que sabes por dentro.", ar: "أنت تحدس ذلك بالفعل: اسمح لنفسك أن تصدّق ما تعرفه في داخلك.", hi: "आपको पहले से आभास है: जो भीतर से जानते हैं, उस पर यक़ीन कीजिए।", en: "You already sense it: allow yourself to believe what you know inside.", tr: "Zaten seziyorsun: içten bildiğine inanmana izin ver." },
      { es: "Una verdad sale a la luz y despeja el camino: lo que cae deja espacio para lo nuevo.", ar: "حقيقة تظهر وتفتح الطريق: ما يسقط يترك مكانًا للجديد.", hi: "एक सच सामने आकर रास्ता साफ़ करेगा: जो गिरता है, वह नए के लिए जगह छोड़ता है।", en: "A truth comes out and clears the way: what falls makes room for the new.", tr: "Bir gerçek ortaya çıkıp yolu açar: düşen şey yeniye yer bırakır." },
    ],
  },
  {
    id: "d-hogar",
    titulo: { es: "Elige una carta · Tu hogar", ar: "اختر ورقة · بيتك", hi: "एक कार्ड चुनें · आपका घर", en: "Pick a card · Your home", tr: "Bir kart seç · Yuvan" },
    cartas: ["la-emperatriz", "el-emperador", "el-sol"],
    mensajes: [
      { es: "Tu casa pide ternura: un detalle pequeño cambia el ambiente de todos.", ar: "بيتك يحتاج إلى حنان: لفتة صغيرة تغيّر جو الجميع.", hi: "आपके घर को स्नेह चाहिए: एक छोटी-सी बात सबका माहौल बदल देती है।", en: "Your home asks for tenderness: a small gesture changes everyone's mood.", tr: "Evin şefkat istiyor: küçük bir jest herkesin havasını değiştirir." },
      { es: "Pon orden en lo que se acumuló: con estructura, en casa vuelve la tranquilidad.", ar: "رتّب ما تراكم: مع النظام تعود الطمأنينة إلى البيت.", hi: "जो जमा हो गया है, उसे व्यवस्थित कीजिए: व्यवस्था से घर में सुकून लौटता है।", en: "Put order to what piled up: with structure, peace comes back home.", tr: "Biriken şeyleri düzene koy: düzenle birlikte evde huzur geri gelir." },
      { es: "Se vienen días de alegría compartida: abre tu puerta, la reunión hace bien.", ar: "أيام فرح مشترك قادمة: افتح بابك، فاللقاء يفيد.", hi: "साथ की ख़ुशी के दिन आ रहे हैं: अपना दरवाज़ा खोलिए, मिलना-जुलना अच्छा है।", en: "Days of shared joy are coming: open your door, gathering does good.", tr: "Paylaşılan neşe günleri geliyor: kapını aç, bir araya gelmek iyi gelir." },
    ],
  },
  {
    id: "d-abundancia",
    titulo: { es: "Elige una carta · Abundancia", ar: "اختر ورقة · الوفرة", hi: "एक कार्ड चुनें · समृद्धि", en: "Pick a card · Abundance", tr: "Bir kart seç · Bolluk" },
    cartas: ["el-mago", "la-emperatriz", "el-mundo"],
    mensajes: [
      { es: "La abundancia empieza con una acción concreta: hoy da un paso práctico.", ar: "الوفرة تبدأ بفعل ملموس: خطُ اليوم خطوة عملية.", hi: "समृद्धि एक ठोस काम से शुरू होती है: आज एक व्यावहारिक क़दम उठाइए।", en: "Abundance starts with a concrete action: take one practical step today.", tr: "Bolluk somut bir adımla başlar: bugün pratik bir adım at." },
      { es: "Agradece lo que ya tienes: desde la gratitud ves oportunidades que antes no veías.", ar: "اشكر ما لديك: من الامتنان ترى فرصًا لم ترها من قبل.", hi: "जो है उसके लिए आभार मानिए: कृतज्ञता से वे अवसर दिखते हैं जो पहले नहीं दिखे।", en: "Be thankful for what you have: from gratitude you see chances you missed before.", tr: "Sahip olduklarına şükret: şükürle daha önce görmediğin fırsatları görürsün." },
      { es: "Un esfuerzo largo da frutos: reconoce todo lo que llegaste a construir.", ar: "جهد طويل يؤتي ثماره: اعترف بكل ما بنيته.", hi: "लंबी मेहनत फल दे रही है: जो कुछ आपने बनाया है, उसे पहचानिए।", en: "A long effort is bearing fruit: recognize everything you've built.", tr: "Uzun bir emek meyvesini veriyor: inşa ettiğin her şeyi takdir et." },
    ],
  },
  {
    id: "d-regalo",
    titulo: { es: "Elige una carta · Un regalo del universo", ar: "اختر ورقة · هدية من الكون", hi: "एक कार्ड चुनें · ब्रह्मांड का तोहफ़ा", en: "Pick a card · A gift from the universe", tr: "Bir kart seç · Evrenden bir hediye" },
    cartas: ["la-estrella", "el-sol", "la-rueda-de-la-fortuna"],
    mensajes: [
      { es: "Tu regalo es la inspiración: anota la idea que te llegue hoy, vale oro.", ar: "هديتك هي الإلهام: دوّن الفكرة التي تأتيك اليوم، فهي ثمينة.", hi: "आपका तोहफ़ा प्रेरणा है: आज जो विचार आए, उसे लिख लीजिए, वह क़ीमती है।", en: "Your gift is inspiration: write down the idea that comes today, it's precious.", tr: "Hediyen ilham: bugün aklına gelen fikri yaz, çok değerli." },
      { es: "Tu regalo es la alegría: alguien te va a recordar lo mucho que vales.", ar: "هديتك هي الفرح: سيذكّرك أحدهم بقيمتك الكبيرة.", hi: "आपका तोहफ़ा ख़ुशी है: कोई आपको याद दिलाएगा कि आप कितने ख़ास हैं।", en: "Your gift is joy: someone will remind you how much you're worth.", tr: "Hediyen neşe: biri sana ne kadar değerli olduğunu hatırlatacak." },
      { es: "Tu regalo es un giro inesperado: mantente abierto a lo que no planeaste.", ar: "هديتك تحوّل غير متوقع: ابقَ منفتحًا على ما لم تخطط له.", hi: "आपका तोहफ़ा एक अनपेक्षित मोड़ है: जो योजना में नहीं था, उसके लिए खुले रहिए।", en: "Your gift is an unexpected turn: stay open to what you didn't plan.", tr: "Hediyen beklenmedik bir dönüş: planlamadığın şeye açık ol." },
    ],
  },
];
