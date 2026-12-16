import type { Idioma } from "@/lib/i18n/idiomas";
import { TAROT_ARCANA } from "@/lib/tarot/arcana";
import { MAZO, type CartaTarot } from "@/lib/tarot/deck";
import { nombreCarta, palabrasCarta } from "@/lib/juego/cartas-idiomas";
import { idiomaConversacion } from "./respuestas-fijas";
import { idiomaDePublicacion } from "./abjad-comentarios";
import { fechaDelComentario } from "./nacimiento-comentarios";

/**
 * Comentarios con la fecha de nacimiento en el reel «tu carta de 2027» (tarot del año, mazo Arcana · Los 22 Umbrales).
 * La carta se calcula aquí, nunca con el modelo, con el método clásico de la carta del año: día + mes de nacimiento +
 * el año que empieza (2027), y se suman las cifras hasta que quede en 22 o menos. Con 2027 el resultado siempre cae
 * entre 5 y 17 (2029 → 13 … 2070 → 9). No hace falta el año de nacimiento: «14/03» basta.
 */
export const ANIO_TAROT = 2027;

/** ¿La publicación es del tarot de 2027? Debe nombrar el año y el tarot o «carta». */
export function esPublicacionTarotAnio(texto: string) {
  const t = texto.normalize("NFC").replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));
  return /2027/.test(t) && /tarot|carta|card|carte|kart|بطاقة|بطاقتك|التاروت|कार्ड|टैरो/i.test(t);
}

export interface DiaMes {
  dia: number;
  mes: number;
  /** Como lo escribió la persona (con cifras latinas). */
  mostrada: string;
}

const MESES_TEXTO: [number, RegExp][] = [
  [1, /enero|january|janvier|janeiro|ocak|يناير|كانون الثاني|जनवरी/i],
  [2, /febrero|february|février|fevrier|fevereiro|şubat|subat|فبراير|شباط|फ़रवरी|फरवरी/i],
  [3, /marzo|march|mars|março|marco|mart|مارس|آذار|मार्च/i],
  [4, /abril|april|avril|nisan|أبريل|ابريل|نيسان|अप्रैल/i],
  [5, /mayo|may|mai|maio|mayıs|mayis|مايو|أيار|मई/i],
  [6, /junio|june|juin|junho|haziran|يونيو|حزيران|जून/i],
  [7, /julio|july|juillet|julho|temmuz|يوليو|تموز|जुलाई/i],
  [8, /agosto|august|août|aout|ağustos|agustos|أغسطس|آب|अगस्त/i],
  [9, /septiembre|setiembre|september|septembre|setembro|eylül|eylul|سبتمبر|أيلول|सितंबर/i],
  [10, /octubre|october|octobre|outubro|ekim|أكتوبر|اكتوبر|تشرين الأول|अक्टूबर/i],
  [11, /noviembre|november|novembre|novembro|kasım|kasim|نوفمبر|تشرين الثاني|नवंबर/i],
  [12, /diciembre|december|décembre|decembre|dezembro|aralık|aralik|ديسمبر|كانون الأول|दिसंबर/i],
];

/**
 * Día y mes de nacimiento del comentario: una fecha completa (13/02/1974, 13 de febrero de 1974…) o solo día y mes
 * (13/02, 13-2, 13 de febrero, 13 فبراير). null si no hay una sola fecha clara.
 */
