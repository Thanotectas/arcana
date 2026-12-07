/**
 * Textos del test «¿Qué carta del tarot eres?» por idioma. Las preguntas van en el mismo orden que PREGUNTAS
 * (test-carta.ts), y cada pregunta con sus 4 opciones en el mismo orden: la puntuación no cambia con el idioma.
 * Español, inglés, árabe e hindi; el resto de idiomas usa el inglés. En árabe e hindi las frases evitan marcar el
 * género de quien responde (el español usa el femenino, como el resto de la marca).
 */
import type { Idioma } from "@/lib/i18n/idiomas";
import { PREGUNTAS, RESULTADOS, type ResultadoTest } from "./test-carta";

export type IdiomaTest = "es" | "en" | "ar" | "hi";

export function idiomaTest(idioma: Idioma): IdiomaTest {
  return idioma === "es" || idioma === "ar" || idioma === "hi" ? idioma : "en";
}

export interface TextosUiTest {
  etiqueta: string;
  titulo: string;
  intro: string;
  metaTitulo: string;
  metaDescripcion: string;
  ogDescripcion: string;
  inicio: string;
  /** {n} y {total} */
  pregunta: string;
  atras: string;
  eligiendo: string;
  tuCartaEs: string;
  aAlguien: string;
  tuDon: string;
  tuReto: string;
  compartirTitulo: string;
  /** {carta} y {esencia} */
  compartirTexto: string;
  codigoAviso: string;
  /** {carta} */
  leerSignificado: string;
  repetir: string;
  ctaTitulo: string;
  ctaTexto: string;
  ctaBoton: string;
  yTu: string;
  yTuTexto: string;
  hacerTest: string;
  /** {carta} */
  resultadoMetaTitulo: string;
  /** {carta} */
  resultadoOgTitulo: string;
  /** {esencia} */
  resultadoOgDescripcion: string;
  imagenEtiqueta: string;
  /** {carta} */
  imagenTitulo: string;
  imagenPie: string;
  whatsapp: string;
  imagenHistorias: string;
  copiar: string;
  copiado: string;
}

interface TextosTest {
  ui: TextosUiTest;
  preguntas: { texto: string; opciones: string[] }[];
  resultados: Record<string, ResultadoTest>;
}

const ES: TextosTest = {
  ui: {
    etiqueta: "Test gratis · 1 minuto",
    titulo: "¿Qué carta del tarot eres?",
    intro: "Responde con el corazón, sin pensarlo mucho. Al final, Sibila te revela cuál de los 22 arcanos mayores refleja tu esencia.",
    metaTitulo: "¿Qué carta del tarot eres? Test gratis",
    metaDescripcion: "Responde 6 preguntas y descubre cuál de los 22 arcanos mayores del tarot eres: tu esencia, tu don y tu reto. Gratis, en 1 minuto.",
    ogDescripcion: "6 preguntas, 1 minuto. Descubre tu arcano mayor.",
    inicio: "Inicio",
    pregunta: "Pregunta {n} de {total}",
    atras: "← Atrás",
    eligiendo: "Las cartas están eligiendo la tuya…",
    tuCartaEs: "Tu carta es",
    aAlguien: "A alguien le salió",
    tuDon: "Tu don",
    tuReto: "Tu reto",
    compartirTitulo: "Compártelo y descubre qué carta son tus amigas",
    compartirTexto: "Me salió {carta} 🔮 \"{esencia}\" ¿Qué carta del tarot eres tú?",
    codigoAviso: "Tu enlace lleva tu código: si alguien se registra con él, los dos reciben créditos de regalo.",
    leerSignificado: "Lee el significado completo de {carta} →",
    repetir: "Repetir el test",
    ctaTitulo: "Ahora pregúntale algo al tarot",
    ctaTexto: "Tu carta habla de quién eres. Una tirada habla de lo que viene: amor, trabajo, esa decisión que te ronda. Sibila te la interpreta.",
    ctaBoton: "Hacer mi tirada gratis",
    yTu: "¿Y tú? ¿Qué carta eres?",
    yTuTexto: "6 preguntas, 1 minuto. Descubre cuál de los 22 arcanos mayores refleja tu esencia.",
    hacerTest: "Hacer el test gratis",
    resultadoMetaTitulo: "{carta}: resultado del test ¿Qué carta del tarot eres?",
    resultadoOgTitulo: "Soy {carta} ✨ ¿Qué carta del tarot eres tú?",
    resultadoOgDescripcion: "{esencia} Haz el test en 1 minuto.",
    imagenEtiqueta: "¿Qué carta eres?",
    imagenTitulo: "Soy {carta}",
    imagenPie: "Haz el test y descubre la tuya",
    whatsapp: "Compartir por WhatsApp",
    imagenHistorias: "Imagen para historias",
    copiar: "Copiar enlace",
    copiado: "¡Enlace copiado!",
  },
  preguntas: PREGUNTAS.map((p) => ({ texto: p.texto, opciones: p.opciones.map((o) => o.texto) })),
  resultados: RESULTADOS,
};

