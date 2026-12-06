import { idiomaDePublicacion } from "./abjad-comentarios";

/**
 * Reel 92 «La alineación» (y los que digan lo mismo): «escribe tu signo y te cuento qué planeta te acompaña en 2027».
 * Se responde con los dos tránsitos principales del signo en 2027, los mismos de la serie «2027 por signo»
 * (marketing/videos/87-2027-por-signo/redes.txt): astrología tropical en español y árabe, védica (rashi) en hindi.
 * Sin el modelo: tabla fija. Solo tendencias, sin promesas.
 */

type IdiomaAlineacion = "es" | "ar" | "hi";
type SignoId = "aries" | "tauro" | "geminis" | "cancer" | "leo" | "virgo" | "libra" | "escorpio" | "sagitario" | "capricornio" | "acuario" | "piscis";

export const TRANSITOS_2027: Record<SignoId, Record<IdiomaAlineacion, [string, string]>> = {
  aries: { es: ["🪐 Saturno y Neptuno en tu signo (madurar · saber quién quieres ser)", "♃ Júpiter en Leo, hasta agosto (amor · creatividad · disfrutar)"], ar: ["🪐 زحل ونبتون في برجك (النضج · أن تعرف من تريد أن تكون)", "♃ المشتري في الأسد حتى أغسطس (الحب · الإبداع · متعة الحياة)"], hi: ["🪐 साल के बीच शनि मेष में (साढ़ेसाती का सबसे अहम दौर)", "💪 घबराइए नहीं (मेहनत · धैर्य · मज़बूत नींव)"] },
  tauro: { es: ["♃ Júpiter en Leo, hasta agosto (casa · familia · raíces)", "♅ Urano mueve tu dinero (nuevas formas de ganar)"], ar: ["♃ المشتري في الأسد حتى أغسطس (البيت · العائلة · الجذور)", "♅ أورانوس يحرّك مالك (طرق جديدة للكسب)"], hi: ["🪐 साल के बीच शनि मेष में (साढ़ेसाती की शुरुआत)", "💰 घबराइए नहीं (खर्चों पर नज़र · भीतर की तैयारी)"] },
  geminis: { es: ["♅ Urano en tu signo (reinvención · sorpresas)", "♃ Júpiter en Leo, hasta agosto (aprender · escribir · viajar)"], ar: ["♅ أورانوس في برجك (تجدّد · مفاجآت)", "♃ المشتري في الأسد حتى أغسطس (تعلّم · كتابة · سفر)"], hi: ["🪐 शनि लाभ भाव में (मेहनत का फल · नए संपर्क)", "♃ गुरु कर्क में (धन · परिवार)"] },
  cancer: { es: ["🪐 Saturno en tu carrera (metas · reconocimiento)", "♃ Júpiter en Leo, hasta agosto (dinero · seguridad)"], ar: ["🪐 زحل في مسيرتك (أهداف · تقدير)", "♃ المشتري في الأسد حتى أغسطس (المال · الأمان)"], hi: ["♃ गुरु आपकी राशि में, उच्च के (आत्मविश्वास · अवसर)", "🪐 शनि कर्म भाव में (करियर · ज़िम्मेदारी · पहचान)"] },
  leo: { es: ["♃ Júpiter en tu signo (suerte · crecimiento · puertas)", "🌑 2 de agosto: eclipse en Leo (un antes y un después)"], ar: ["♃ المشتري في برجك (حظ · نمو · أبواب تُفتح)", "🌑 ٢ أغسطس: كسوف في الأسد (يُرى من مصر والسعودية)"], hi: ["🪐 शनि की ढैया खत्म (शनि भाग्य भाव में)", "♃ गुरु बारहवें भाव में (खर्च · यात्राएँ · आत्मचिंतन)"] },
  virgo: { es: ["♃ Agosto: Júpiter en tu signo (un ciclo nuevo de 12 años)", "♅ Urano en tu carrera (cambios que te liberan)"], ar: ["♃ أغسطس: المشتري في برجك (دورة جديدة من ١٢ سنة)", "♅ أورانوس في مسيرتك (تغييرات تحرّرك)"], hi: ["♃ गुरु लाभ भाव में (इच्छाएँ · नए दोस्त)", "🪐 साल के बीच शनि की ढैया (धैर्य का समय)"] },
  libra: { es: ["🪐 Saturno frente a ti (relaciones en serio)", "♃ Júpiter en Leo, hasta agosto (amistades · proyectos)"], ar: ["🪐 زحل مقابلك (علاقات بجدية)", "♃ المشتري في الأسد حتى أغسطس (صداقات · مشاريع)"], hi: ["♃ गुरु कर्म भाव में (करियर · नए मौके)", "🪐 शनि सप्तम भाव में (रिश्ते · साझेदारी)"] },
  escorpio: { es: ["♃ Júpiter en Leo, hasta agosto (carrera · visibilidad)", "🪐 Saturno en Aries (orden diario · hábitos)"], ar: ["♃ المشتري في الأسد حتى أغسطس (مسيرة · ظهور)", "🪐 زحل في الحمل (نظام يومي · عادات)"], hi: ["♃ गुरु भाग्य भाव में (यात्रा · पढ़ाई · किस्मत)", "🪐 शनि छठे भाव में (रुकावटें पीछे छूटती हैं)"] },
  sagitario: { es: ["♃ Júpiter en Leo, hasta agosto (viajes · estudios · horizontes)", "🪐 Saturno en Aries (amor y proyectos en serio)"], ar: ["♃ المشتري في الأسد حتى أغسطس (سفر · دراسة · آفاق)", "🪐 زحل في الحمل (حب ومشاريع بجدية)"], hi: ["🪐 शनि की ढैया खत्म (बोझ उतरता है)", "♃ गुरु आठवें भाव में (गहरे बदलाव)"] },
  capricornio: { es: ["🪐 Saturno en tu hogar (bases firmes · familia)", "🌕 Julio: eclipse en tu signo (una etapa se cierra)"], ar: ["🪐 زحل في بيتك (أسس ثابتة · عائلة)", "🌕 يوليو: خسوف في برجك (مرحلة تُغلق)"], hi: ["♃ गुरु सप्तम भाव में (विवाह · साझेदारी के योग)", "🪐 साल के बीच ढैया (घर और परिवार पर ध्यान)"] },
  acuario: { es: ["🌑 Febrero: eclipse en tu signo (renacer)", "♇ Plutón en Acuario (transformación profunda)"], ar: ["🌑 فبراير: كسوف في برجك (ولادة جديدة)", "♇ بلوتو في الدلو (تحوّل عميق)"], hi: ["🎉 साढ़ेसाती खत्म (साल के बीच शनि मेष में)", "♃ गुरु छठे भाव में (काम · मेहनत · अनुशासन)"] },
  piscis: { es: ["🌤️ Saturno salió de tu signo (lo más pesado quedó atrás)", "🪐 Saturno y Neptuno en Aries (dinero · valor propio)"], ar: ["🌤️ زحل خرج من برجك (الأثقل صار وراءك)", "🪐 زحل ونبتون في الحمل (المال · قيمتك)"], hi: ["🌤️ शनि राशि से निकलते हैं (साढ़ेसाती का आखिरी दौर)", "♃ गुरु पाँचवें भाव में (प्रेम · संतान · पढ़ाई)"] },
};