export function diaMesDelComentario(texto: string): DiaMes | null {
  const completa = fechaDelComentario(texto);
  if (completa) return { dia: completa.dia, mes: completa.mes, mostrada: completa.mostrada };
  const t = texto.normalize("NFC").replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660)).replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
  // Solo dos números: 13/02, 13-2, 13.02 (sin un tercero pegado, que sería un año incompleto o un teléfono).
  const numeros = t.match(/\d+/g) ?? [];
  const m = t.match(/(?<!\d)(\d{1,2})\s*[/\-.]\s*(\d{1,2})(?![\d/\-.])/);
  if (m && numeros.length === 2) {
    const [a, b] = [Number(m[1]), Number(m[2])];
    if (a >= 1 && b >= 1 && a <= 31 && b <= 12) return { dia: a, mes: b, mostrada: `${a}/${b}` };
    if (a >= 1 && b >= 1 && a <= 12 && b <= 31) return { dia: b, mes: a, mostrada: `${a}/${b}` };
    return null;
  }
  // 13 de febrero · 13 فبراير · 13 मार्च
  const d = t.match(/(?<!\d)(\d{1,2})(?!\d)/);
  if (d && numeros.length === 1) {
    const dia = Number(d[1]);
    const meses = MESES_TEXTO.filter(([, re]) => re.test(t)).map(([n]) => n);
    if (dia >= 1 && dia <= 31 && meses.length === 1) return { dia, mes: meses[0], mostrada: `${dia}/${meses[0]}` };
  }
  return null;
}

const sumaCifras = (n: number) => String(n).split("").reduce((s, c) => s + Number(c), 0);

/** Pasos de la cuenta y la carta del año (mazo Arcana) para un día y mes. */
export function cartaDelAnio(f: Pick<DiaMes, "dia" | "mes">, anio = ANIO_TAROT): { pasos: number[]; carta: CartaTarot } {
  const pasos = [f.dia + f.mes + anio];
  while (pasos[pasos.length - 1] > 22) pasos.push(sumaCifras(pasos[pasos.length - 1]));
  const final = pasos[pasos.length - 1];
  const numero = final === 22 ? 0 : final;
  return { pasos, carta: TAROT_ARCANA.find((c) => c.numero === numero)! };
}

/** La carta colectiva del año: las cifras de 2027 (2 + 0 + 2 + 7 = 11 · La Balanza). */
export function cartaColectiva(anio = ANIO_TAROT) {
  let n = sumaCifras(anio);
  while (n > 22) n = sumaCifras(n);
  return TAROT_ARCANA.find((c) => c.numero === (n === 22 ? 0 : n))!;
}

type Textos = { nombre: string; frase: string };
/**
 * Nombre de cada carta del mazo Arcana y una frase para el año, en los idiomas de las cuentas que publican el reel.
 * Las cartas posibles con 2027 van de la 5 a la 17; las demás tienen nombre para que la tabla esté completa.
 */
