import type { Elemento } from "./calculo";

/**
 * Lectura del nombre sin cuenta: los textos fijos que se ven apenas se escribe el nombre (no usan IA y salen siempre).
 * Solo en los mercados donde se prueba. Los demás idiomas siguen pidiendo la cuenta, como antes.
 */
export const MERCADOS_NOMBRE = ["ar", "es"] as const;
export type MercadoNombre = (typeof MERCADOS_NOMBRE)[number];

export function mercadoNombre(idioma: unknown): MercadoNombre | null {
  return (MERCADOS_NOMBRE as readonly unknown[]).includes(idioma) ? (idioma as MercadoNombre) : null;
}

/** Cookie con el nombre de quien va a crear su cuenta para guardarlo. La pone el navegador al tocar el botón y dura un día. */
export const COOKIE_NOMBRE = "arcana_nombre";

export interface TextosNombreLibre {
  intro: string;
  boton: string;
  sibila: string;
  leyendo: string;
  /** Una por raíz (1 a 9): el don y lo que pide cuidar. */
  raices: readonly string[];
  /** Según el elemento de la letra inicial; {letra} es la letra árabe. */
  inicial: Record<Elemento, string>;
  compartir: string;
  /** Texto alterno de la imagen para compartir. */
  imagenAlt: string;
  preparando: string;
  whatsapp: string;
  copiado: string;
  /** Lo que se manda junto a la imagen; {n} es el número. */
  mensaje: string;
  /** Dentro de la imagen. */
  imagenNumero: string;
  imagenReto: string;
  guardarTitulo: string;
  guardarTexto: string;
  guardarBoton: string;
  otro: string;
  esperabaTitulo: string;
  esperabaTexto: string;
}

