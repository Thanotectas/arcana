/**
 * Textos de los videos de TikTok en árabe. No se publican desde aquí: sirven para que el cálculo reconozca qué
 * juego es (cada uno lleva la frase que lo activa: رقم حياتك, حساب الجُمَّل, أول حرف, توافق, 2027 + بطاقة).
 */
export const VIDEOS_TIKTOK: { id: string; titulo: string; texto: string; pide: string }[] = [
  { id: "numero-vida", titulo: "72 · رقم حياتك (número de vida)", pide: "fecha de nacimiento", texto: "🔢 تاريخ ميلادك يخفي رقمًا يرافقك طوال حياتك. اكتب تاريخ ميلادك في التعليقات (مثل: 14/03/1995) وسأحسب لك رقم حياتك #رقم_حياتك #علم_الأرقام" },
  { id: "nombre", titulo: "66 · قيمة اسمك (valor del nombre)", pide: "un nombre", texto: "اكتب اسمك في التعليقات 👇 وسيبيلا تحسب لك قيمته بحساب الجُمَّل (الأبجد) 🔮" },
  { id: "inicial", titulo: "65 · أول حرف (primera letra)", pide: "una letra", texto: "اكتب أول حرف فقط من اسم الشخص الذي يشغل بالك 👇 #علم_الحروف" },
  { id: "talento", titulo: "89 · موهبتك الخفية (talento oculto)", pide: "un nombre", texto: "اسمك يخفي موهبة لا يعرفها أحد ✨ اكتب اسمك في التعليقات 👇 وسيبيلا تحسب جذره بحساب الجُمَّل" },
  { id: "pareja", titulo: "61 · توافق (compatibilidad de nombres)", pide: "dos nombres", texto: "ليلى وقيس = 7 · روحان متصلتان 💞 اكتب اسمك واسم من تحب في التعليقات وسيبيلا تحسب توافقكما بحساب الجُمَّل #توافق" },
  { id: "que-carta", titulo: "Test · أيّ ورقة تاروت أنت؟ (6 respuestas A–D → carta)", pide: "6 letras (أ ب ج د o A–D)", texto: "أيّ ورقة تاروت أنت؟ 🔮 أجب عن الأسئلة الستة واكتب حروفك الستة في التعليقات (مثلًا: أ ج ب د أ ب)" },
  { id: "tres-tradiciones", titulo: "Post · تاريخ ميلادك في 3 تقاليد (fecha → occidental, védico y chino)", pide: "fecha de nacimiento", texto: "تاريخ ميلادك في 3 تقاليد 🌍✨ اكتب تاريخ ميلادك في التعليقات وستخبرك سيبيلا بأبراجك الثلاثة" },
  { id: "velitas", titulo: "93 · Velitas: tu vela según tu signo (español)", pide: "un signo", texto: "Esta noche es de velitas 🕯️ Comenta tu signo y te digo el color de tu vela y su intención" },
  { id: "alineacion", titulo: "92 · السماء تصطفّ (la alineación: signo → planetas 2027)", pide: "un signo", texto: "السماء تصطفّ الآن… وعامك أيضًا 🪐 اكتب برجك وأخبرك أيّ كوكب يرافقك في ٢٠٢٧" },
  { id: "tarot-2027", titulo: "91 · تاروتك لعام 2027 (tarot del año)", pide: "fecha de nacimiento", texto: "تاروتك لعام 2027 🃏 اكتب تاريخ ميلادك في التعليقات وسيبيلا تخبرك ببطاقتك لعام 2027" },
];

/** TikTok corta los comentarios largos (150 caracteres): se deja la cuenta y la primera frase, y la bio al final si cabe. */
export const LARGO_TIKTOK = 150;

export function acortarParaTiktok(respuesta: string): string {
  const arabe = (respuesta.match(/[\u0600-\u06ff]/g) ?? []).length > (respuesta.match(/[A-Za-zÀ-ÿ]/g) ?? []).length;
  const cola = arabe ? " 🔮 القراءة الكاملة في البايو" : " 🔮 Lectura completa en la bio";
  const texto = respuesta.replace(/\s+/g, " ").trim();
  if ([...texto].length <= LARGO_TIKTOK) return texto;
  // Frases enteras desde el principio (la primera lleva la cuenta), tantas como quepan con la bio al final.
  const frases = texto.match(/[^.!؟?。।]+[.!؟?。।]*\s*/g) ?? [texto];
  const largo = (t: string) => [...t].length;
  let base = "";
  for (const f of frases) {
    if (largo(base + f) + largo(cola) > LARGO_TIKTOK) break;
    base += f;
  }
  base = base.trim();
  if (!base) base = [...texto].slice(0, LARGO_TIKTOK - 1).join("").trimEnd() + "…";
  return [...(base + cola)].length <= LARGO_TIKTOK ? base + cola : base;
}