const ARCANA_IDIOMAS: Record<number, Partial<Record<Idioma, Textos>>> = {
  0: { es: { nombre: "El Viajero", frase: "" }, ar: { nombre: "المسافر", frase: "" }, hi: { nombre: "यात्री", frase: "" }, en: { nombre: "The Traveler", frase: "" } },
  1: { es: { nombre: "El Alquimista", frase: "" }, ar: { nombre: "الخيميائي", frase: "" }, hi: { nombre: "कीमियागर", frase: "" }, en: { nombre: "The Alchemist", frase: "" } },
  2: { es: { nombre: "La Sibila", frase: "" }, ar: { nombre: "سيبيلا", frase: "" }, hi: { nombre: "सिबिला", frase: "" }, en: { nombre: "The Sibyl", frase: "" } },
  3: { es: { nombre: "El Jardín", frase: "" }, ar: { nombre: "الحديقة", frase: "" }, hi: { nombre: "बगीचा", frase: "" }, en: { nombre: "The Garden", frase: "" } },
  4: { es: { nombre: "El Guardián", frase: "" }, ar: { nombre: "الحارس", frase: "" }, hi: { nombre: "संरक्षक", frase: "" }, en: { nombre: "The Guardian", frase: "" } },
  5: {
    es: { nombre: "El Maestro", frase: "un año para aprender, buscar guía y compartir lo que sabes" },
    ar: { nombre: "المعلّم", frase: "عامٌ للتعلّم، والبحث عن مرشد، ومشاركة ما تعرفه" },
    hi: { nombre: "गुरु", frase: "सीखने, मार्गदर्शन पाने और अपना ज्ञान बाँटने का साल" },
    en: { nombre: "The Teacher", frase: "a year to learn, seek guidance and share what you know" },
  },
  6: {
    es: { nombre: "El Encuentro", frase: "un año de elecciones del corazón y encuentros que importan" },
    ar: { nombre: "اللقاء", frase: "عامٌ لاختيارات القلب واللقاءات التي تُغيّر" },
    hi: { nombre: "मिलन", frase: "दिल के फ़ैसलों और अहम मुलाक़ातों का साल" },
    en: { nombre: "The Encounter", frase: "a year of heartfelt choices and meetings that matter" },
  },
  7: {
    es: { nombre: "El Impulso", frase: "un año para avanzar con decisión hacia lo que quieres" },
    ar: { nombre: "الاندفاع", frase: "عامٌ للمضيّ بثقة نحو ما تريده" },
    hi: { nombre: "आवेग", frase: "पूरे इरादे के साथ अपने लक्ष्य की ओर बढ़ने का साल" },
    en: { nombre: "The Drive", frase: "a year to move forward with determination" },
  },
  8: {
    es: { nombre: "La Serena", frase: "un año de fuerza tranquila: la paciencia será tu poder" },
    ar: { nombre: "السكينة", frase: "عامُ القوة الهادئة: صبرك هو قوّتك" },
    hi: { nombre: "सौम्या", frase: "शांत शक्ति का साल: धैर्य ही आपकी ताक़त होगा" },
    en: { nombre: "The Serene One", frase: "a year of quiet strength: patience will be your power" },
  },
  9: {
    es: { nombre: "La Linterna", frase: "un año para mirar hacia dentro y encontrar tus propias respuestas" },
    ar: { nombre: "الفانوس", frase: "عامٌ للنظر إلى الداخل وإيجاد إجاباتك بنفسك" },
    hi: { nombre: "लालटेन", frase: "भीतर झाँकने और अपने जवाब ख़ुद खोजने का साल" },
    en: { nombre: "The Lantern", frase: "a year to look within and find your own answers" },
  },
  10: {
    es: { nombre: "La Rueda del Cielo", frase: "un año de giros y oportunidades: prepárate para el cambio" },
    ar: { nombre: "عجلة السماء", frase: "عامُ التحوّلات والفرص: استعدّ للتغيير" },
    hi: { nombre: "आकाश का चक्र", frase: "बदलावों और नए मौक़ों का साल: परिवर्तन के लिए तैयार रहिए" },
    en: { nombre: "The Wheel of the Sky", frase: "a year of turns and opportunities: get ready for change" },
  },
  11: {
    es: { nombre: "La Balanza", frase: "un año para equilibrar tu vida y decidir con claridad" },
    ar: { nombre: "الميزان", frase: "عامٌ لتحقيق التوازن في حياتك والاختيار بوضوح" },
    hi: { nombre: "तराज़ू", frase: "जीवन में संतुलन और साफ़ फ़ैसलों का साल" },
    en: { nombre: "The Scales", frase: "a year to balance your life and decide with clarity" },
  },
  12: {
    es: { nombre: "El Suspendido", frase: "un año para hacer una pausa y ver todo con otros ojos" },
    ar: { nombre: "المعلَّق", frase: "عامٌ للتوقّف قليلًا ورؤية الأمور بعين جديدة" },
    hi: { nombre: "ठहराव", frase: "रुककर हर चीज़ को नई नज़र से देखने का साल" },
    en: { nombre: "The Suspended One", frase: "a year to pause and see everything with new eyes" },
  },
  13: {
    es: { nombre: "La Metamorfosis", frase: "un año para cerrar etapas y renacer más fuerte" },
    ar: { nombre: "التحوّل", frase: "عامٌ لإغلاق المراحل والولادة من جديد أقوى" },
    hi: { nombre: "रूपांतरण", frase: "पुराने दौर ख़त्म कर और मज़बूत होकर उभरने का साल" },
    en: { nombre: "The Metamorphosis", frase: "a year to close chapters and be reborn stronger" },
  },
  14: {
    es: { nombre: "El Río", frase: "un año para fluir, sanar y encontrar tu medida justa" },
    ar: { nombre: "النهر", frase: "عامٌ للانسياب، والتعافي، وإيجاد توازنك" },
    hi: { nombre: "नदी", frase: "बहने, ठीक होने और अपना संतुलन पाने का साल" },
    en: { nombre: "The River", frase: "a year to flow, heal and find your balance" },
  },
  15: {
    es: { nombre: "La Sombra", frase: "un año para soltar lo que te ata y recuperar tu libertad" },
    ar: { nombre: "الظل", frase: "عامٌ للتخلّص مما يقيّدك واستعادة حريتك" },
    hi: { nombre: "छाया", frase: "बाँधने वाली चीज़ें छोड़कर अपनी आज़ादी वापस पाने का साल" },
    en: { nombre: "The Shadow", frase: "a year to let go of what binds you and reclaim your freedom" },
  },
  16: {
    es: { nombre: "El Relámpago", frase: "un año de verdades que liberan y cambios que abren camino" },
    ar: { nombre: "البرق", frase: "عامُ الحقائق التي تُحرّر والتغييرات التي تفتح الطريق" },
    hi: { nombre: "बिजली", frase: "मुक्त करने वाले सच और रास्ता खोलने वाले बदलावों का साल" },
    en: { nombre: "The Lightning", frase: "a year of freeing truths and path-opening changes" },
  },
  17: {
    es: { nombre: "La Estrella", frase: "un año de esperanza, sanación y sueños que vuelven a brillar" },
    ar: { nombre: "النجمة", frase: "عامُ الأمل والتعافي وأحلامٍ تعود لتلمع" },
    hi: { nombre: "तारा", frase: "उम्मीद, सुकून और फिर से चमकते सपनों का साल" },
    en: { nombre: "The Star", frase: "a year of hope, healing and dreams that shine again" },
  },
  18: { es: { nombre: "La Luna", frase: "" }, ar: { nombre: "القمر", frase: "" }, hi: { nombre: "चंद्रमा", frase: "" }, en: { nombre: "The Moon", frase: "" } },
  19: { es: { nombre: "El Sol", frase: "" }, ar: { nombre: "الشمس", frase: "" }, hi: { nombre: "सूर्य", frase: "" }, en: { nombre: "The Sun", frase: "" } },
  20: { es: { nombre: "El Despertar", frase: "" }, ar: { nombre: "اليقظة", frase: "" }, hi: { nombre: "जागृति", frase: "" }, en: { nombre: "The Awakening", frase: "" } },
  21: { es: { nombre: "El Cosmos", frase: "" }, ar: { nombre: "الكون", frase: "" }, hi: { nombre: "ब्रह्मांड", frase: "" }, en: { nombre: "The Cosmos", frase: "" } },
};

