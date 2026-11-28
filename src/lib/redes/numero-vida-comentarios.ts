import type { Idioma } from "@/lib/i18n/idiomas";
import { reducir } from "@/lib/numerologia";
import { fechasEn } from "@/lib/en-vivo-pedidos";
import { idiomaConversacion } from "./respuestas-fijas";
import { idiomaDePublicacion } from "./abjad-comentarios";

/**
 * Comentarios en el reel del número de vida («اكتب تاريخ ميلادك»): la fecha se lee y el número se calcula aquí, con el
 * mismo método que la numerología de la página (día, mes y año reducidos por separado; 11, 22 y 33 se conservan), nunca
 * con el modelo. La respuesta sale de una plantilla en el idioma del comentario.
 */

export function esPublicacionNumeroVida(texto: string) {
  return /رقم (?:حياتك|الحياة|مسار)|مسار الحياة|رقم المصير|n[uú]mero de (?:vida|camino)|camino de vida|life path|ya[sş]am yolu|n[uú]mero da vida|chemin de vie/i.test(texto);
}

/** Cifras árabes orientales (٠١٢…) y persas (۰۱۲…) a cifras latinas. */
function cifrasLatinas(texto: string) {
  return texto.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660)).replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
}

/** La fecha de nacimiento del comentario (AAAA-MM-DD) o null. */
export function fechaDelComentario(texto: string): string | null {
  const t = cifrasLatinas(texto).replace(/[‎‏؜]/g, "");
  return fechasEn(t)[0] ?? null;
}

/** Número de vida de una fecha AAAA-MM-DD: reduce el día, el mes y el año por separado y luego la suma. */
export function numeroDeVida(fecha: string): { dia: number; mes: number; anio: number; suma: number; numero: number } {
  const [a, m, d] = fecha.split("-").map(Number);
  const dia = reducir(d);
  const mes = reducir(m);
  const anio = reducir(a);
  const suma = dia + mes + anio;
  return { dia, mes, anio, suma, numero: reducir(suma) };
}

