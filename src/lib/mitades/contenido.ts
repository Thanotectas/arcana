import type { Elemento } from "@/lib/abjad/calculo";
import { GRAHA_NUMERO, type Graha, type Numero } from "@/lib/ank-jyotish/calculo";
import { TEXTOS_ANK } from "@/lib/ank-jyotish/textos";
import { signoPorId } from "@/lib/zodiaco";
import type { Dimension, Union } from "./calculo";
import type { MercadoMitades, Mitad } from "./tipos";

/**
 * Lo que dice cada mitad y lo que sale al unirlas, sin IA. Habla de tendencias, nunca de promesas; no dice qué siente la
 * otra persona, ni si deben seguir o dejarse. En árabe va en frases nominales para no suponer si quien lee es hombre o mujer,
 * y sin porcentaje: la lectura de las letras no puntúa parejas (la misma regla de src/lib/abjad/prompt.ts).
 */

type Signo = "aries" | "tauro" | "geminis" | "cancer" | "leo" | "virgo" | "libra" | "escorpio" | "sagitario" | "capricornio" | "acuario" | "piscis";
type PorElemento = Record<Elemento, string>;

interface Cielo {
  titulos: [string, string, string];
  signos: Record<Signo, string>;
  elementos: PorElemento;
  venus: Record<Signo, string>;
  luna: PorElemento;
  marte: PorElemento;
  dimensiones: Record<Dimension, { nombre: string; une: string; paciencia: string }>;
  niveles: [string, string, string, string];
}