/** Nombre de la carta Arcana en un idioma; sin traducción propia, el del arcano clásico equivalente. */

/** Turco: nombres del mazo Arcana y frases del año (las cuentas turcas publican el reel desde diciembre de 2026). */
const ARCANA_TR: Record<number, Textos> = {
  0: { nombre: "Yolcu", frase: "" }, 1: { nombre: "Simyacı", frase: "" }, 2: { nombre: "Sibila", frase: "" }, 3: { nombre: "Bahçe", frase: "" },
  4: { nombre: "Koruyucu", frase: "" },
  5: { nombre: "Öğretmen", frase: "öğrenmek, rehberlik aramak ve bildiklerini paylaşmak için bir yıl" },
  6: { nombre: "Karşılaşma", frase: "kalpten seçimlerin ve önemli karşılaşmaların yılı" },
  7: { nombre: "Atılım", frase: "istediğine kararlılıkla ilerlemek için bir yıl" },
  8: { nombre: "Dingin", frase: "sakin gücün yılı: sabrın senin gücün olacak" },
  9: { nombre: "Fener", frase: "içine bakıp kendi cevaplarını bulmak için bir yıl" },
  10: { nombre: "Gökyüzü Çarkı", frase: "dönüşlerin ve fırsatların yılı: değişime hazırlan" },
  11: { nombre: "Terazi", frase: "hayatını dengelemek ve netlikle karar vermek için bir yıl" },
  12: { nombre: "Asılı Olan", frase: "durup her şeye yeni gözlerle bakmak için bir yıl" },
  13: { nombre: "Başkalaşım", frase: "dönemleri kapatıp daha güçlü yeniden doğmak için bir yıl" },
  14: { nombre: "Nehir", frase: "akmak, iyileşmek ve dengeni bulmak için bir yıl" },
  15: { nombre: "Gölge", frase: "seni bağlayanı bırakıp özgürlüğünü geri almak için bir yıl" },
  16: { nombre: "Şimşek", frase: "özgürleştiren gerçeklerin ve yol açan değişimlerin yılı" },
  17: { nombre: "Yıldız", frase: "umudun, iyileşmenin ve yeniden parlayan hayallerin yılı" },
  18: { nombre: "Ay", frase: "" }, 19: { nombre: "Güneş", frase: "" }, 20: { nombre: "Uyanış", frase: "" }, 21: { nombre: "Kozmos", frase: "" },
};