type Significados = Record<number, string>;
const SIGNIFICADO: Partial<Record<Idioma, Significados>> = {
  ar: {
    1: "القائد: تبدأ ما لا يجرؤ عليه غيرك، وطريقك أن تثق بصوتك",
    2: "صانع السلام: قلبك يقرأ الناس، وقوتك في الشراكة والحب",
    3: "المبدع: كلماتك وضحكتك تفتح الأبواب، وطريقك أن تعبّر عن نفسك",
    4: "البنّاء: صبرك يحوّل الأحلام إلى بيت ثابت، وما تبنيه يدوم",
    5: "الحرّ: تحب التغيير والسفر والتجربة، وحياتك لا تعرف الملل",
    6: "القلب الحاضن: العائلة والحب في مركز حياتك، والناس يجدون عندك الأمان",
    7: "الحكيم: تبحث عن المعنى خلف الأشياء، وحدسك نادرًا ما يخطئ",
    8: "صاحب القوة: خُلقت للنجاح والوفرة، وكلما نظّمت طاقتك جاءك الخير",
    9: "الروح الكريمة: تعطي بلا حساب، وطريقك أن تترك أثرًا جميلًا",
    11: "رقم معلّم: حدس قوي وروح ملهمة، تضيء طريق من حولك",
    22: "رقم معلّم: البنّاء الكبير، تحوّل الرؤى الكبيرة إلى واقع",
    33: "رقم معلّم: المعلّم المحب، رسالتك أن تشفي وتحتضن",
  },
  es: {
    1: "el líder: empiezas lo que otros no se atreven, y tu camino es confiar en tu voz",
    2: "el que une: lees a la gente con el corazón, y tu fuerza está en el amor y la pareja",
    3: "el creativo: tu palabra y tu risa abren puertas; tu camino es expresarte",
    4: "el constructor: tu paciencia convierte los sueños en algo firme que dura",
    5: "el libre: te llaman el cambio, los viajes y la aventura",
    6: "el corazón de la casa: la familia y el amor están en el centro de tu vida",
    7: "el sabio: buscas el sentido detrás de todo, y tu intuición casi nunca falla",
    8: "el poder: naciste para lograr y prosperar cuando ordenas tu energía",
    9: "el alma generosa: das sin medida y dejas huella donde pasas",
    11: "número maestro: intuición enorme y un alma que inspira a los demás",
    22: "número maestro: el gran constructor que vuelve realidad las grandes visiones",
    33: "número maestro: el maestro del amor, vienes a sanar y acompañar",
  },
  en: {
    1: "the leader: you start what others don't dare, and your path is trusting your own voice",
    2: "the peacemaker: you read people with your heart, and your strength is love and partnership",
    3: "the creator: your words and laughter open doors; your path is to express yourself",
    4: "the builder: your patience turns dreams into something solid that lasts",
    5: "the free spirit: change, travel and adventure keep calling you",
    6: "the nurturer: family and love sit at the center of your life",
    7: "the seeker: you look for the meaning behind everything, and your intuition rarely fails",
    8: "the powerhouse: you were born to achieve and prosper when you focus your energy",
    9: "the generous soul: you give freely and leave a beautiful mark",
    11: "master number: deep intuition and a soul that inspires others",
    22: "master number: the master builder who turns big visions into reality",
    33: "master number: the master of love, here to heal and care",
  },
  tr: {
    1: "lider: başkalarının cesaret edemediğini başlatırsın, yolun kendi sesine güvenmek",
    2: "barışçı: insanları kalbinle okursun, gücün sevgide ve ortaklıkta",
    3: "yaratıcı: sözlerin ve gülüşün kapıları açar, yolun kendini ifade etmek",
    4: "kurucu: sabrın hayalleri kalıcı bir şeye dönüştürür",
    5: "özgür ruh: değişim, yolculuk ve macera seni hep çağırır",
    6: "şefkatli kalp: aile ve sevgi hayatının merkezinde",
    7: "bilge: her şeyin ardındaki anlamı ararsın, sezgin nadiren yanılır",
    8: "güç: enerjini topladığında başarı ve bolluk için doğdun",
    9: "cömert ruh: karşılıksız verir, gittiğin yerde iz bırakırsın",
    11: "usta sayı: güçlü sezgi ve başkalarına ilham veren bir ruh",
    22: "usta sayı: büyük hayalleri gerçeğe dönüştüren usta kurucu",
    33: "usta sayı: sevginin öğretmeni, iyileştirmek için geldin",
  },
  fr: {
    1: "le meneur : tu oses commencer ce que d'autres n'osent pas, ton chemin est de croire en ta voix",
    2: "le pacificateur : tu lis les gens avec le cœur, ta force est l'amour et le lien",
    3: "le créatif : tes mots et ton rire ouvrent des portes ; ton chemin est de t'exprimer",
    4: "le bâtisseur : ta patience transforme les rêves en quelque chose de solide",
    5: "l'esprit libre : le changement, les voyages et l'aventure t'appellent",
    6: "le cœur de la maison : la famille et l'amour sont au centre de ta vie",
    7: "le sage : tu cherches le sens caché des choses, ton intuition se trompe rarement",
    8: "la puissance : tu es né pour réussir quand tu concentres ton énergie",
    9: "l'âme généreuse : tu donnes sans compter et tu laisses une belle trace",
    11: "nombre maître : une intuition immense et une âme qui inspire",
    22: "nombre maître : le grand bâtisseur qui réalise les grandes visions",
    33: "nombre maître : le maître de l'amour, tu es là pour guérir et accompagner",
  },
  pt: {
    1: "o líder: você começa o que outros não ousam, e seu caminho é confiar na sua voz",
    2: "o pacificador: você lê as pessoas com o coração, sua força está no amor e na parceria",
    3: "o criativo: suas palavras e seu riso abrem portas; seu caminho é se expressar",
    4: "o construtor: sua paciência transforma sonhos em algo firme e duradouro",
    5: "o espírito livre: mudança, viagens e aventura sempre te chamam",
    6: "o coração da casa: família e amor estão no centro da sua vida",
    7: "o sábio: você busca o sentido por trás de tudo, e sua intuição quase nunca falha",
    8: "o poder: você nasceu para conquistar e prosperar quando organiza sua energia",
    9: "a alma generosa: você dá sem medida e deixa marcas bonitas",
    11: "número mestre: intuição enorme e uma alma que inspira",
    22: "número mestre: o grande construtor que torna reais as grandes visões",
    33: "número mestre: o mestre do amor, veio para curar e acolher",
  },
};