const CIELO: Record<"es" | "tr", Cielo> = {
  es: {
    titulos: ["Cómo quieres", "Lo que necesitas", "Cuando algo te molesta"],
    signos: { aries: "Aries", tauro: "Tauro", geminis: "Géminis", cancer: "Cáncer", leo: "Leo", virgo: "Virgo", libra: "Libra", escorpio: "Escorpio", sagitario: "Sagitario", capricornio: "Capricornio", acuario: "Acuario", piscis: "Piscis" },
    elementos: { fuego: "Fuego", tierra: "Tierra", aire: "Aire", agua: "Agua" },
    venus: {
      aries: "Quieres de frente. Cuando alguien te importa se te nota el mismo día, y los rodeos te aburren.",
      tauro: "Quieres con las manos: un plato servido, un abrazo largo, estar. Lo tuyo tarda en llegar y tarda mucho más en irse.",
      geminis: "Quieres conversando. Quien te hace reír un martes cualquiera ya tiene media puerta abierta.",
      cancer: "Quieres cuidando. Recuerdas qué le dolió a cada quien, y pocas personas saben cuánto guardas.",
      leo: "Quieres en grande y con orgullo. Das mucho calor, y te apagas cuando nadie lo nombra.",
      virgo: "Quieres en los detalles. Arreglas, recuerdas, resuelves, y a veces esperas que adivinen que eso era cariño.",
      libra: "Quieres buscando el punto justo. Te importa que la otra persona esté a gusto, a veces más que decir lo que tú quieres.",
      escorpio: "Quieres hondo o no quieres. Te cuesta abrir la puerta, y a quien entra le das un lugar que no le das a nadie más.",
      sagitario: "Quieres con la puerta abierta. Te gana quien camina a tu lado, y te inquieta quien te pide frenar.",
      capricornio: "Quieres en serio. No prometes rápido, pero lo que dices lo sostienes cuando ya nadie está mirando.",
      acuario: "Quieres a tu manera. Primero la amistad, después todo lo demás, y siempre con aire para seguir siendo tú.",
      piscis: "Quieres sin orillas. Sientes lo que otros sienten antes de que lo digan, y a veces cargas lo que no es tuyo.",
    },
    luna: {
      fuego: "Necesitas entusiasmo cerca. Cuando algo te duele, te ayuda más moverte que hablarlo tres veces.",
      tierra: "Necesitas saber a qué atenerte. Una costumbre pequeña que se cumple te calma más que una gran promesa.",
      aire: "Necesitas que te escuchen sin corregirte. Cuando logras ponerlo en palabras, la mitad del peso ya se fue.",
      agua: "Necesitas ternura y tiempo. Si alguien nota tu silencio y no te apura, ahí descansas.",
    },
    marte: {
      fuego: "Se te nota al instante, y al rato ya pasó. Lo difícil es lo que dijiste en el medio.",
      tierra: "Aguantas mucho y callas más. Cuando por fin hablas, la decisión ya la tomaste hace días.",
      aire: "Discutes con argumentos. A veces ganas la conversación y pierdes la tarde.",
      agua: "Te guardas la molestia y la muestras de lado. Agradeces que te pregunten dos veces qué pasó.",
    },
    dimensiones: {
      esencia: { nombre: "Lo que son", une: "Miran la vida con un ritmo parecido. Lo que uno propone, al otro le suena posible.", paciencia: "Van hacia lo mismo por caminos distintos. Les conviene preguntarse para qué antes de discutir el cómo." },
      emociones: { nombre: "Lo que sienten", une: "Se consuelan bien. Hay silencios entre ustedes que no necesitan explicación.", paciencia: "Sienten a distinta velocidad. Uno quiere hablarlo hoy y el otro necesita dormir primero; avisarlo evita muchas peleas." },
      atraccion: { nombre: "La chispa", une: "Hay chispa. Lo que a uno le gusta se parece a la manera en que el otro se acerca.", paciencia: "La chispa no les llega al mismo tiempo. Cuando uno se acerca y el otro tarda, suele ser ritmo y no falta de ganas." },
      ritmo: { nombre: "El ritmo", une: "Hacen buen equipo. Cuando hay algo que resolver, se reparten el trabajo casi sin hablarlo.", paciencia: "Se mueven a distinto paso. Uno ya salió y el otro apenas busca las llaves; acuerden la hora y ríanse del resto." },
      comunicacion: { nombre: "Cómo se hablan", une: "Se entienden hablando. Pueden pasar de un chiste a algo serio sin perderse.", paciencia: "Uno dice las cosas cortas y el otro las piensa en voz alta. Pregunten «¿qué quisiste decir?» antes de contestar." },
    },
    niveles: ["Se les da fácil", "Se entienden bien", "Se complementan", "Se enseñan cosas distintas"],
  },
  tr: {
    titulos: ["Nasıl seversin", "Neye ihtiyacın var", "Bir şey canını sıktığında"],
    signos: { aries: "Koç", tauro: "Boğa", geminis: "İkizler", cancer: "Yengeç", leo: "Aslan", virgo: "Başak", libra: "Terazi", escorpio: "Akrep", sagitario: "Yay", capricornio: "Oğlak", acuario: "Kova", piscis: "Balık" },
    elementos: { fuego: "Ateş", tierra: "Toprak", aire: "Hava", agua: "Su" },
    venus: {
      aries: "Açık seversin. Biri senin için önemliyse aynı gün belli olur; dolambaçlı yollar seni sıkar.",
      tauro: "Ellerinle seversin: bir tabak yemek, uzun bir sarılma, orada olmak. Sevgin geç gelir, çok daha geç gider.",
      geminis: "Konuşarak seversin. Seni sıradan bir salı günü güldüren kişiye kapın yarı yarıya açılmıştır.",
      cancer: "Kollayarak seversin. Kimin neye kırıldığını hatırlarsın; içinde ne çok şey sakladığını az kişi bilir.",
      leo: "Büyük ve gururla seversin. Çok sıcaklık verirsin; kimse bunu dile getirmezse sönersin.",
      virgo: "Ayrıntılarda seversin. Düzeltir, hatırlar, çözersin; bazen bunun sevgi olduğunu anlamalarını beklersin.",
      libra: "Dengeyi arayarak seversin. Karşındakinin rahat olması bazen kendi isteğini söylemenin önüne geçer.",
      escorpio: "Ya derinden seversin ya hiç. Kapını zor açarsın; içeri girene kimseye vermediğin yeri verirsin.",
      sagitario: "Kapıyı açık bırakarak seversin. Yanında yürüyen seni kazanır, yavaşla diyen seni huzursuz eder.",
      capricornio: "Ciddi seversin. Çabuk söz vermezsin, ama verdiğin sözü kimse bakmazken de tutarsın.",
      acuario: "Kendi tarzında seversin. Önce dostluk, sonra gerisi; ve her zaman kendin kalacak kadar hava.",
      piscis: "Kıyısız seversin. Başkalarının ne hissettiğini söylemelerinden önce duyarsın; bazen sana ait olmayanı da taşırsın.",
    },
    luna: {
      fuego: "Yanında heves istersin. Bir şey canını acıttığında üç kez konuşmaktansa hareket etmek sana iyi gelir.",
      tierra: "Neyle karşılaşacağını bilmek istersin. Tutulan küçük bir alışkanlık seni büyük bir sözden daha çok rahatlatır.",
      aire: "Düzeltilmeden dinlenmek istersin. Onu kelimelere dökebildiğinde yükün yarısı gitmiştir.",
      agua: "Şefkat ve zaman istersin. Sessizliğini fark edip seni acele ettirmeyen birinin yanında dinlenirsin.",
    },
    marte: {
      fuego: "Hemen belli olur, biraz sonra geçer. Zor olan, arada söylediklerindir.",
      tierra: "Çok dayanır, daha çok susarsın. Konuştuğunda kararını günler önce vermişsindir.",
      aire: "Sözle tartışırsın. Bazen tartışmayı kazanır, akşamı kaybedersin.",
      agua: "Kırgınlığını saklar, dolaylı gösterirsin. Sana iki kez «ne oldu?» diye sorulması hoşuna gider.",
    },
    dimensiones: {
      esencia: { nombre: "Kim olduğunuz", une: "Hayata benzer bir ritimle bakıyorsunuz. Birinin önerdiği, öbürüne mümkün geliyor.", paciencia: "Aynı yere farklı yollardan gidiyorsunuz. Nasılını tartışmadan önce nedenini sorun." },
      emociones: { nombre: "Hissettikleriniz", une: "Birbirinizi iyi avutuyorsunuz. Aranızda açıklama istemeyen sessizlikler var.", paciencia: "Duygularınızın hızı farklı. Biri bugün konuşmak ister, öbürü önce uyumak; bunu söylemek birçok kavgayı önler." },
      atraccion: { nombre: "Kıvılcım", une: "Aranızda bir kıvılcım var. Birinin hoşuna giden, öbürünün yaklaşma biçimine benziyor.", paciencia: "Kıvılcım ikinize aynı anda gelmiyor. Biri yaklaşıp öbürü geciktiğinde bu çoğu zaman isteksizlik değil, ritimdir." },
      ritmo: { nombre: "Ritim", une: "İyi bir ekipsiniz. Çözülecek bir şey olduğunda işi neredeyse konuşmadan paylaşıyorsunuz.", paciencia: "Adımlarınız farklı. Biri çıkmış bile, öbürü anahtarı arıyor; saati kararlaştırın, gerisine gülün." },
      comunicacion: { nombre: "Konuşma biçiminiz", une: "Konuşarak anlaşıyorsunuz. Şakadan ciddi bir konuya geçerken kaybolmuyorsunuz.", paciencia: "Biri kısa söyler, öbürü sesli düşünür. Cevap vermeden önce «ne demek istedin?» diye sorun." },
    },
    niveles: ["Kolay akıyor", "İyi anlaşıyorsunuz", "Birbirinizi tamamlıyorsunuz", "Birbirinize farklı şeyler öğretiyorsunuz"],
  },
};