export function nombreArcana(carta: CartaTarot, idioma: Idioma) {
  if (idioma === "tr" && ARCANA_TR[carta.numero]) return ARCANA_TR[carta.numero].nombre;
  const propio = ARCANA_IDIOMAS[carta.numero]?.[idioma]?.nombre;
  if (propio) return propio;
  const clasica = MAZO.find((c) => c.arcano === "mayor" && c.numero === carta.numero)!;
  return nombreCarta(clasica, idioma);
}

/** Frase del año de la carta; sin traducción, sus dos primeras palabras clave (del arcano clásico equivalente). */
export function fraseArcana(carta: CartaTarot, idioma: Idioma) {
  if (idioma === "tr" && ARCANA_TR[carta.numero]?.frase) return ARCANA_TR[carta.numero].frase;
  const propia = ARCANA_IDIOMAS[carta.numero]?.[idioma]?.frase;
  if (propia) return propia;
  if (idioma === "es") return carta.palabrasClave.slice(0, 2).join(" · ");
  const clasica = MAZO.find((c) => c.arcano === "mayor" && c.numero === carta.numero)!;
  return palabrasCarta(clasica, idioma).luz.slice(0, 2).join(" · ");
}

type Red = "instagram" | "facebook";
const BIO = (red: Red, perfil: string, bio: string) => (red === "facebook" ? perfil : bio);

