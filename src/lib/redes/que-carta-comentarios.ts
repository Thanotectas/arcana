import { cartaPorId } from "@/lib/tarot/deck";
import { nombreCarta } from "@/lib/juego/cartas-idiomas";
import { cartaDelTest, PREGUNTAS } from "@/lib/seo/test-carta";
import { textosTest, type IdiomaTest } from "@/lib/seo/test-carta-textos";

/**
 * Post «¿Qué carta del tarot eres?» (las 6 preguntas del test de la web en el texto, con opciones A–D): quien comenta
 * sus 6 respuestas («A C B D A B», «1-3-2-4-1-2», «أ ج ب د أ ب», «क ग ख घ क ख») recibe su carta y su esencia, con la
 * misma cuenta del test (cartaDelTest): la carta coincide con la que le daría la web. Sin el modelo.
 */

function normalizar(t: string) {
  return t
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ًͯ-ٰٟ]/g, "")
    .replace(/[أإآٱ]/g, "ا");
}

/** El texto del post es el del test (en cualquiera de sus idiomas). */
export function esPublicacionQueCarta(texto: string) {
  const t = normalizar(texto);
  return /que carta del tarot eres|which tarot card are you|hangi tarot kartısın|hangi tarot kartisin|اي ورقة تاروت|कौन-?सा टैरो कार्ड/.test(t);
}

/** Idioma del post: árabe o hindi por la escritura; inglés si es la versión en inglés; si no, español. */
function idiomaDelPost(texto: string): IdiomaTest {
  if (/[؀-ۿ]/.test(texto)) return "ar";
  if (/[ऀ-ॿ]/.test(texto)) return "hi";
  return /which tarot card/i.test(texto) ? "en" : "es";
}

/** Cada opción (A–D) en las formas en que la gente la escribe: letra latina, árabe, devanagari o número 1–4. */
const OPCION: Record<string, number> = {
  a: 0, b: 1, c: 2, d: 3,
  "ا": 0, "ب": 1, "ج": 2, "د": 3,
  "क": 0, "ख": 1, "ग": 2, "घ": 3,
  "1": 0, "2": 1, "3": 2, "4": 3,
  "١": 0, "٢": 1, "٣": 2, "٤": 3,
  "१": 0, "२": 1, "३": 2, "४": 3,
};

/**
 * Las 6 respuestas del comentario (índices 0–3), o null si no son exactamente 6. Acepta separadas por espacios, comas
 * o guiones, pegadas («ACBDAB») o numeradas («1A 2C 3B…», «1-A, 2-C…»). Cualquier otra letra o palabra lo descarta,
 * para no tomar por respuesta un comentario cualquiera.
 */
export function respuestasDelComentario(comentario: string): number[] | null {
  let t = normalizar(comentario).replace(/[\p{Extended_Pictographic}‍️]/gu, " ");
  // «1A 2C…» / «1-A»: se quita el número de la pregunta cuando va pegado a una letra.
  t = t.replace(/(?:^|[\s,،;.\-])[1-6١-٦१-६]\s*[).:\-=]?\s*(?=[a-dابجدकखगघ](?:$|[\s,،;.\-]))/gu, " ");
  const limpio = t.replace(/[\s,،;.\-_/|()]+/g, "");
  if (limpio.length !== PREGUNTAS.length) return null;
  const r = [...limpio].map((ch) => OPCION[ch]);
  return r.every((x) => x !== undefined) ? r : null;
}

const RESPUESTA: Record<IdiomaTest, (carta: string, esencia: string, enlace: string) => string> = {
  es: (c, e, l) => `🔮 Tu carta es ${c}: «${e}» Tu don y tu reto te esperan en el test completo, enlace ${l} ✨`,
  en: (c, e, l) => `🔮 Your card is ${c}: "${e}" Your gift and your challenge are waiting in the full test, link ${l} ✨`,
  ar: (c, e, l) => `🔮 ورقتك هي ${c}: «${e}» موهبتك وتحدّيك في الاختبار الكامل، الرابط ${l} ✨`,
  hi: (c, e, l) => `🔮 आपका कार्ड है ${c}: "${e}" आपकी ख़ूबी और चुनौती पूरे टेस्ट में है, लिंक ${l} ✨`,
};

const ENLACE: Record<IdiomaTest, Record<"instagram" | "facebook", string>> = {
  es: { instagram: "en la bio", facebook: "en nuestra página" },
  en: { instagram: "in bio", facebook: "on our page" },
  ar: { instagram: "في البايو", facebook: "في صفحتنا" },
  hi: { instagram: "बायो में", facebook: "हमारे पेज पर" },
};

/** Respuesta con la carta del test para un comentario con las 6 respuestas; null si el comentario no las trae. */
export function respuestaQueCarta(comentario: string, publicacion: string, red: "instagram" | "facebook"): string | null {
  const respuestas = respuestasDelComentario(comentario);
  if (!respuestas) return null;
  const id = cartaDelTest(respuestas);
  const carta = cartaPorId(id);
  // Turco: el test de la web aún no tiene la esencia en turco, así que la respuesta da la carta y el enlace.
  if (/hangi tarot kart/i.test(publicacion)) {
    if (!carta) return null;
    return `🔮 Kartın: ${nombreCarta(carta, "tr")}. Yeteneğin ve sınavın tam testte seni bekliyor, bağlantı ${red === "instagram" ? "biyografide" : "sayfamızda"} ✨`;
  }
  const idioma = idiomaDelPost(publicacion);
  const r = textosTest(idioma).resultados[id];
  if (!carta || !r) return null;
  return RESPUESTA[idioma](nombreCarta(carta, idioma), r.esencia, ENLACE[idioma][red]);
}