const LETRAS = {
  titulos: ["طبعك في المودّة", "ما يريحك", "جذر اسمك"] as [string, string, string],
  elementos: { fuego: "نار", aire: "هواء", agua: "ماء", tierra: "تراب" } as PorElemento,
  dominante: {
    fuego: "مودّتك واضحة ودافئة، ومن يهمّك يعرف ذلك من أول يوم. حضورك يشعل المكان، ويخفت حين لا يجد حماسًا يشبهه.",
    aire: "مودّتك كلام صادق وحديث طويل. من يصغي إليك جيدًا يكسب نصف قلبك، وكثرة القيود تبعدك بهدوء.",
    agua: "مودّتك عميقة وهادئة. إحساسك بمن حولك يسبق كلامهم، وما في داخلك أكثر مما يظنّون.",
    tierra: "مودّتك أفعال قبل الوعود. ثقتك تأتي على مهل، وحين تأتي يكون لها جذور.",
  } as PorElemento,
  inicial: {
    fuego: "راحتك مع من يقدّر تعبك ويقول ذلك بصراحة. كلمة تقدير في وقتها لها عندك وزن كبير.",
    aire: "راحتك مع من يترك لك مساحة، ويسأل ثم ينتظر الجواب.",
    agua: "راحتك مع من يلاحظ صمتك ولا يستعجلك. الحنان الهادئ يصلك أسرع من الكلام الكبير.",
    tierra: "راحتك مع من يفي بكلمته. عادة صغيرة تتكرر كل يوم تطمئنك أكثر من وعد كبير.",
  } as PorElemento,
  raices: [
    "رقم البدايات. في اسمك خطوة أولى شجاعة، ودرسه أن يلتفت إلى من يمشي معه.",
    "رقم الصلة. في اسمك ما يجمع الناس ويصلح بينهم، ودرسه ألا ينسى نفسه.",
    "رقم التعبير. في اسمك كلمة حلوة وحضور خفيف، ودرسه أن يقول الحزن كما يقول الفرح.",
    "رقم الثبات. في اسمك سند يُعتمد عليه، ودرسه أن يلين حين تتغيّر الخطة.",
    "رقم الحرية. في اسمك شوق إلى الجديد، ودرسه أن يُخبر من يحبّ قبل أن يبتعد.",
    "رقم العناية. في اسمك يد تهتمّ بالجميع، ودرسه أن يقبل العناية أيضًا.",
    "رقم التأمّل. في اسمك عقل يحبّ أن يفهم بعمق، ودرسه أن يشارك ما يدور فيه.",
    "رقم القوة. في اسمك عزيمة لا تترك الأمر في منتصفه، ودرسه أن يترك للآخرين دورًا.",
    "رقم السعة. في اسمك قلب يسع كثيرين، ودرسه أن يختار لمن يعطي وقته.",
  ],
  /** Clave: los dos elementos en orden alfabético. */
  pares: {
    "fuego-fuego": ["حماس واحد يكفي الاثنين. الفكرة بينكما تصير خطوة بسرعة.", "حين يشتدّ الكلام، يحتاج أحدكما أن يهدأ أولًا. والاتفاق على ذلك مسبقًا يريحكما."],
    "aire-fuego": ["الهواء يزيد النار نورًا. الحديث بينكما يفتح أبوابًا لم تكن على البال.", "الحماس يكبر بسرعة والتفاصيل تُنسى. اكتبا ما اتفقتما عليه."],
    "agua-fuego": ["واحد يدفع إلى الأمام، وواحد يحسّ بما لا يُقال. معًا يكتمل المشهد.", "سرعة أحدكما قد تُتعب هدوء الآخر. سؤال بسيط قبل الردّ يغيّر المساء كله."],
    "fuego-tierra": ["واحد يبدأ وواحد يُكمل. ما يُبنى بينكما له أساس.", "أحدكما يريد الآن، والآخر يريد أن يتأكد. حدّدا موعدًا للقرار ودعا القلق جانبًا."],
    "aire-aire": ["كلامكما لا ينتهي، والضحك بينكما سهل.", "الكلام كثير وقد يغيب الشعور. قولا الأمور البسيطة كما هي، بلا شرح طويل."],
    "agua-aire": ["واحد يجد الكلمة، وواحد يجد المعنى. بينكما أشياء تُفهم قبل أن تُقال.", "حين يشرح أحدكما كثيرًا، قد يحتاج الآخر إلى قرب لا إلى جواب."],
    "aire-tierra": ["فكرة ويد تنفّذها. بينكما تخرج الأحلام من الكلام.", "أحدكما يحبّ التغيير والآخر يحبّ العادة. اتركا مكانًا لكل منهما."],
    "agua-agua": ["نظرة تكفي ليفهم أحدكما الآخر، والصمت بينكما مريح.", "قد يحزن الاثنان معًا ولا يبدأ أحد بالكلام. ليبدأ من يقدر اليوم، وفي المرة القادمة الآخر."],
    "agua-tierra": ["الماء يحيي الأرض، والأرض تحفظ الماء. بينكما أمان يكبر على مهل.", "أحدكما يحبّ أن يُقال الشعور، والآخر يُظهره بالفعل. انتبها إلى اللغتين."],
    "tierra-tierra": ["ثقة هادئة وكلمة تُحترم. ما يبدأ بينكما يميل إلى البقاء.", "العناد قد يجلس بينكما طويلًا. من يلين أولًا لا يخسر شيئًا."],
  } as Record<string, [string, string]>,
};

