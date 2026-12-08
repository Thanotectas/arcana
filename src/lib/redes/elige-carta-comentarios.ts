import { cartaPorId } from "@/lib/tarot/deck";
import { nombreCarta } from "@/lib/juego/cartas-idiomas";

/**
 * «Elige una carta» (pick a card): el reel muestra tres cartas boca abajo y pide comentar 1, 2 o 3. Cada edición
 * (amor, dinero, solsticio…) tiene sus tres cartas fijas y un mensaje para cada una; la respuesta revela la carta
 * elegida. La edición se reconoce por su título en el texto del post (en es, ar o hi). Sin el modelo: tabla fija.
 * Los mensajes son invitaciones a reflexionar, nunca promesas.
 */

type Idioma3 = "es" | "ar" | "hi";
type Red = "instagram" | "facebook";
type Texto3 = Record<Idioma3, string>;

export interface EdicionElige {
  id: string;
  /** Título de la edición: va en el reel y en el texto del post (con él se reconoce la edición). */
  titulo: Texto3;
  cartas: [string, string, string];
  mensajes: [Texto3, Texto3, Texto3];
}

export const EDICIONES_ELIGE: EdicionElige[] = [
  {
    id: "amor",
    titulo: { es: "Elige una carta · Amor", ar: "اختر ورقة · الحب", hi: "एक कार्ड चुनें · प्यार" },
    cartas: ["los-enamorados", "la-emperatriz", "la-luna"],
    mensajes: [
      { es: "Una elección del corazón está cerca: escucha lo que sientes antes que lo que temes.", ar: "اختيار من القلب قريب: أصغِ إلى ما تشعر به قبل ما تخشاه.", hi: "दिल का एक फ़ैसला क़रीब है: डर से पहले अपनी भावना को सुनिए।" },
      { es: "El amor crece donde lo cuidas: empieza por darte a ti la ternura que das.", ar: "الحب ينمو حيث تعتني به: ابدأ بأن تمنح نفسك الحنان الذي تمنحه للآخرين.", hi: "प्यार वहीं बढ़ता है जहाँ उसकी देखभाल हो: जो कोमलता आप दूसरों को देते हैं, वह ख़ुद को भी दीजिए।" },
      { es: "No todo está dicho todavía: deja que el tiempo aclare lo que hoy se ve borroso.", ar: "لم يُقَل كل شيء بعد: دع الوقت يوضّح ما يبدو اليوم ضبابيًا.", hi: "अभी सब कुछ कहा नहीं गया: जो आज धुंधला है, उसे समय के साथ साफ़ होने दीजिए।" },
    ],
  },
  {
    id: "dinero",
    titulo: { es: "Elige una carta · Dinero y trabajo", ar: "اختر ورقة · المال والعمل", hi: "एक कार्ड चुनें · पैसा और काम" },
    cartas: ["el-mago", "el-emperador", "la-rueda-de-la-fortuna"],
    mensajes: [
      { es: "Ya tienes las herramientas: el paso que falta es empezar con lo que hay.", ar: "الأدوات بين يديك: الخطوة الناقصة هي أن تبدأ بما لديك.", hi: "औज़ार आपके पास हैं: बस जो है उसी से शुरुआत करनी है।" },
      { es: "Orden antes que prisa: un plan claro vale más que diez ideas sueltas.", ar: "النظام قبل العجلة: خطة واضحة تساوي أكثر من عشر أفكار متفرقة.", hi: "जल्दबाज़ी से पहले व्यवस्था: एक साफ़ योजना दस बिखरे विचारों से ज़्यादा क़ीमती है।" },
      { es: "La rueda gira: prepárate para un cambio y muévete con él, no contra él.", ar: "العجلة تدور: استعدّ لتغيير وتحرّك معه لا ضدّه.", hi: "पहिया घूम रहा है: बदलाव के लिए तैयार रहिए और उसके साथ चलिए, उसके ख़िलाफ़ नहीं।" },
    ],
  },
  {
    id: "solsticio",
    titulo: { es: "Elige una carta · Solsticio", ar: "اختر ورقة · الانقلاب الشمسي", hi: "एक कार्ड चुनें · संक्रांति" },
    cartas: ["el-ermitano", "la-estrella", "el-sol"],
    mensajes: [
      { es: "Hoy te toca bajar el ritmo: en el silencio vas a encontrar una respuesta.", ar: "اليوم وقت التمهّل: في الصمت ستجد جوابًا.", hi: "आज रफ़्तार धीमी करने का दिन है: ख़ामोशी में आपको एक जवाब मिलेगा।" },
      { es: "Después de lo oscuro viene la luz: renueva una esperanza que habías guardado.", ar: "بعد العتمة يأتي النور: جدّد أملًا كنت قد خبّأته.", hi: "अँधेरे के बाद रोशनी आती है: जो उम्मीद आपने संभालकर रखी थी, उसे फिर जगाइए।" },
      { es: "Tu energía vuelve a subir: comparte algo que te dé alegría hoy.", ar: "طاقتك تعود للارتفاع: شارك اليوم شيئًا يمنحك الفرح.", hi: "आपकी ऊर्जा फिर बढ़ रही है: आज कोई ऐसी चीज़ बाँटिए जो आपको ख़ुशी दे।" },
    ],
  },
  {
    id: "deseo",
    titulo: { es: "Elige una carta · Un deseo", ar: "اختر ورقة · أمنية", hi: "एक कार्ड चुनें · एक इच्छा" },
    cartas: ["la-estrella", "el-mundo", "la-templanza"],
    mensajes: [
      { es: "Pide en voz alta lo que de verdad quieres: nombrarlo es el primer paso.", ar: "قل بصوت عالٍ ما تريده حقًا: تسميته هي الخطوة الأولى.", hi: "जो आप सच में चाहते हैं, उसे ज़ोर से कहिए: उसे नाम देना पहला क़दम है।" },
      { es: "Algo que empezaste quiere cerrarse bien: termínalo y celébralo.", ar: "شيء بدأته يريد أن يُختم جيدًا: أنهِه واحتفل به.", hi: "आपकी शुरू की हुई कोई चीज़ अच्छे से पूरी होना चाहती है: उसे पूरा कीजिए और जश्न मनाइए।" },
      { es: "Tu deseo pide paciencia: paso a paso, sin forzar nada.", ar: "أمنيتك تحتاج إلى الصبر: خطوة بخطوة ومن دون إجبار.", hi: "आपकी इच्छा धैर्य माँगती है: क़दम-दर-क़दम, बिना ज़ोर-ज़बरदस्ती के।" },
    ],
  },
  {
    id: "dejar",
    titulo: { es: "Elige una carta · Lo que dejas en 2026", ar: "اختر ورقة · ما تتركه في 2026", hi: "एक कार्ड चुनें · 2026 में क्या छोड़ें" },
    cartas: ["la-muerte", "la-torre", "el-juicio"],
    mensajes: [
      { es: "Deja ir una costumbre que ya no te representa: no es un final, es espacio para lo nuevo.", ar: "اترك عادة لم تعد تشبهك: ليست نهاية، بل مساحة للجديد.", hi: "कोई ऐसी आदत छोड़िए जो अब आपको नहीं दर्शाती: यह अंत नहीं, नई चीज़ के लिए जगह है।" },
      { es: "Suelta una idea de cómo «debería ser» tu vida: lo que se cae deja ver lo verdadero.", ar: "تخلَّ عن فكرة كيف «يجب أن تكون» حياتك: ما يسقط يكشف الحقيقي.", hi: "ज़िंदगी «कैसी होनी चाहिए», इस सोच को छोड़िए: जो गिरता है, वह सच्चाई दिखा देता है।" },
      { es: "Deja la culpa por lo que no salió: perdónate y empieza 2027 más liviano.", ar: "اترك الشعور بالذنب لما لم ينجح: سامح نفسك وابدأ 2027 أخفّ.", hi: "जो नहीं हुआ, उसका अपराधबोध छोड़िए: ख़ुद को माफ़ कीजिए और 2027 हल्के मन से शुरू कीजिए।" },
    ],
  },
  {
    id: "mensaje-2027",
    titulo: { es: "Elige una carta · Tu mensaje para 2027", ar: "اختر ورقة · رسالتك لعام 2027", hi: "एक कार्ड चुनें · 2027 के लिए आपका संदेश" },
    cartas: ["el-loco", "el-mago", "el-sol"],
    mensajes: [
      { es: "2027 te invita a atreverte: di que sí a algo nuevo, aunque no tengas todo claro.", ar: "2027 يدعوك إلى الجرأة: قل نعم لشيء جديد حتى لو لم يتضح كل شيء.", hi: "2027 आपको हिम्मत करने का न्योता देता है: किसी नई चीज़ को हाँ कहिए, भले सब साफ़ न हो।" },
      { es: "2027 te pide usar tus talentos: eso que sabes hacer bien merece salir a la luz.", ar: "2027 يطلب منك أن تستخدم مواهبك: ما تجيده يستحق أن يظهر.", hi: "2027 आपसे अपनी प्रतिभा इस्तेमाल करने को कहता है: जो आप अच्छा करते हैं, वह सामने आना चाहिए।" },
      { es: "2027 te trae claridad: busca lo que te da alegría y deja que crezca.", ar: "2027 يحمل لك الوضوح: ابحث عمّا يفرحك ودعه ينمو.", hi: "2027 आपके लिए स्पष्टता लाता है: जो आपको ख़ुशी देता है, उसे खोजिए और बढ़ने दीजिए।" },
    ],
  },
];