export const TEXTOS_NOMBRE_LIBRE: Record<MercadoNombre, TextosNombreLibre> = {
  es: {
    intro: "Escribe tu nombre y mira cuánto suma en letras árabes. Es gratis y no necesitas cuenta.",
    boton: "Ver el número de mi nombre",
    sibila: "Sibila te dice",
    leyendo: "Sibila está mirando tus letras…",
    raices: [
      "Abres camino. Donde otros esperan, tú das el primer paso. Tu lección es no cargarlo todo a solas.",
      "Unes a la gente. Notas lo que siente cada quien antes de que lo diga. Tu lección es pedir para ti lo que das a los demás.",
      "Tu voz mueve cosas. Cuando cuentas algo, la gente se queda a escuchar. Tu lección es terminar lo que empiezas con tanta luz.",
      "Eres suelo firme. Quien te tiene cerca descansa. Tu lección es dejar que algo cambie sin sentir que se cae.",
      "Necesitas aire y movimiento. Aprendes viviendo, no mirando. Tu lección es quedarte cuando algo sí vale la pena.",
      "Cuidas sin que te lo pidan. Tu casa es refugio para otros. Tu lección es tratarte con la misma ternura.",
      "Miras hacia adentro. Ves lo que otros pasan por alto. Tu lección es dejar entrar a alguien en ese silencio.",
      "Tienes fuerza para construir. Lo que decides, lo sostienes. Tu lección es soltar el control de vez en cuando.",
      "Das con la mano abierta. Entiendes a gente muy distinta. Tu lección es cerrar etapas sin culpa.",
    ],
    inicial: {
      fuego: "Tu nombre empieza con {letra}, letra de fuego: amas de frente y se te nota. Necesitas admiración, y que nadie te apague el entusiasmo.",
      aire: "Tu nombre empieza con {letra}, letra de aire: amas con palabras y enamoras conversando. Necesitas libertad, y que te escuchen de verdad.",
      agua: "Tu nombre empieza con {letra}, letra de agua: amas hondo y en silencio, y sientes más de lo que dices. Necesitas ternura y confianza.",
      tierra: "Tu nombre empieza con {letra}, letra de tierra: amas con hechos, despacio y para quedarte. Necesitas constancia y promesas cumplidas.",
    },
    compartir: "Compartir mi nombre",
    imagenAlt: "Tu nombre en letras árabes, con su número",
    preparando: "Preparando tu imagen…",
    whatsapp: "WhatsApp",
    copiado: "Copiado",
    mensaje: "Mi nombre suma {n} en letras árabes. ¿Y el tuyo?",
    imagenNumero: "El número de mi nombre",
    imagenReto: "¿Y el tuyo?",
    guardarTitulo: "Tu nombre guarda más",
    guardarTexto: "En tu lectura entera, Sibila recorre cada letra, lo que te sobra, lo que te falta y qué preguntarte esta semana. Crea tu cuenta gratis: te regalamos {regalo} créditos y esta lectura usa {costo}.",
    guardarBoton: "Guardar mi nombre y leerlo entero",
    otro: "Probar otro nombre",
    esperabaTitulo: "Tu nombre te estaba esperando",
    esperabaTexto: "Tu lectura entera queda guardada en tu cuenta.",
  },
  ar: {
    intro: "اكتب اسمك واكتشف قيمته بحساب الجُمَّل. مجانًا ومن دون تسجيل.",
    boton: "اكتشف قيمة اسمي",
    sibila: "تقول لك سيبيلا",
    leyendo: "سيبيلا تتأمل حروفك…",
    raices: [
      "اسمك يفتح الطريق. حين ينتظر الآخرون، تأتي الخطوة الأولى منك. ودرسك ألا تحمل كل شيء وحدك.",
      "اسمك يجمع الناس. تلتقط مشاعر من حولك قبل أن ينطقوا بها. ودرسك أن تطلب لنفسك ما تعطيه لغيرك.",
      "لكلامك أثر. حين تحكي يصغي الناس. ودرسك أن تُكمل ما تبدؤه بكل هذا الشغف.",
      "اسمك أرض ثابتة. من يقترب منك يشعر بالاطمئنان. ودرسك أن تقبل التغيير دون خوف.",
      "اسمك يحب الهواء والحركة. تتعلم بالتجربة لا بالمشاهدة. ودرسك أن تبقى حين يستحق الأمر البقاء.",
      "اسمك يرعى قبل أن يُطلب منه. وبيتك ملاذ لمن تحب. ودرسك أن تعامل نفسك بالحنان نفسه.",
      "اسمك ينظر إلى الداخل. ترى ما يغفل عنه غيرك. ودرسك أن تفتح باب هذا الصمت لمن تثق به.",
      "في اسمك قوة البناء. ما تقرره تثبت عليه. ودرسك أن ترخي قبضتك من حين إلى آخر.",
      "اسمك يعطي بيد مفتوحة. تفهم أناسًا مختلفين جدًا. ودرسك أن تطوي الصفحات القديمة بلا شعور بالذنب.",
    ],
    inicial: {
      fuego: "يبدأ اسمك بحرف {letra}، وهو حرف ناري: تحب بوضوح ويظهر ذلك عليك. تحتاج إلى التقدير، وإلى من لا يطفئ حماسك.",
      aire: "يبدأ اسمك بحرف {letra}، وهو حرف هوائي: تحب بالكلام، وتأسر القلوب بالحديث. تحتاج إلى الحرية، وإلى من يصغي إليك حقًا.",
      agua: "يبدأ اسمك بحرف {letra}، وهو حرف مائي: تحب بعمق وفي صمت، وتشعر أكثر مما تقول. تحتاج إلى الحنان والثقة.",
      tierra: "يبدأ اسمك بحرف {letra}، وهو حرف ترابي: تحب بالأفعال، على مهل ولتبقى. تحتاج إلى الثبات، وإلى وعود تُوفى.",
    },
    compartir: "شارك اسمي",
    imagenAlt: "اسمك بحروفه وقيمته بحساب الجُمَّل",
    preparando: "نجهّز صورتك…",
    whatsapp: "واتساب",
    copiado: "تم النسخ",
    mensaje: "قيمة اسمي {n} بحساب الجُمَّل. وكم قيمة اسمك؟",
    imagenNumero: "قيمة اسمي بحساب الجُمَّل",
    imagenReto: "وكم قيمة اسمك؟",
    guardarTitulo: "اسمك يحمل المزيد",
    guardarTexto: "في قراءتك الكاملة تمر سيبيلا على كل حرف: ما يغلب عليك، وما ينقصك، وما يستحق أن تسأل نفسك عنه هذا الأسبوع. أنشئ حسابك مجانًا: لك {regalo} نقاط هدية، وهذه القراءة تستخدم {costo} منها.",
    guardarBoton: "احفظ اسمي واقرأه كاملًا",
    otro: "جرّب اسمًا آخر",
    esperabaTitulo: "اسمك كان في انتظارك",
    esperabaTexto: "تبقى قراءتك الكاملة محفوظة في حسابك.",
  },
};