const SIGNOS: { id: SignoId; simbolo: string; es: string; ar: string; hi: string; nombres: string[] }[] = [
  { id: "aries", simbolo: "♈", es: "Aries", ar: "برج الحمل", hi: "मेष", nombres: ["aries", "belier", "الحمل", "मेष", "mesh", "mesha"] },
  { id: "tauro", simbolo: "♉", es: "Tauro", ar: "برج الثور", hi: "वृषभ", nombres: ["tauro", "taurus", "touro", "taureau", "الثور", "वृषभ", "vrishabh", "vrishabha"] },
  { id: "geminis", simbolo: "♊", es: "Géminis", ar: "برج الجوزاء", hi: "मिथुन", nombres: ["geminis", "gemini", "gemeos", "gemeaux", "الجوزاء", "الجوزا", "मिथुन", "mithun", "mithuna"] },
  { id: "cancer", simbolo: "♋", es: "Cáncer", ar: "برج السرطان", hi: "कर्क", nombres: ["cancer", "السرطان", "कर्क", "kark", "karka"] },
  { id: "leo", simbolo: "♌", es: "Leo", ar: "برج الأسد", hi: "सिंह", nombres: ["leo", "leao", "lion", "الاسد", "सिंह", "simha"] },
  { id: "virgo", simbolo: "♍", es: "Virgo", ar: "برج العذراء", hi: "कन्या", nombres: ["virgo", "virgem", "vierge", "العذراء", "العذرا", "कन्या", "kanya"] },
  { id: "libra", simbolo: "♎", es: "Libra", ar: "برج الميزان", hi: "तुला", nombres: ["libra", "الميزان", "तुला", "tula"] },
  { id: "escorpio", simbolo: "♏", es: "Escorpio", ar: "برج العقرب", hi: "वृश्चिक", nombres: ["escorpio", "escorpion", "scorpio", "escorpiao", "scorpion", "العقرب", "वृश्चिक", "vrishchik", "vrischik"] },
  { id: "sagitario", simbolo: "♐", es: "Sagitario", ar: "برج القوس", hi: "धनु", nombres: ["sagitario", "sagittarius", "sagittaire", "القوس", "धनु", "dhanu"] },
  { id: "capricornio", simbolo: "♑", es: "Capricornio", ar: "برج الجدي", hi: "मकर", nombres: ["capricornio", "capricorn", "capricorne", "الجدي", "मकर", "makar"] },
  { id: "acuario", simbolo: "♒", es: "Acuario", ar: "برج الدلو", hi: "कुंभ", nombres: ["acuario", "aquarius", "aquario", "verseau", "الدلو", "कुंभ", "कुम्भ", "kumbh", "kumbha"] },
  { id: "piscis", simbolo: "♓", es: "Piscis", ar: "برج الحوت", hi: "मीन", nombres: ["piscis", "pisces", "peixes", "poissons", "الحوت", "मीन", "meen", "meena"] },
];