function normalizar(t: string) {
  return t.toLowerCase().normalize("NFC");
}

/** La edición de «Elige una carta» del post (por su título), o null si el post no es de este juego. */
export function edicionElige(publicacion: string): { edicion: EdicionElige; idioma: Idioma3 } | null {
  const t = normalizar(publicacion);
  for (const edicion of EDICIONES_ELIGE) {
    for (const idioma of ["es", "ar", "hi"] as const) {
      if (t.includes(normalizar(edicion.titulo[idioma]))) return { edicion, idioma };
    }
  }
  return null;
}

export function esPublicacionElige(publicacion: string) {
  return edicionElige(publicacion) !== null;
}

const CIFRA: Record<string, number> = { "1": 1, "2": 2, "3": 3, "١": 1, "٢": 2, "٣": 3, "१": 1, "२": 2, "३": 3 };
const PALABRA: Record<string, number> = {
  uno: 1, una: 1, dos: 2, tres: 3, primera: 1, segunda: 2, tercera: 3,
  "واحد": 1, "اثنان": 2, "اثنين": 2, "ثلاثة": 3, "الأولى": 1, "الثانية": 2, "الثالثة": 3,
  "एक": 1, "दो": 2, "तीन": 3, "पहला": 1, "दूसरा": 2, "तीसरा": 3,
};