const EN: TextosTest = {
  ui: {
    etiqueta: "Free test · 1 minute",
    titulo: "Which tarot card are you?",
    intro: "Answer from the heart, without overthinking. At the end, Sibila reveals which of the 22 major arcana reflects your essence.",
    metaTitulo: "Which tarot card are you? Free test",
    metaDescripcion: "Answer 6 questions and find out which of the 22 major arcana of the tarot you are: your essence, your gift and your challenge. Free, in 1 minute.",
    ogDescripcion: "6 questions, 1 minute. Discover your major arcana.",
    inicio: "Home",
    pregunta: "Question {n} of {total}",
    atras: "← Back",
    eligiendo: "The cards are choosing yours…",
    tuCartaEs: "Your card is",
    aAlguien: "Someone got",
    tuDon: "Your gift",
    tuReto: "Your challenge",
    compartirTitulo: "Share it and find out which card your friends are",
    compartirTexto: "I got {carta} 🔮 \"{esencia}\" Which tarot card are you?",
    codigoAviso: "Your link carries your code: if someone signs up with it, you both get gift credits.",
    leerSignificado: "Read the full meaning of {carta} →",
    repetir: "Take the test again",
    ctaTitulo: "Now ask the tarot something",
    ctaTexto: "Your card speaks of who you are. A spread speaks of what is coming: love, work, that decision on your mind. Sibila interprets it for you.",
    ctaBoton: "Get my free reading",
    yTu: "What about you? Which card are you?",
    yTuTexto: "6 questions, 1 minute. Discover which of the 22 major arcana reflects your essence.",
    hacerTest: "Take the free test",
    resultadoMetaTitulo: "{carta}: result of the test Which tarot card are you?",
    resultadoOgTitulo: "I'm {carta} ✨ Which tarot card are you?",
    resultadoOgDescripcion: "{esencia} Take the test in 1 minute.",
    imagenEtiqueta: "Which card are you?",
    imagenTitulo: "I'm {carta}",
    imagenPie: "Take the test and find yours",
    whatsapp: "Share on WhatsApp",
    imagenHistorias: "Image for stories",
    copiar: "Copy link",
    copiado: "Link copied!",
  },
  preguntas: [
    { texto: "You have a completely free Saturday. What do you do?", opciones: ["Go out with no plan and see what I find", "Stay home with candles, a book or a series", "Gather my people and cook something delicious", "Get ahead on my projects; free time is gold"] },
    { texto: "When a problem comes up, you…", opciones: ["Face it head-on, right away", "Think it over in silence until I understand it", "Ask someone who knows for advice", "Trust that life will sort it out"] },
    { texto: "What do you value most in a person?", opciones: ["Loyalty", "Honesty, even when it hurts", "Mystery and depth", "Being free and authentic"] },
    { texto: "Your friends say you are…", opciones: ["Intense: you live everything to the fullest", "The wise one of the group", "The joy: wherever you go, there is light", "The one who solves everything"] },
    { texto: "Choose the symbol that calls you most:", opciones: ["🔥 A lit candle", "🌕 The full moon", "🗝️ An old key", "🧭 A compass"] },
    { texto: "What do you need most this year?", opciones: ["A new beginning", "Love", "Stability and money", "Inner peace"] },
  ],
  resultados: {
    "el-loco": { esencia: "Your soul is free: you dare where others hesitate.", descripcion: "You are spontaneous, adventurous and curious. Starting from scratch or changing course doesn't scare you, because you trust that the path opens as you walk. People catch your lightness.", don: "The courage to begin.", reto: "Looking a little before you leap." },
    "el-mago": { esencia: "You have the power to turn ideas into reality.", descripcion: "You are clever, skilled and resourceful. You have a talent for many things and a special ease for communicating and persuading. When you focus on something, you achieve it.", don: "The power to manifest.", reto: "Not scattering your talent across a thousand things." },
    "la-sacerdotisa": { esencia: "You know things no one has told you: your intuition doesn't fail.", descripcion: "You are reserved, deep and mysterious. You listen more than you speak and you sense what others hide. Your hunches are usually right.", don: "A very powerful intuition.", reto: "Trusting what you feel and saying it out loud." },
    "la-emperatriz": { esencia: "Wherever you are, everything blossoms.", descripcion: "You are warm, creative and generous. You care, nurture and make people feel at home. You have a special taste for beauty and simple pleasures.", don: "Making everything you touch grow.", reto: "Caring for yourself with the same love you give." },
    "el-emperador": { esencia: "You are the rock: others lean on you.", descripcion: "You are firm, organized and protective. You bring order where there is chaos and responsibility doesn't scare you. When you give your word, you keep it.", don: "Building things that last.", reto: "Letting go of control from time to time." },
    "el-sumo-sacerdote": { esencia: "You are the guide everyone turns to for advice.", descripcion: "You are wise, loyal and true to your values. Traditions, learning and teaching what you know matter to you. People trust your judgment.", don: "Wisdom that is shared.", reto: "Opening up to new paths without fear." },
    "los-enamorados": { esencia: "You love with all your heart and choose with your soul.", descripcion: "You are romantic, sensitive and deeply human. Relationships are everything to you, and you know how to create deep connections. Your life is marked by decisions of the heart.", don: "Truly connecting with others.", reto: "Choosing yourself too." },
    "el-carro": { esencia: "When you decide something, nothing stops you.", descripcion: "You are determined, ambitious and brave. You move fast towards your goals and don't give up in the face of obstacles. Your willpower is admirable.", don: "Moving forward against all odds.", reto: "Enjoying the journey, not just the goal." },
    "la-fuerza": { esencia: "Your strength is gentle, but no one can beat you.", descripcion: "You are brave, patient and compassionate. You have overcome things others can't imagine, and you did it with your heart, not your fists. Your presence calms storms.", don: "The strength of the heart.", reto: "Asking for help without feeling it is weakness." },
    "el-ermitano": { esencia: "Your inner light illuminates the path of others.", descripcion: "You are reflective, wise and independent. You need your moments of solitude to understand yourself, and your best answers come from there. You see beyond the surface.", don: "The wisdom of silence.", reto: "Not isolating yourself when something hurts." },
    "la-rueda-de-la-fortuna": { esencia: "Luck follows you: your life is full of magical twists.", descripcion: "You are adaptable, optimistic and a little unpredictable. Coincidences and strokes of luck find you, and you know how to flow with change. Your story is never boring.", don: "Flowing with destiny.", reto: "Taking the wheel when it turns." },
    "la-justicia": { esencia: "Your word carries weight: you are fair and true.", descripcion: "You are honest, balanced and rational. You can't stand injustice and you defend what is right even when it costs you. People trust you to decide.", don: "Seeing clearly what is fair.", reto: "Being as compassionate with yourself as you are fair with others." },
    "el-colgado": { esencia: "You see the world from an angle no one else sees.", descripcion: "You are patient, spiritual and different. You know how to wait for the moment and find meaning even in pauses. Your way of thinking opens other people's eyes.", don: "A unique way of seeing.", reto: "Moving from waiting to action." },
    "la-muerte": { esencia: "You have been reborn many times, stronger each time.", descripcion: "You are intense, deep and transformative. You don't fear endings, because you know they make room for the new. Your life is a story of rebirths.", don: "The power to transform yourself.", reto: "Letting go, without guilt, of what is over." },
    "la-templanza": { esencia: "Your calm is medicine for others.", descripcion: "You are balanced, patient and conciliatory. You know how to blend opposites and find the middle ground. Where there is conflict, you bring peace.", don: "Healing and harmonizing.", reto: "Expressing your anger too when it's needed." },
    "el-diablo": { esencia: "Your magnetism is irresistible.", descripcion: "You are passionate, seductive and unafraid of your desires. You have an energy that attracts, and you know your dark side well, which makes you authentic. You live intensely.", don: "A magnetism that attracts.", reto: "Letting nothing and no one tie you down." },
    "la-torre": { esencia: "When you arrive, everything changes.", descripcion: "You are authentic, direct and revolutionary. You can't stand what is fake and you're not afraid to tear down what doesn't work. You have lived through shake-ups that made you indestructible.", don: "The truth that sets free.", reto: "Building after tearing down." },
    "la-estrella": { esencia: "You are hope: you shine even on the darkest night.", descripcion: "You are optimistic, inspiring and full of faith. You have a special light that heals others, and you always find reasons to believe. Your dreams come true.", don: "Inspiring hope.", reto: "Believing in yourself as much as you believe in others." },
    "la-luna": { esencia: "You are magic and mystery: your dreams speak to you.", descripcion: "You are intuitive, sensitive and imaginative. You feel what can't be seen, you dream a lot and you have an immense inner world. Your creativity knows no limits.", don: "A deep connection with the invisible.", reto: "Telling your fears apart from your intuition." },
    "el-sol": { esencia: "You are pure light: wherever you go, everything lights up.", descripcion: "You are joyful, generous and full of life. Your energy is contagious, your laughter is heard and your presence makes everyone feel good. Life smiles at you because you smile at it.", don: "Contagious joy.", reto: "Allowing yourself the grey days too." },
    "el-juicio": { esencia: "You hear your calling and are reborn with purpose.", descripcion: "You are aware, decisive and have a clear mission. You know how to learn from the past and rise stronger. You help others wake up.", don: "Awakening and rebirth.", reto: "Forgiving yourself for the past." },
    "el-mundo": { esencia: "You were born to complete cycles and celebrate your achievements.", descripcion: "You are fulfilled, accomplished and a traveler at heart. You finish what you start and know how to enjoy your victories. You feel at home anywhere in the world.", don: "Fulfillment.", reto: "Daring to begin the next cycle." },
  },
};