const NUMEROS = {
  titulos: ["आपका अपनापन", "आपको क्या चाहिए", "जब कुछ खटकता है"] as [string, string, string],
  mulank: {
    1: "आपका अपनापन सीधा और खुला है। जो आपके लिए ख़ास है, उसे पहले ही दिन पता चल जाता है।",
    2: "आपका अपनापन कोमल है। सामने वाले का मन आप तक उसके शब्दों से पहले पहुँच जाता है।",
    3: "आपका अपनापन साथ और सलाह में दिखता है। मुश्किल वक़्त में आपकी बात सहारा बनती है।",
    4: "आपका अपनापन थोड़ा अलग है। दिखावा कम, निभाना ज़्यादा; समझने वाले को बस थोड़ा समय चाहिए।",
    5: "आपका अपनापन बातों और हँसी में बसता है। जो आपको हँसा दे, उसके लिए आधा दरवाज़ा खुल जाता है।",
    6: "आपका अपनापन सजाने और सँवारने में दिखता है। छोटी चीज़ों में भी सुंदरता आपको छू जाती है।",
    7: "आपका अपनापन गहरा और शांत है। भीतर बहुत कुछ चलता है, और कम लोगों को उसकी ख़बर होती है।",
    8: "आपका अपनापन देर से आता है और देर तक रहता है। वादे कम, साथ पक्का।",
    9: "आपका अपनापन जोश से भरा है। अपनों के लिए खड़े होने में आपको देर नहीं लगती।",
  } as Record<Numero, string>,
  bhagyank: {
    1: "यह भरोसा कि आपकी पहल की क़द्र होती है। एक सच्ची तारीफ़ आपका दिन बदल देती है।",
    2: "नरमी और समय। जो आपकी चुप्पी पहचान ले, उसके पास मन ठहरता है।",
    3: "खुली बातचीत और बढ़ने की जगह। जहाँ सीखना रुक जाए, वहाँ मन भी थक जाता है।",
    4: "साफ़ बात और पक्की दिनचर्या। अचानक बदली योजना आपको सबसे ज़्यादा थकाती है।",
    5: "थोड़ी आज़ादी। बंधन कम हो, तो आपका साथ अपने आप गहरा होता है।",
    6: "घर जैसा सुकून। मेल-मिलाप बना रहे, तो आपके पास सबके लिए जगह होती है।",
    7: "अपने लिए कुछ एकांत। वह दूरी नहीं, आपके मन की साँस है।",
    8: "निभाई हुई बात। छोटा वादा जो पूरा हो, बड़े सपने से ज़्यादा भाता है।",
    9: "बराबर का जोश। आधे मन का साथ आपको जल्दी समझ आ जाता है।",
  } as Record<Numero, string>,
  molestia: {
    fuego: "ग़ुस्सा तुरंत दिखता है और जल्दी उतर भी जाता है। मुश्किल बस वह बात है जो बीच में निकल गई।",
    tierra: "सहना ज़्यादा, कहना कम। जब बात ज़ुबान पर आती है, फ़ैसला अक्सर पहले ही हो चुका होता है।",
    aire: "आपके पास हर बात का तर्क होता है। कभी-कभी बहस जीत जाती है और शाम हार जाती है।",
    agua: "नाराज़गी भीतर रहती है और इशारों में दिखती है। अच्छा लगता है जब कोई दो बार पूछे कि क्या हुआ।",
  } as PorElemento,
  union: {
    amigos: { nivel: "मित्र अंक", une: "{a} और {b} मित्र माने जाते हैं। साथ में बात जल्दी बनती है, और रूठना लंबा नहीं चलता।", paciencia: "सब आसान लगे तो ज़रूरी बातें टल जाती हैं। जो मन में है, उसे कहने का एक दिन तय रखें।" },
    neutros: { nivel: "सीखते अंक", une: "{a} और {b} एक-दूसरे को धीरे-धीरे समझते हैं। समय के साथ भरोसा गहरा होता जाता है।", paciencia: "एक को जल्दी है, दूसरे को पक्का होना है। फ़ैसले से पहले एक रात रुकना दोनों के काम आता है।" },
    tension: { nivel: "अलग स्वभाव, नया रंग", une: "{a} और {b} का स्वभाव अलग है, और यही खिंचाव भी है। जो एक में कम है, वह दूसरे के पास है।", paciencia: "बात का लहजा यहाँ सबसे ज़्यादा मायने रखता है। जवाब देने से पहले पूछ लें कि सामने वाला क्या कहना चाहता था।" },
  },
};