/** Varias formas de decir lo mismo por idioma: cientos de respuestas idénticas parecen spam. */
const PLANTILLAS: Record<Idioma, ((cuenta: string, carta: string, frase: string, red: Red) => string)[]> = {
  es: [
    (c, n, f, r) => `${c} → tu carta de 2027 es ${n} 🃏 ${f}. Tu lectura completa está en el enlace ${BIO(r, "de nuestro perfil", "de la bio")} 🔮`,
    (c, n, f, r) => `${c}: en 2027 te acompaña ${n} ✨ ${f}. Más en el enlace ${BIO(r, "de nuestro perfil", "de la bio")} 🔮`,
    (c, n, f) => `${c} = ${n} 🃏 Es tu carta para 2027: ${f}. Guarda el video y míralo cada mes 🌙`,
  ],
  en: [
    (c, n, f, r) => `${c} → your 2027 card is ${n} 🃏 ${f}. Your full reading is in the link ${BIO(r, "on our profile", "in our bio")} 🔮`,
    (c, n, f, r) => `${c}: in 2027 you walk with ${n} ✨ ${f}. More in the link ${BIO(r, "on our profile", "in our bio")} 🔮`,
  ],
  pt: [(c, n, f, r) => `${c} → sua carta de 2027 é ${n} 🃏 ${f}. Mais no link ${BIO(r, "do nosso perfil", "da bio")} 🔮`],
  fr: [(c, n, f, r) => `${c} → ta carte de 2027 est ${n} 🃏 ${f}. Plus dans le lien ${BIO(r, "de notre profil", "de la bio")} 🔮`],
  tr: [(c, n, f, r) => `${c} → 2027 kartın ${n} 🃏 ${f}. Devamı ${BIO(r, "profilimizdeki", "biyografideki")} bağlantıda 🔮`],
  ar: [
    (c, n, f, r) => `${c} ← بطاقتك لعام 2027 هي ${n} 🃏 ${f}. قراءتك الكاملة في الرابط ${BIO(r, "الموجود في صفحتنا", "الموجود في السيرة")} 🔮`,
    (c, n, f, r) => `${c}: في 2027 ترافقك بطاقة ${n} ✨ ${f}. المزيد في الرابط ${BIO(r, "الموجود في صفحتنا", "الموجود في السيرة")} 🔮`,
    (c, n, f) => `${c} = ${n} 🃏 هذه بطاقتك لعام 2027: ${f}. احفظ الفيديو وعُد إليه كل شهر 🌙`,
  ],
  id: [(c, n, f, r) => `${c} → kartu 2027-mu adalah ${n} 🃏 ${f}. Selengkapnya di tautan ${BIO(r, "di profil kami", "di bio")} 🔮`],
  hi: [
    (c, n, f, r) => `${c} → 2027 के लिए आपका कार्ड है ${n} 🃏 ${f}। पूरी रीडिंग ${BIO(r, "हमारी प्रोफ़ाइल", "बायो")} के लिंक में है 🔮`,
    (c, n, f, r) => `${c}: 2027 में आपके साथ है ${n} ✨ ${f}। और जानकारी ${BIO(r, "हमारी प्रोफ़ाइल", "बायो")} के लिंक में 🔮`,
    (c, n, f) => `${c} = ${n} 🃏 यह है 2027 का आपका कार्ड: ${f}। वीडियो सेव करें और हर महीने देखें 🌙`,
  ],
};

/** Idioma de la respuesta: el del mes escrito en letras, la escritura del comentario o, si no, el de la publicación. */
function idiomaDeRespuesta(comentario: string, textoPublicacion: string): Idioma {
  if (/[؀-ۿ]/.test(comentario)) return "ar";
  if (/[ऀ-ॿ]/.test(comentario)) return "hi";
  // Una fecha sola en un reel en hindi: idiomaDePublicacion solo distingue árabe de letras latinas.
  const sinEtiquetas = textoPublicacion.replace(/#\S+/g, " ");
  const devanagari = (sinEtiquetas.match(/[ऀ-ॿ]/g) ?? []).length;
  if (devanagari > (sinEtiquetas.match(/[A-Za-zÀ-ÿ]/g) ?? []).length) return "hi";
  const letras = comentario.replace(/[\d/\-.\s]+/g, " ").trim();
  if (letras) {
    const delTexto = idiomaConversacion(letras);
    if (delTexto !== "es") return delTexto;
  }
  return idiomaDePublicacion(textoPublicacion);
}

/**
 * Respuesta a un comentario con la fecha de nacimiento en el reel del tarot de 2027. null si el comentario no trae un
 * día y un mes claros (entonces responde Sibila, que no debe calcular la carta por su cuenta).
 */
export function respuestaTarotAnio(comentario: string, textoPublicacion: string, red: Red): string | null {
  const f = diaMesDelComentario(comentario);
  if (!f) return null;
  const idioma = idiomaDeRespuesta(comentario, textoPublicacion);
  const { pasos, carta } = cartaDelAnio(f);
  const cuenta = `${f.dia} + ${f.mes} + ${ANIO_TAROT} = ${pasos.join(" → ")}`;
  const variantes = PLANTILLAS[idioma];
  const elegida = variantes[Math.floor(Math.random() * variantes.length)];
  return elegida(cuenta, nombreArcana(carta, idioma), fraseArcana(carta, idioma), red);
}