/** La carta elegida (1, 2 o 3) si el comentario es corto y nombra una sola; si no, null. */
export function eleccionDelComentario(comentario: string): number | null {
  const t = normalizar(comentario).replace(/[⃣️]/g, "").trim();
  if ([...t].length > 40) return null;
  const cifras = [...t].filter((c) => /[0-9٠-٩०-९]/.test(c));
  if (cifras.length === 1 && CIFRA[cifras[0]]) return CIFRA[cifras[0]];
  if (cifras.length > 0) return null;
  const palabras = t.split(/[^\p{L}\p{M}]+/u).filter(Boolean);
  const encontradas = [...new Set(palabras.map((p) => PALABRA[p]).filter(Boolean))];
  return encontradas.length === 1 ? encontradas[0] : null;
}

const RESPUESTA: Record<Idioma3, (n: number, carta: string, mensaje: string, enlace: string) => string> = {
  es: (n, c, m, l) => `🔮 Elegiste la ${n}: ${c}. ${m} ✨ Tu lectura completa, enlace ${l}`,
  ar: (n, c, m, l) => `🔮 اخترت الورقة ${n}: ${c}. ${m} ✨ قراءتك الكاملة، الرابط ${l}`,
  hi: (n, c, m, l) => `🔮 आपने कार्ड ${n} चुना: ${c}। ${m} ✨ आपकी पूरी रीडिंग, लिंक ${l}`,
};
const ENLACE: Record<Idioma3, Record<Red, string>> = {
  es: { instagram: "en la bio", facebook: "en nuestra página" },
  ar: { instagram: "في البايو", facebook: "في صفحتنا" },
  hi: { instagram: "बायो में", facebook: "हमारे पेज पर" },
};

/** Respuesta con la carta revelada para un comentario «1», «2» o «3»; null si no elige una. */
export function respuestaElige(comentario: string, publicacion: string, red: Red): string | null {
  const e = edicionElige(publicacion);
  const n = eleccionDelComentario(comentario);
  if (!e || !n) return null;
  const carta = cartaPorId(e.edicion.cartas[n - 1]);
  if (!carta) return null;
  return RESPUESTA[e.idioma](n, nombreCarta(carta, e.idioma), e.edicion.mensajes[n - 1][e.idioma], ENLACE[e.idioma][red]);
}