const ELEMENTO_NUMERO: Record<Numero, Elemento> = { 1: "fuego", 3: "fuego", 9: "fuego", 2: "agua", 7: "agua", 5: "aire", 6: "aire", 4: "tierra", 8: "tierra" };

export const elementoSigno = (id: string): Elemento => signoPorId(id)?.elemento ?? "fuego";
export const nombreSigno = (id: string, idioma: MercadoMitades) => (idioma === "tr" ? CIELO.tr : CIELO.es).signos[id as Signo] ?? id;
export const nombreElementoAr = (e: Elemento) => LETRAS.elementos[e];
export const nombreGraha = (n: Numero): string => TEXTOS_ANK.hi.grahas[GRAHA_NUMERO[n] as Graha];

export interface Bloque {
  titulo: string;
  dato: string;
  texto: string;
}

/** Lo que se ve de una persona sin contar su lectura: signo solar, elemento del nombre o Mulank. */
export function senaDe(m: Mitad, idioma: MercadoMitades): string {
  if (m.metodo === "cielo") return nombreSigno(m.planetas.sol, idioma);
  if (m.metodo === "letras") return `${LETRAS.elementos[m.dominante]} · ${m.total}`;
  return `मूलांक ${m.mulank} · ${nombreGraha(m.mulank)}`;
}