/** Minúsculas, sin acentos latinos ni marcas árabes, y las formas de la alif unificadas (أ إ آ → ا). */
function normalizar(t: string) {
  return t
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[\u064b-\u065f\u0670\u0640]/g, "")
    .replace(/[أإآ]/g, "ا");
}

export function esPublicacionAlineacion(texto: string) {
  const t = normalizar(texto);
  return /(2027|٢٠٢٧)/.test(t) && /(alinea|تصطف|सीध में)/.test(t);
}

/** Signo del comentario: por símbolo o por nombre (es, en, pt, fr, árabe, hindi y su transliteración), el primero que aparece. */
export function signoDelComentario(texto: string): SignoId | null {
  const t = ` ${normalizar(texto)} `;
  let mejor: { id: SignoId; pos: number } | null = null;
  for (const s of SIGNOS) {
    const pos = [t.indexOf(s.simbolo), ...s.nombres.map((n) => t.search(new RegExp(`(?<![\\p{L}\\p{M}])${normalizar(n)}(?![\\p{L}\\p{M}])`, "u")))].filter((p) => p >= 0);
    if (pos.length && (!mejor || Math.min(...pos) < mejor.pos)) mejor = { id: s.id, pos: Math.min(...pos) };
  }
  return mejor?.id ?? null;
}

function idiomaDeRespuesta(comentario: string, publicacion: string): IdiomaAlineacion {
  if (/[\u0600-\u06ff]/.test(comentario)) return "ar";
  if (/[\u0900-\u097f]/.test(comentario)) return "hi";
  const sinEtiquetas = publicacion.replace(/#\S+/g, " ");
  if ((sinEtiquetas.match(/[\u0900-\u097f]/g) ?? []).length > (sinEtiquetas.match(/[A-Za-zÀ-ÿ]/g) ?? []).length) return "hi";
  return idiomaDePublicacion(publicacion) === "ar" ? "ar" : "es";
}

/** «♊ Géminis en 2027: ♅ Urano en tu signo (…) · ♃ Júpiter en Leo (…)» + invitación. null si el comentario no nombra un signo. */
export function respuestaAlineacion(comentario: string, publicacion: string, red: "instagram" | "facebook"): string | null {
  const id = signoDelComentario(comentario);
  if (!id) return null;
  const s = SIGNOS.find((x) => x.id === id)!;
  const L = idiomaDeRespuesta(comentario, publicacion);
  const [a, b] = TRANSITOS_2027[id][L];
  if (L === "ar") return `${s.simbolo} ${s.ar} في ٢٠٢٧: ${a} · ${b}. عامك شهرًا بشهر في عودتك الشمسية: الرابط ${red === "facebook" ? "الموجود في صفحتنا" : "في البايو"} 🔮`;
  if (L === "hi") return `${s.simbolo} ${s.hi} राशि, 2027: ${a} · ${b}। पूरा साल अपनी कुंडली में जानिए: लिंक ${red === "facebook" ? "हमारे पेज पर" : "बायो में"} 🔮`;
  return `${s.simbolo} ${s.es} en 2027: ${a} · ${b}. Tu año mes a mes, en tu revolución solar: enlace ${red === "facebook" ? "de nuestro perfil" : "en la bio"} 🔮`;
}