const AR: TextosTest = {
  ui: {
    etiqueta: "اختبار مجاني · دقيقة واحدة",
    titulo: "أيّ ورقة تاروت أنت؟",
    intro: "أجب بقلبك ودون تفكير طويل. وفي النهاية تكشف لك سيبيلا أيّ ورقة من الأركانا الكبرى الاثنتين والعشرين تعكس جوهرك.",
    metaTitulo: "أيّ ورقة تاروت أنت؟ اختبار مجاني",
    metaDescripcion: "أجب عن 6 أسئلة واكتشف أيّ ورقة من الأركانا الكبرى الـ22 في التاروت تمثّلك: جوهرك وموهبتك وتحدّيك. مجانًا وفي دقيقة واحدة.",
    ogDescripcion: "6 أسئلة، دقيقة واحدة. اكتشف ورقتك من الأركانا الكبرى.",
    inicio: "الرئيسية",
    pregunta: "السؤال {n} من {total}",
    atras: "→ رجوع",
    eligiendo: "الأوراق تختار ورقتك…",
    tuCartaEs: "ورقتك هي",
    aAlguien: "ظهرت لأحدهم",
    tuDon: "موهبتك",
    tuReto: "تحدّيك",
    compartirTitulo: "شاركه واكتشف أيّ ورقة يمثّل أصدقاؤك",
    compartirTexto: "ظهرت لي ورقة {carta} 🔮 «{esencia}» وأنت، أيّ ورقة تاروت تمثّلك؟",
    codigoAviso: "رابطك يحمل رمزك: إذا سجّل أحد من خلاله، يحصل كلاكما على نقاط هدية.",
    leerSignificado: "اقرأ المعنى الكامل لورقة {carta} ←",
    repetir: "أعد الاختبار",
    ctaTitulo: "والآن اسأل التاروت",
    ctaTexto: "ورقتك تتحدث عمّن تكون. أمّا السحبة فتتحدث عمّا هو آتٍ: الحب، العمل، ذلك القرار الذي يشغل بالك. وسيبيلا تفسّرها لك.",
    ctaBoton: "سحبتي المجانية",
    yTu: "وأنت؟ أيّ ورقة تمثّلك؟",
    yTuTexto: "6 أسئلة، دقيقة واحدة. اكتشف أيّ ورقة من الأركانا الكبرى الـ22 تعكس جوهرك.",
    hacerTest: "ابدأ الاختبار مجانًا",
    resultadoMetaTitulo: "{carta}: نتيجة اختبار أيّ ورقة تاروت أنت؟",
    resultadoOgTitulo: "ورقتي {carta} ✨ وأنت، أيّ ورقة تاروت تمثّلك؟",
    resultadoOgDescripcion: "{esencia} قم بالاختبار في دقيقة واحدة.",
    imagenEtiqueta: "أيّ ورقة أنت؟",
    imagenTitulo: "ورقتي {carta}",
    imagenPie: "قم بالاختبار واكتشف ورقتك",
    whatsapp: "شارك عبر واتساب",
    imagenHistorias: "صورة للقصص",
    copiar: "نسخ الرابط",
    copiado: "تم نسخ الرابط!",
  },
  preguntas: [
    { texto: "لديك يوم سبت حرّ بالكامل. ماذا تفعل؟", opciones: ["أخرج دون خطة لأرى ما سأجد", "أبقى في البيت مع الشموع أو كتاب أو مسلسل", "أجمع أحبّتي وأطبخ شيئًا لذيذًا", "أتقدّم في مشاريعي؛ فالوقت الحرّ ذهب"] },
    { texto: "عندما تظهر مشكلة…", opciones: ["أواجهها مباشرةً ودفعةً واحدة", "أفكّر فيها بصمت حتى أفهمها", "أطلب نصيحة من شخص يعرف", "أثق بأن الحياة ستتكفّل بها"] },
    { texto: "ما أكثر ما تقدّره في الإنسان؟", opciones: ["الوفاء", "الصدق، حتى لو كان مؤلمًا", "الغموض والعمق", "أن يكون حرًّا وأصيلًا"] },
    { texto: "يقول عنك أصدقاؤك إنك…", opciones: ["شديد الحماس: تعيش كل شيء إلى أقصاه", "حكيم المجموعة", "مصدر الفرح: حيثما حللت يحلّ النور", "من يحلّ كل شيء"] },
    { texto: "اختر الرمز الذي يجذبك أكثر:", opciones: ["🔥 شمعة مضاءة", "🌕 البدر", "🗝️ مفتاح قديم", "🧭 بوصلة"] },
    { texto: "ما أكثر ما تحتاج إليه هذا العام؟", opciones: ["بداية جديدة", "الحب", "الاستقرار والمال", "السلام الداخلي"] },
  ],
  resultados: {
    "el-loco": { esencia: "روحك حرّة: تجرؤ حيث يتردّد الآخرون.", descripcion: "فيك عفوية وحبّ للمغامرة وفضول لا ينطفئ. لا تخيفك البدايات من الصفر ولا تغيير الطريق، لأنك تثق بأن الدرب ينفتح مع المسير. وخفّة روحك تنتقل إلى من حولك.", don: "شجاعة البدء.", reto: "أن تنظر قليلًا قبل أن تقفز." },
    "el-mago": { esencia: "لديك القدرة على تحويل الأفكار إلى واقع.", descripcion: "فيك ذكاء ومهارة وقدرة على إيجاد الحلول. لديك موهبة في أشياء كثيرة وسهولة خاصة في التواصل والإقناع. وحين تركّز على شيء، تحقّقه.", don: "قوة التجسيد.", reto: "ألّا تبعثر موهبتك في ألف أمر." },
    "la-sacerdotisa": { esencia: "تعرف أشياء لم يخبرك بها أحد: حدسك لا يخطئ.", descripcion: "فيك تحفّظ وعمق وغموض. تُصغي أكثر مما تتكلم، وتلتقط ما يخفيه الآخرون. وإحساسك المسبق غالبًا ما يكون صائبًا.", don: "حدس قويّ جدًا.", reto: "أن تثق بما تشعر به وتقوله بصوت عالٍ." },
    "la-emperatriz": { esencia: "حيثما تكون، يزهر كل شيء.", descripcion: "فيك دفء وإبداع وكرم. ترعى وتغذّي وتجعل الناس يشعرون كأنهم في بيتهم. ولديك ذوق خاص للجمال وللمتع البسيطة.", don: "أن ينمو كل ما تلمسه.", reto: "أن تعتني بنفسك بالحب نفسه الذي تمنحه." },
    "el-emperador": { esencia: "أنت الصخرة: الآخرون يستندون إليك.", descripcion: "فيك ثبات وتنظيم وروح حامية. تضع النظام حيث الفوضى، ولا تخيفك المسؤولية. وحين تعطي كلمتك، تفي بها.", don: "بناء أشياء تدوم.", reto: "أن تتخلّى عن السيطرة من حين لآخر." },
    "el-sumo-sacerdote": { esencia: "أنت المرشد الذي يقصده الجميع طلبًا للنصيحة.", descripcion: "فيك حكمة ووفاء وإخلاص لقيمك. تهمّك التقاليد والتعلّم وتعليم ما تعرفه. والناس يثقون برأيك.", don: "الحكمة التي تُشارَك.", reto: "أن تنفتح على دروب جديدة دون خوف." },
    "los-enamorados": { esencia: "تحبّ بكل قلبك وتختار بروحك.", descripcion: "فيك رومانسية ورهافة وإنسانية عميقة. العلاقات عندك هي كل شيء، وتعرف كيف تبني روابط عميقة. وحياتك تصنعها قرارات القلب.", don: "التواصل الحقيقي مع الآخرين.", reto: "أن تختار نفسك أيضًا." },
    "el-carro": { esencia: "حين تقرّر شيئًا، لا شيء يوقفك.", descripcion: "فيك عزيمة وطموح وشجاعة. تتقدّم بسرعة نحو أهدافك ولا تستسلم أمام العقبات. وقوة إرادتك تستحق الإعجاب.", don: "التقدّم رغم كل الظروف.", reto: "أن تستمتع بالطريق، لا بالهدف وحده." },
    "la-fuerza": { esencia: "قوّتك ناعمة، لكن لا أحد يقدر عليك.", descripcion: "فيك شجاعة وصبر ورحمة. تجاوزت ما لا يتخيّله غيرك، وفعلت ذلك بالقلب لا بالقبضة. وحضورك يهدّئ العواصف.", don: "قوة القلب.", reto: "أن تطلب المساعدة دون أن تراها ضعفًا." },
    "el-ermitano": { esencia: "نورك الداخلي يضيء طريق الآخرين.", descripcion: "فيك تأمّل وحكمة واستقلال. تحتاج لحظات العزلة لتفهم نفسك، ومنها تخرج أفضل إجاباتك. وترى ما وراء السطح.", don: "حكمة الصمت.", reto: "ألّا تنعزل حين يؤلمك شيء." },
    "la-rueda-de-la-fortuna": { esencia: "الحظ يتبعك: حياتك مليئة بالمنعطفات الساحرة.", descripcion: "فيك مرونة وتفاؤل وشيء من المفاجأة. المصادفات وضربات الحظ تجدك، وتعرف كيف تنساب مع التغيير. وقصتك لا تعرف الملل.", don: "الانسياب مع القدر.", reto: "أن تمسك الدفّة حين تدور العجلة." },
    "la-justicia": { esencia: "لكلمتك وزن: فيك عدل وصدق.", descripcion: "فيك نزاهة واتزان وعقلانية. لا تحتمل الظلم وتدافع عن الحق حتى لو كلّفك ذلك. والناس يثقون بك حين يحتاجون إلى قرار.", don: "أن ترى بوضوح ما هو عادل.", reto: "أن تكون رحيمًا بنفسك بقدر عدلك مع الآخرين." },
    "el-colgado": { esencia: "ترى العالم من زاوية لا يراها أحد غيرك.", descripcion: "فيك صبر وروحانية واختلاف. تعرف كيف تنتظر اللحظة المناسبة وتجد المعنى حتى في التوقّف. وطريقة تفكيرك تفتح أعين الآخرين.", don: "نظرة فريدة.", reto: "الانتقال من الانتظار إلى الفعل." },
    "la-muerte": { esencia: "وُلدت من جديد مرات كثيرة، وفي كل مرة أقوى.", descripcion: "فيك شدّة وعمق وقدرة على التحوّل. لا تخشى النهايات، لأنك تعرف أنها تفسح المكان للجديد. وحياتك قصة ولادات متجدّدة.", don: "قوة التحوّل.", reto: "أن تترك ما انتهى دون شعور بالذنب." },
    "la-templanza": { esencia: "هدوؤك دواء للآخرين.", descripcion: "فيك اتزان وصبر وروح مصالحة. تعرف كيف تمزج الأضداد وتجد الحلّ الوسط. وحيث يوجد خلاف، تحمل أنت السلام.", don: "الشفاء والتوفيق.", reto: "أن تعبّر عن غضبك أيضًا حين يلزم." },
    "el-diablo": { esencia: "جاذبيتك لا تُقاوَم.", descripcion: "فيك شغف وسحر وجرأة على رغباتك. لديك طاقة تجذب، وتعرف جانبك المظلم جيدًا، وهذا ما يجعلك أصيلًا. وتعيش بكثافة.", don: "جاذبية آسرة.", reto: "ألّا يقيّدك شيء ولا أحد." },
    "la-torre": { esencia: "حين تصل، يتغيّر كل شيء.", descripcion: "فيك أصالة وصراحة وروح ثورية. لا تحتمل الزيف ولا تخاف من هدم ما لا ينفع. وعشت هزّات جعلتك صلبًا لا ينكسر.", don: "الحقيقة التي تحرّر.", reto: "أن تبني بعد الهدم." },
    "la-estrella": { esencia: "أنت الأمل: تلمع حتى في أحلك الليالي.", descripcion: "فيك تفاؤل وإلهام وإيمان بالخير. لديك نور خاص يداوي الآخرين، وتجد دائمًا أسبابًا للتفاؤل. وأحلامك تجد طريقها.", don: "بثّ الأمل.", reto: "أن تؤمن بنفسك بقدر إيمانك بالآخرين." },
    "la-luna": { esencia: "فيك سحر وغموض: أحلامك تحدّثك.", descripcion: "فيك حدس ورهافة وخيال واسع. تشعر بما لا يُرى، وتحلم كثيرًا، ولديك عالم داخلي هائل. وإبداعك بلا حدود.", don: "صلة عميقة بما لا يُرى.", reto: "أن تميّز بين مخاوفك وحدسك." },
    "el-sol": { esencia: "أنت نور خالص: حيثما حللت، أشرق كل شيء.", descripcion: "فيك فرح وكرم وحيوية. طاقتك معدية، وضحكتك تُسمع، وحضورك يُشعر الجميع بالراحة. والحياة تبتسم لك لأنك تبتسم لها.", don: "الفرح المعدي.", reto: "أن تسمح لنفسك بالأيام الرمادية أيضًا." },
    "el-juicio": { esencia: "تسمع نداءك وتولد من جديد بهدف واضح.", descripcion: "فيك وعي وحزم ورسالة واضحة. تعرف كيف تتعلّم من الماضي وتنهض أقوى. وتساعد الآخرين على الاستيقاظ.", don: "اليقظة والبعث من جديد.", reto: "أن تسامح نفسك على الماضي." },
    "el-mundo": { esencia: "وُلدت لتُكمل الدوائر وتحتفل بإنجازاتك.", descripcion: "فيك امتلاء ورضا وروح مسافرة. تُنهي ما تبدؤه وتعرف كيف تستمتع بانتصاراتك. وتشعر بأنك في بيتك في أيّ مكان من العالم.", don: "الامتلاء.", reto: "أن تجرؤ على بدء الدورة التالية." },
  },
};