/** La mitad propia: tres bloques cortos, completos por sí solos. */
export function bloquesDe(m: Mitad, idioma: MercadoMitades): Bloque[] {
  if (m.metodo === "letras") {
    return [
      { titulo: LETRAS.titulos[0], dato: LETRAS.elementos[m.dominante], texto: LETRAS.dominante[m.dominante] },
      { titulo: LETRAS.titulos[1], dato: `حرف ${m.inicial}`, texto: LETRAS.inicial[m.elementoInicial] },
      { titulo: LETRAS.titulos[2], dato: `${m.total} ← ${m.raiz}`, texto: LETRAS.raices[m.raiz - 1] ?? LETRAS.raices[0] },
    ];
  }
  if (m.metodo === "numeros") {
    return [
      { titulo: NUMEROS.titulos[0], dato: `मूलांक ${m.mulank}`, texto: NUMEROS.mulank[m.mulank] },
      { titulo: NUMEROS.titulos[1], dato: `भाग्यांक ${m.bhagyank}`, texto: NUMEROS.bhagyank[m.bhagyank] },
      { titulo: NUMEROS.titulos[2], dato: nombreGraha(m.mulank), texto: NUMEROS.molestia[ELEMENTO_NUMERO[m.mulank]] },
    ];
  }
  const c = idioma === "tr" ? CIELO.tr : CIELO.es;
  const s = (id: string) => c.signos[id as Signo];
  const p = m.planetas;
  const en = (planeta: string, id: string) => (idioma === "tr" ? `${planeta} ${s(id)}` : `${planeta} en ${s(id)}`);
  return [
    { titulo: c.titulos[0], dato: en(idioma === "tr" ? "Venüs" : "Venus", p.venus), texto: c.venus[p.venus as Signo] },
    { titulo: c.titulos[1], dato: `${en(idioma === "tr" ? "Ay" : "Luna", p.luna)}${p.lunaDudosa ? " ≈" : ""}`, texto: c.luna[elementoSigno(p.luna)] },
    { titulo: c.titulos[2], dato: en(idioma === "tr" ? "Mars" : "Marte", p.marte), texto: c.marte[elementoSigno(p.marte)] },
  ];
}