const PLANTILLA: Partial<Record<Idioma, (fecha: string, cuenta: string, n: number, s: string, red: "instagram" | "facebook") => string>> = {
  ar: (f, c, n, s, red) => `\u2066${f}\u2069: ${c}\n✨ رقم حياتك ${n}: ${s}. القراءة الكاملة لأرقامك (اسمك، وقلبك، وسنتك القادمة) في الرابط ${red === "facebook" ? "الموجود في صفحتنا" : "الموجود في السيرة"} 🔮`,
  es: (f, c, n, s, red) => `${f}: ${c}\n✨ Tu número de vida es el ${n}: ${s}. Tu numerología completa (tu nombre, tu alma y tu año que viene) está en el enlace ${red === "facebook" ? "de nuestro perfil" : "de la bio"} 🔮`,
  en: (f, c, n, s, red) => `${f}: ${c}\n✨ Your life path number is ${n}: ${s}. Your full numerology reading is in the link ${red === "facebook" ? "on our profile" : "in our bio"} 🔮`,
  tr: (f, c, n, s, red) => `${f}: ${c}\n✨ Yaşam yolu sayın ${n}: ${s}. Tam numeroloji yorumun ${red === "facebook" ? "profilimizdeki" : "biyografideki"} bağlantıda 🔮`,
  fr: (f, c, n, s, red) => `${f} : ${c}\n✨ Ton chemin de vie est le ${n} : ${s}. Ta numérologie complète est dans le lien ${red === "facebook" ? "de notre profil" : "de la bio"} 🔮`,
  pt: (f, c, n, s, red) => `${f}: ${c}\n✨ Seu número de vida é o ${n}: ${s}. Sua numerologia completa está no link ${red === "facebook" ? "do nosso perfil" : "da bio"} 🔮`,
};

/**
 * Respuesta a un comentario en el reel del número de vida: null si el comentario no trae una fecha válida (entonces
 * responde Sibila). El idioma es el del comentario; si solo trae números, el de la publicación.
 */
export function respuestaNumeroVida(comentario: string, textoPublicacion: string, red: "instagram" | "facebook"): string | null {
  const fecha = fechaDelComentario(comentario);
  if (!fecha) return null;
  const conLetras = /\p{L}{2,}/u.test(comentario);
  const detectado = conLetras ? idiomaConversacion(comentario) : idiomaDePublicacion(textoPublicacion);
  const idioma: Idioma = /[؀-ۿ]/.test(comentario) ? "ar" : PLANTILLA[detectado] ? detectado : idiomaDePublicacion(textoPublicacion);
  const plantilla = PLANTILLA[idioma] ?? PLANTILLA.en!;
  const significados = SIGNIFICADO[idioma] ?? SIGNIFICADO.en!;
  const v = numeroDeVida(fecha);
  const [a, m, d] = fecha.split("-");
  const escrita = `${d}/${m}/${a}`;
  // «5 + 3 + 6 = 14 = 1 + 4 = 5»: la cuenta completa, con las cifras siempre de izquierda a derecha.
  const partes = [`${v.dia} + ${v.mes} + ${v.anio}`];
  if (v.suma !== v.numero) partes.push(String(v.suma), String(v.suma).split("").join(" + "));
  partes.push(String(v.numero));
  const cuenta = `\u2066${partes.join(" = ")}\u2069`;
  return plantilla(escrita, cuenta, v.numero, significados[v.numero], red);
}