const HI: TextosTest = {
  ui: {
    etiqueta: "मुफ़्त टेस्ट · 1 मिनट",
    titulo: "आप कौन-सा टैरो कार्ड हैं?",
    intro: "दिल से जवाब दें, ज़्यादा सोचे बिना। आख़िर में सिबिला बताएगी कि 22 मेजर आर्काना में से कौन-सा कार्ड आपके सार को दर्शाता है।",
    metaTitulo: "आप कौन-सा टैरो कार्ड हैं? मुफ़्त टेस्ट",
    metaDescripcion: "6 सवालों के जवाब दें और जानें कि टैरो के 22 मेजर आर्काना में से आप कौन हैं: आपका सार, आपकी ख़ूबी और आपकी चुनौती। मुफ़्त, 1 मिनट में।",
    ogDescripcion: "6 सवाल, 1 मिनट। अपना मेजर आर्काना जानें।",
    inicio: "होम",
    pregunta: "सवाल {n} / {total}",
    atras: "← पीछे",
    eligiendo: "कार्ड आपका कार्ड चुन रहे हैं…",
    tuCartaEs: "आपका कार्ड है",
    aAlguien: "किसी को मिला",
    tuDon: "आपकी ख़ूबी",
    tuReto: "आपकी चुनौती",
    compartirTitulo: "शेयर करें और जानें कि आपके दोस्त कौन-से कार्ड हैं",
    compartirTexto: "मेरा कार्ड है {carta} 🔮 \"{esencia}\" आप कौन-सा टैरो कार्ड हैं?",
    codigoAviso: "आपके लिंक में आपका कोड है: कोई इससे साइन अप करे तो आप दोनों को गिफ़्ट क्रेडिट मिलेंगे।",
    leerSignificado: "{carta} का पूरा अर्थ पढ़ें →",
    repetir: "टेस्ट दोबारा करें",
    ctaTitulo: "अब टैरो से कुछ पूछिए",
    ctaTexto: "आपका कार्ड बताता है कि आप कौन हैं। एक स्प्रेड बताता है कि आगे क्या है: प्यार, काम, वह फ़ैसला जो मन में घूम रहा है। सिबिला उसे आपके लिए पढ़ती है।",
    ctaBoton: "मेरी मुफ़्त रीडिंग",
    yTu: "और आप? आप कौन-सा कार्ड हैं?",
    yTuTexto: "6 सवाल, 1 मिनट। जानें कि 22 मेजर आर्काना में से कौन-सा कार्ड आपके सार को दर्शाता है।",
    hacerTest: "मुफ़्त टेस्ट शुरू करें",
    resultadoMetaTitulo: "{carta}: टेस्ट का नतीजा — आप कौन-सा टैरो कार्ड हैं?",
    resultadoOgTitulo: "मेरा कार्ड है {carta} ✨ आप कौन-सा टैरो कार्ड हैं?",
    resultadoOgDescripcion: "{esencia} 1 मिनट में टेस्ट करें।",
    imagenEtiqueta: "आप कौन-सा कार्ड हैं?",
    imagenTitulo: "मेरा कार्ड: {carta}",
    imagenPie: "टेस्ट करें और अपना कार्ड जानें",
    whatsapp: "WhatsApp पर शेयर करें",
    imagenHistorias: "स्टोरी के लिए इमेज",
    copiar: "लिंक कॉपी करें",
    copiado: "लिंक कॉपी हो गया!",
  },
  preguntas: [
    { texto: "आपके पास पूरा शनिवार ख़ाली है। आप क्या करेंगे?", opciones: ["बिना किसी प्लान के बाहर निकलना, देखें क्या मिलता है", "घर पर मोमबत्तियों, किताब या सीरीज़ के साथ", "अपने लोगों को इकट्ठा करके कुछ स्वादिष्ट पकाना", "अपने प्रोजेक्ट आगे बढ़ाना; ख़ाली समय सोना है"] },
    { texto: "जब कोई मुश्किल आती है, तो आप…", opciones: ["उसका सीधे सामना करते हैं, तुरंत", "चुपचाप सोचते हैं जब तक समझ न आ जाए", "किसी जानकार से सलाह लेते हैं", "भरोसा रखते हैं कि ज़िंदगी सब ठीक कर देगी"] },
    { texto: "किसी इंसान में आपको सबसे ज़्यादा क्या पसंद है?", opciones: ["वफ़ादारी", "ईमानदारी, चाहे चुभे", "रहस्य और गहराई", "आज़ाद और सच्चा होना"] },
    { texto: "आपके दोस्त कहते हैं कि आप…", opciones: ["तीव्र हैं: हर चीज़ पूरी शिद्दत से जीते हैं", "ग्रुप के समझदार इंसान हैं", "ख़ुशी हैं: जहाँ जाते हैं, रोशनी होती है", "हर समस्या का हल हैं"] },
    { texto: "वह प्रतीक चुनें जो आपको सबसे ज़्यादा खींचता है:", opciones: ["🔥 जलती मोमबत्ती", "🌕 पूर्णिमा का चाँद", "🗝️ एक पुरानी चाबी", "🧭 एक कंपास"] },
    { texto: "इस साल आपको सबसे ज़्यादा किस चीज़ की ज़रूरत है?", opciones: ["एक नई शुरुआत", "प्यार", "स्थिरता और पैसा", "मन की शांति"] },
  ],
  resultados: {
    "el-loco": { esencia: "आपकी आत्मा आज़ाद है: जहाँ दूसरे झिझकते हैं, वहाँ आप हिम्मत करते हैं।", descripcion: "आप सहज, रोमांच-प्रेमी और जिज्ञासु हैं। शून्य से शुरू करना या रास्ता बदलना आपको डराता नहीं, क्योंकि आपको भरोसा है कि चलते-चलते राह खुलती है। आपका हल्कापन दूसरों में भी फैल जाता है।", don: "शुरुआत करने का साहस।", reto: "छलाँग से पहले थोड़ा देख लेना।" },
    "el-mago": { esencia: "आपमें विचारों को हक़ीक़त में बदलने की ताक़त है।", descripcion: "आप होशियार, कुशल और हल निकालने वाले हैं। आपमें कई चीज़ों का हुनर है और बात समझाने व मनाने की ख़ास क्षमता है। जब किसी चीज़ पर ध्यान लगाते हैं, उसे पा लेते हैं।", don: "इच्छा को साकार करने की ताक़त।", reto: "अपनी प्रतिभा को हज़ार चीज़ों में न बिखेरना।" },
    "la-sacerdotisa": { esencia: "आप वे बातें जानते हैं जो किसी ने नहीं बताईं: आपका अंतर्ज्ञान चूकता नहीं।", descripcion: "आप संकोची, गहरे और रहस्यमय हैं। बोलने से ज़्यादा सुनते हैं और वह भाँप लेते हैं जो दूसरे छिपाते हैं। आपके पूर्वाभास अक्सर सही निकलते हैं।", don: "बहुत गहरा अंतर्ज्ञान।", reto: "अपनी भावना पर भरोसा करना और उसे खुलकर कहना।" },
    "la-emperatriz": { esencia: "जहाँ आप होते हैं, वहाँ सब कुछ खिल उठता है।", descripcion: "आप स्नेही, रचनात्मक और उदार हैं। आप देखभाल करते हैं, पोषण देते हैं और लोगों को घर जैसा महसूस कराते हैं। सुंदरता और छोटी-छोटी ख़ुशियों के लिए आपकी ख़ास पसंद है।", don: "जो भी छूते हैं, उसे बढ़ाना।", reto: "ख़ुद का भी उसी प्यार से ख़याल रखना जो दूसरों को देते हैं।" },
    "el-emperador": { esencia: "आप चट्टान हैं: दूसरे आप पर टिकते हैं।", descripcion: "आप दृढ़, व्यवस्थित और रक्षक हैं। जहाँ अव्यवस्था हो, वहाँ आप व्यवस्था लाते हैं, और ज़िम्मेदारी से नहीं डरते। जब वादा करते हैं, तो निभाते हैं।", don: "टिकाऊ चीज़ें बनाना।", reto: "कभी-कभी नियंत्रण छोड़ देना।" },
    "el-sumo-sacerdote": { esencia: "आप वह मार्गदर्शक हैं जिनसे सब सलाह लेने आते हैं।", descripcion: "आप ज्ञानी, वफ़ादार और अपने मूल्यों के पक्के हैं। परंपराएँ, सीखना और अपना ज्ञान बाँटना आपके लिए मायने रखता है। लोग आपकी समझ पर भरोसा करते हैं।", don: "बाँटा हुआ ज्ञान।", reto: "बिना डर के नए रास्तों के लिए खुलना।" },
    "los-enamorados": { esencia: "आप पूरे दिल से प्यार करते हैं और आत्मा से चुनते हैं।", descripcion: "आप रोमांटिक, संवेदनशील और बहुत इंसानियत वाले हैं। आपके लिए रिश्ते ही सब कुछ हैं, और आप गहरे जुड़ाव बनाना जानते हैं। आपकी ज़िंदगी दिल के फ़ैसलों से बनी है।", don: "दूसरों से सच्चा जुड़ाव।", reto: "ख़ुद को भी चुनना।" },
    "el-carro": { esencia: "जब आप कुछ ठान लेते हैं, तो कुछ भी आपको रोक नहीं पाता।", descripcion: "आप दृढ़ निश्चयी, महत्वाकांक्षी और बहादुर हैं। अपने लक्ष्यों की ओर तेज़ी से बढ़ते हैं और रुकावटों के आगे हार नहीं मानते। आपकी इच्छाशक्ति क़ाबिल-ए-तारीफ़ है।", don: "हर हाल में आगे बढ़ना।", reto: "सिर्फ़ मंज़िल नहीं, रास्ते का भी मज़ा लेना।" },
    "la-fuerza": { esencia: "आपकी ताक़त कोमल है, पर कोई आपको हरा नहीं सकता।", descripcion: "आप बहादुर, धैर्यवान और दयालु हैं। आपने वह पार किया है जिसकी दूसरे कल्पना भी नहीं कर सकते, और वह दिल से किया, मुट्ठी से नहीं। आपकी मौजूदगी तूफ़ानों को शांत करती है।", don: "दिल की ताक़त।", reto: "मदद माँगना, उसे कमज़ोरी समझे बिना।" },
    "el-ermitano": { esencia: "आपकी भीतरी रोशनी दूसरों का रास्ता रोशन करती है।", descripcion: "आप चिंतनशील, ज्ञानी और स्वतंत्र हैं। ख़ुद को समझने के लिए आपको एकांत के पल चाहिए, और वहीं से आपके सबसे अच्छे जवाब आते हैं। आप सतह के पार देखते हैं।", don: "मौन का ज्ञान।", reto: "जब कुछ दुख दे, तो अकेले न पड़ जाना।" },
    "la-rueda-de-la-fortuna": { esencia: "क़िस्मत आपके पीछे चलती है: आपकी ज़िंदगी जादुई मोड़ों से भरी है।", descripcion: "आप लचीले, आशावादी और थोड़े अनिश्चित हैं। संयोग और क़िस्मत के झटके आपको ढूँढ लेते हैं, और आप बदलाव के साथ बहना जानते हैं। आपकी कहानी कभी उबाऊ नहीं होती।", don: "नियति के साथ बहना।", reto: "जब पहिया घूमे, तो पतवार थाम लेना।" },
    "la-justicia": { esencia: "आपकी बात में वज़न है: आप न्यायप्रिय और सच्चे हैं।", descripcion: "आप ईमानदार, संतुलित और तार्किक हैं। अन्याय बर्दाश्त नहीं करते और सही का साथ देते हैं, चाहे क़ीमत चुकानी पड़े। फ़ैसले के लिए लोग आप पर भरोसा करते हैं।", don: "साफ़ देख पाना कि क्या न्यायपूर्ण है।", reto: "ख़ुद के प्रति उतने ही दयालु होना जितने दूसरों के प्रति न्यायप्रिय हैं।" },
    "el-colgado": { esencia: "आप दुनिया को उस कोण से देखते हैं जिससे कोई और नहीं देखता।", descripcion: "आप धैर्यवान, आध्यात्मिक और अलग हैं। सही पल का इंतज़ार करना और ठहराव में भी अर्थ ढूँढना जानते हैं। आपके सोचने का ढंग दूसरों की आँखें खोल देता है।", don: "एक अनोखी नज़र।", reto: "इंतज़ार से काम की ओर बढ़ना।" },
    "la-muerte": { esencia: "आप कई बार नए सिरे से जन्मे हैं, और हर बार पहले से ज़्यादा मज़बूत।", descripcion: "आप तीव्र, गहरे और बदलाव लाने वाले हैं। अंत से नहीं डरते, क्योंकि जानते हैं कि वे नए के लिए जगह बनाते हैं। आपकी ज़िंदगी पुनर्जन्मों की कहानी है।", don: "ख़ुद को बदलने की ताक़त।", reto: "जो ख़त्म हो चुका, उसे बिना अपराधबोध के छोड़ना।" },
    "la-templanza": { esencia: "आपका सुकून दूसरों के लिए दवा है।", descripcion: "आप संतुलित, धैर्यवान और मेल कराने वाले हैं। विपरीतों को मिलाना और बीच का रास्ता ढूँढना जानते हैं। जहाँ टकराव हो, वहाँ आप शांति लाते हैं।", don: "घाव भरना और सामंजस्य लाना।", reto: "ज़रूरत हो तो अपना ग़ुस्सा भी ज़ाहिर करना।" },
    "el-diablo": { esencia: "आपका आकर्षण अटूट है।", descripcion: "आप जोशीले, मोहक और अपनी इच्छाओं से न डरने वाले हैं। आपमें एक खिंचाव भरी ऊर्जा है, और आप अपने अंधेरे पक्ष को अच्छी तरह जानते हैं, यही आपको सच्चा बनाता है। आप पूरी शिद्दत से जीते हैं।", don: "खींच लेने वाला आकर्षण।", reto: "किसी चीज़ या किसी इंसान को ख़ुद को बाँधने न देना।" },
    "la-torre": { esencia: "जब आप आते हैं, सब कुछ बदल जाता है।", descripcion: "आप सच्चे, बेबाक और क्रांतिकारी हैं। झूठ बर्दाश्त नहीं करते और जो काम न करे उसे गिराने से नहीं डरते। आपने ऐसे झटके झेले हैं जिन्होंने आपको अटूट बना दिया।", don: "मुक्त करने वाला सच।", reto: "गिराने के बाद बनाना।" },
    "la-estrella": { esencia: "आप उम्मीद हैं: सबसे अँधेरी रात में भी चमकते हैं।", descripcion: "आप आशावादी, प्रेरक और भरोसे से भरे हैं। आपमें एक ख़ास रोशनी है जो दूसरों को सुकून देती है, और आप हमेशा भरोसा रखने की वजह ढूँढ लेते हैं। आपके सपने अपना रास्ता बना लेते हैं।", don: "उम्मीद जगाना।", reto: "ख़ुद पर उतना ही भरोसा करना जितना दूसरों पर करते हैं।" },
    "la-luna": { esencia: "आप जादू और रहस्य हैं: आपके सपने आपसे बात करते हैं।", descripcion: "आप अंतर्ज्ञानी, संवेदनशील और कल्पनाशील हैं। जो दिखता नहीं उसे महसूस करते हैं, बहुत सपने देखते हैं और आपके भीतर एक विशाल दुनिया है। आपकी रचनात्मकता की कोई सीमा नहीं।", don: "अदृश्य से गहरा जुड़ाव।", reto: "अपने डर और अपने अंतर्ज्ञान में फ़र्क़ करना।" },
    "el-sol": { esencia: "आप शुद्ध रोशनी हैं: जहाँ जाते हैं, सब जगमगा उठता है।", descripcion: "आप ख़ुशमिज़ाज, उदार और ज़िंदादिल हैं। आपकी ऊर्जा संक्रामक है, आपकी हँसी गूँजती है और आपकी मौजूदगी सबको अच्छा महसूस कराती है। ज़िंदगी आप पर मुस्कुराती है क्योंकि आप उस पर मुस्कुराते हैं।", don: "फैलने वाली ख़ुशी।", reto: "ख़ुद को उदास दिनों की भी इजाज़त देना।" },
    "el-juicio": { esencia: "आप अपनी पुकार सुनते हैं और एक मक़सद के साथ नए सिरे से जागते हैं।", descripcion: "आप सजग, निर्णायक और एक स्पष्ट उद्देश्य वाले हैं। अतीत से सीखना और पहले से ज़्यादा मज़बूत होकर उठना जानते हैं। आप दूसरों को जगाने में मदद करते हैं।", don: "जागना और नया जन्म।", reto: "अतीत के लिए ख़ुद को माफ़ करना।" },
    "el-mundo": { esencia: "आप चक्र पूरे करने और अपनी उपलब्धियों का जश्न मनाने के लिए बने हैं।", descripcion: "आप परिपूर्ण, सफल और दिल से यात्री हैं। जो शुरू करते हैं उसे पूरा करते हैं और अपनी जीत का आनंद लेना जानते हैं। दुनिया में कहीं भी आप घर जैसा महसूस करते हैं।", don: "परिपूर्णता।", reto: "अगला चक्र शुरू करने की हिम्मत करना।" },
  },
};

const TEXTOS: Record<IdiomaTest, TextosTest> = { es: ES, en: EN, ar: AR, hi: HI };

export function textosTest(idioma: Idioma): TextosTest {
  return TEXTOS[idiomaTest(idioma)];
}