export interface TextoUnion {
  nivel: string;
  une: string;
  paciencia: string;
  porcentaje: number | null;
  dimensiones: { nombre: string; puntaje: number }[];
}

export function textoUnion(u: Union, idioma: MercadoMitades): TextoUnion {
  if (u.metodo === "letras") {
    const [x, y] = u.elementos;
    const [une, paciencia] = LETRAS.pares[[x, y].sort().join("-")];
    return { nivel: x === y ? `${LETRAS.elementos[x]} مع ${LETRAS.elementos[y]}` : `${LETRAS.elementos[x]} و${LETRAS.elementos[y]}`, une, paciencia, porcentaje: null, dimensiones: [] };
  }
  if (u.metodo === "numeros") {
    const t = NUMEROS.union[u.armonia];
    const [a, b] = u.numeros;
    const une = a === b ? `दोनों का मूलांक ${a} है, ग्रह ${nombreGraha(a)}। एक जैसी चाल, इसलिए एक-दूसरे को समझाना कम पड़ता है।` : t.une.replace("{a}", nombreGraha(a)).replace("{b}", nombreGraha(b));
    return { nivel: a === b ? "एक ही अंक" : t.nivel, une, paciencia: t.paciencia, porcentaje: null, dimensiones: [] };
  }
  const c = idioma === "tr" ? CIELO.tr : CIELO.es;
  const nivel = c.niveles[u.porcentaje >= 80 ? 0 : u.porcentaje >= 68 ? 1 : u.porcentaje >= 56 ? 2 : 3];
  return {
    nivel,
    une: c.dimensiones[u.fuerte].une,
    paciencia: c.dimensiones[u.paciencia].paciencia,
    porcentaje: u.porcentaje,
    dimensiones: u.dimensiones.map((d) => ({ nombre: c.dimensiones[d.clave].nombre, puntaje: d.puntaje })),
  };
}
