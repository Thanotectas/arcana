import { solYLuna } from "@/lib/astro/efemerides";
import { longitudSideral } from "@/lib/herramientas/sideral";
import { anioChinoDe, pilarDeAnio } from "@/lib/chino";
import { diccionario } from "@/lib/i18n/diccionarios";
import { fechaDelComentario } from "./nacimiento-comentarios";

/**
 * Post «Tu fecha en 3 tradiciones»: quien comenta su fecha de nacimiento recibe su signo occidental (Sol tropical),
 * su signo védico (Sol sideral, ayanamsa de Lahiri) y su animal chino con su elemento (año chino según el Año Nuevo
 * lunar). Sin hora de nacimiento se calcula al mediodía UTC: si el Sol estaba a menos de medio grado de un cambio de
 * signo, la respuesta lo dice (ese día el signo depende de la hora). El signo védico es el del Sol (no la rashi lunar,
 * que necesita hora y lugar). Sin el modelo: cálculo astronómico.
 */

type Idioma3 = "es" | "ar" | "hi" | "en";
type Red = "instagram" | "facebook";

const IDS = ["aries", "tauro", "geminis", "cancer", "leo", "virgo", "libra", "escorpio", "sagitario", "capricornio", "acuario", "piscis"];
const SIMBOLOS = ["♈", "♉", "♊", "♋", "♌", "♍", "♎", "♏", "♐", "♑", "♒", "♓"];
const RASHI_SANSCRITO = ["Mesha", "Vrishabha", "Mithuna", "Karka", "Simha", "Kanya", "Tula", "Vrishchika", "Dhanu", "Makara", "Kumbha", "Meena"];
const RASHI_HI = ["मेष", "वृषभ", "मिथुन", "कर्क", "सिंह", "कन्या", "तुला", "वृश्चिक", "धनु", "मकर", "कुंभ", "मीन"];

function normalizar(t: string) {
  return t.toLowerCase().normalize("NFD").replace(/[̀-ًͯ-ٰٟ]/g, "");
}

/** El texto del post es el de las 3 tradiciones (en cualquiera de sus idiomas). */
export function esPublicacionTresTradiciones(texto: string) {
  const t = normalizar(texto);
  return /3 tradiciones|tres tradiciones|3 traditions|three traditions|3 تقاليد|ثلاث تقاليد|3 परंपराओं|तीन परंपराओं/.test(t);
}

function idiomaDelPost(texto: string): Idioma3 {
  if (/[؀-ۿ]/.test(texto)) return "ar";
  if (/[ऀ-ॿ]/.test(texto)) return "hi";
  return /traditions/i.test(texto) ? "en" : "es";
}

export interface TresSignos {
  occidental: number;
  vedico: number;
  /** El otro signo posible en cada sistema si ese día el Sol cambiaba de signo (depende de la hora). */
  occidentalAlterno: number | null;
  vedicoAlterno: number | null;
  animal: ReturnType<typeof pilarDeAnio>;
}

function signoYAlterno(longitud: number): [number, number | null] {
  const signo = Math.floor(longitud / 30);
  const grado = longitud - signo * 30;
  if (grado < 0.5) return [signo, (signo + 11) % 12];
  if (grado > 29.5) return [signo, (signo + 1) % 12];
  return [signo, null];
}

/** Los tres signos de una fecha (calculados al mediodía UTC). */
export function tresSignos(dia: number, mes: number, anio: number): TresSignos {
  const fecha = new Date(Date.UTC(anio, mes - 1, dia, 12));
  const { sol } = solYLuna(fecha);
  const [occidental, occidentalAlterno] = signoYAlterno(sol);
  const [vedico, vedicoAlterno] = signoYAlterno(longitudSideral(sol, fecha));
  return { occidental, vedico, occidentalAlterno, vedicoAlterno, animal: pilarDeAnio(anioChinoDe(anio, mes, dia)) };
}

function nombreSigno(i: number, idioma: Idioma3) {
  if (idioma === "en") return ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"][i];
  return (diccionario(idioma).piedras.nombresSignos as Record<string, string>)[IDS[i]];
}

function nombreVedico(i: number, idioma: Idioma3) {
  if (idioma === "hi") return RASHI_HI[i];
  if (idioma === "ar") return nombreSigno(i, idioma);
  return `${nombreSigno(i, idioma)} (${RASHI_SANSCRITO[i]})`;
}

const ANIMAL_EN: Record<string, string> = { rata: "Rat", buey: "Ox", tigre: "Tiger", conejo: "Rabbit", dragon: "Dragon", serpiente: "Snake", caballo: "Horse", cabra: "Goat", mono: "Monkey", gallo: "Rooster", perro: "Dog", cerdo: "Pig" };
const ELEMENTO_EN: Record<string, string> = { madera: "Wood", fuego: "Fire", tierra: "Earth", metal: "Metal", agua: "Water" };

const TEXTOS: Record<Idioma3, {
  occidental: string; vedico: string; chino: string; o: string;
  distinto: string; igual: string; limite: string; enlace: Record<Red, string>;
}> = {
  es: {
    occidental: "Occidental", vedico: "Védico", chino: "Chino", o: "o",
    distinto: "Tu signo védico es otro porque ese zodiaco se mide contra las estrellas fijas, unos 24° atrás.",
    igual: "Coinciden occidental y védico: no le pasa a todo el mundo.",
    limite: "(naciste en un cambio de signo: depende de tu hora)",
    enlace: { instagram: "Tu carta astral completa: enlace en la bio 🔮", facebook: "Tu carta astral completa: enlace en nuestra página 🔮" },
  },
  en: {
    occidental: "Western", vedico: "Vedic", chino: "Chinese", o: "or",
    distinto: "Your Vedic sign is different because that zodiac is measured against the fixed stars, about 24° back.",
    igual: "Your Western and Vedic signs match: that doesn't happen to everyone.",
    limite: "(you were born on a sign change: it depends on your time)",
    enlace: { instagram: "Your full birth chart: link in bio 🔮", facebook: "Your full birth chart: link on our page 🔮" },
  },
  ar: {
    occidental: "الغربي", vedico: "الفيدي (الهندي)", chino: "الصيني", o: "أو",
    distinto: "برجك الفيدي مختلف لأن ذلك الزودياك يُقاس بالنجوم الثابتة، متأخرًا بنحو 24 درجة.",
    igual: "برجك الغربي والفيدي متطابقان: وهذا لا يحدث للجميع.",
    limite: "(وُلدت يوم تغيّر البرج: يعتمد على ساعة ميلادك)",
    enlace: { instagram: "خريطتك الفلكية الكاملة: الرابط في البايو 🔮", facebook: "خريطتك الفلكية الكاملة: الرابط في صفحتنا 🔮" },
  },
  hi: {
    occidental: "पश्चिमी", vedico: "वैदिक (सूर्य राशि)", chino: "चीनी", o: "या",
    distinto: "आपकी वैदिक राशि अलग है क्योंकि वैदिक राशिचक्र स्थिर तारों से मापा जाता है, लगभग 24° पीछे।",
    igual: "आपकी पश्चिमी और वैदिक राशि एक ही है: ऐसा सबके साथ नहीं होता।",
    limite: "(आपका जन्म राशि बदलने के दिन हुआ: यह आपके जन्म के समय पर निर्भर है)",
    enlace: { instagram: "आपकी पूरी कुंडली: लिंक बायो में 🔮", facebook: "आपकी पूरी कुंडली: लिंक हमारे पेज पर 🔮" },
  },
};

/** Respuesta con los tres signos para un comentario con una fecha de nacimiento; null si no trae una fecha válida. */
export function respuestaTresTradiciones(comentario: string, publicacion: string, red: Red): string | null {
  const f = fechaDelComentario(comentario);
  if (!f) return null;
  const idioma = idiomaDelPost(publicacion);
  const t = TEXTOS[idioma];
  const s = tresSignos(f.dia, f.mes, f.anio);
  const conAlterno = (i: number, alt: number | null, nombre: (n: number) => string) =>
    alt === null ? `${nombre(i)} ${SIMBOLOS[i]}` : `${nombre(i)} ${SIMBOLOS[i]} ${t.o} ${nombre(alt)} ${SIMBOLOS[alt]} ${t.limite}`;
  const occ = conAlterno(s.occidental, s.occidentalAlterno, (i) => nombreSigno(i, idioma));
  const ved = conAlterno(s.vedico, s.vedicoAlterno, (i) => nombreVedico(i, idioma));
  const animal = s.animal.animal;
  const elemento = s.animal.elemento;
  const chino =
    idioma === "en"
      ? `${ELEMENTO_EN[elemento]} ${ANIMAL_EN[animal]}`
      : idioma === "es"
        ? `${diccionario("es").chino.animales[animal]} de ${diccionario("es").chino.elementos[elemento].toLowerCase()}`
        : idioma === "ar"
          ? // «Nacido en el año del …»: habla del año, no de la persona (decirle «الخنزير» a alguien suena a insulto).
            `مولود في عام ${diccionario("ar").chino.animales[animal]} (${diccionario("ar").chino.elementos[elemento]})`
          : `${diccionario(idioma).chino.animales[animal]} (${diccionario(idioma).chino.elementos[elemento]})`;
  const mismo = s.occidental === s.vedico && s.occidentalAlterno === null && s.vedicoAlterno === null;
  return [
    `☀️ ${t.occidental}: ${occ}`,
    `🪐 ${t.vedico}: ${ved}`,
    `🐉 ${t.chino}: ${chino}`,
    mismo ? t.igual : t.distinto,
    t.enlace[red],
  ].join("\n");
}
