import { calcularValor, esEscrituraArabe, type Elemento } from "@/lib/abjad/calculo";
import type { Idioma } from "@/lib/i18n/idiomas";
import { senalDePeligro } from "@/lib/sibila/cuidado";
import { nombreDelComentario } from "./abjad-comentarios";
import { cifra, nombrePais, type PrecioChat } from "./precio-chat";

/**
 * Venta en el chat (experimento 1, 28 dic 2026): en los mensajes directos de Instagram y Facebook, Sibila hace la mini
 * lectura y ofrece la completa con su precio y su enlace, distinta en cada mercado:
 * - Árabe: el nombre (la mini lectura la calcula la tabla del abjad, sin IA) y el amor.
 * - Español: la foto de la limpia con huevo o de la vela, y el amor.
 * - Turco: el café (kahve falı) y la pareja.
 * Los demás idiomas siguen como estaban. Nace apagada: necesita `ajustes.venta_chat` = 1 y `ajustes.oferta_suelta` = 1
 * (el precio que se promete es el de la lectura suelta).
 *
 * El modelo escribe la mini lectura y dice el tema («OFERTA: huevo»); el precio y el enlace los pone SIEMPRE este
 * archivo, para que nunca se inventen. El precio es el exacto del país que la persona dijo (precio-chat.ts); si no lo ha
 * dicho, va el general y se le pregunta. Módulo puro.
 */
export const AJUSTE_VENTA_CHAT = "venta_chat";

export const TEMAS = ["nombre", "tarot", "cafe", "huevo", "velas", "mano", "numeros", "suenos", "astral", "pareja", "chocolate", "tabaco", "vidas", "endulzamiento", "ritual", "firasa", "yildizname", "iskambil"] as const;
export type Tema = (typeof TEMAS)[number];
export type Mercado = "es" | "ar" | "tr";
export type RedChat = "instagram" | "facebook";

/** Página de cada tema y si la primera completa cabe en los créditos de bienvenida (3): el nombre completo y la carta astral cuestan 5. */
export const PAGINA_TEMA: Record<Tema, { ruta: string; primeraGratis: boolean }> = {
  nombre: { ruta: "/abjad", primeraGratis: false },
  tarot: { ruta: "/tarot", primeraGratis: true },
  cafe: { ruta: "/cafe", primeraGratis: true },
  huevo: { ruta: "/huevo", primeraGratis: true },
  velas: { ruta: "/velas", primeraGratis: true },
  mano: { ruta: "/quiromancia", primeraGratis: true },
  numeros: { ruta: "/numerologia", primeraGratis: true },
  suenos: { ruta: "/suenos", primeraGratis: true },
  astral: { ruta: "/carta-astral", primeraGratis: false },
  pareja: { ruta: "/compatibilidad", primeraGratis: true },
  chocolate: { ruta: "/chocolate", primeraGratis: true },
  tabaco: { ruta: "/tabaco", primeraGratis: true },
  vidas: { ruta: "/vidas-pasadas", primeraGratis: false },
  endulzamiento: { ruta: "/endulzamiento", primeraGratis: true },
  ritual: { ruta: "/ritual/prosperidad", primeraGratis: true },
  firasa: { ruta: "/firasa", primeraGratis: true },
  yildizname: { ruta: "/yildizname", primeraGratis: true },
  iskambil: { ruta: "/iskambil", primeraGratis: true },
};

export const esTema = (t: string): t is Tema => (TEMAS as readonly string[]).includes(t);
export const mercadoDe = (idioma: Idioma): Mercado | null => (idioma === "es" || idioma === "ar" || idioma === "tr" ? idioma : null);

/** miarcana.com/ar/chat/ig/nombre: enlace medido (src/app/chat) que lleva a la página de esa lectura. */
export const enlaceChat = (m: Mercado, red: RedChat, tema: Tema) => `https://miarcana.com${m === "es" ? "" : `/${m}`}/chat/${red === "instagram" ? "ig" : "fb"}/${tema}`;

/** Qué trae la completa que no está en la mini lectura. Los temas que no están aquí no se ofrecen en ese mercado. */
const DETALLE: Record<Mercado, Partial<Record<Tema, string>>> = {
  es: {
    nombre: "En la lectura completa de tu nombre: la letra que lo rige, cómo amas y tus dones.",
    tarot: "En la lectura completa salen más cartas: qué te frena, qué está cambiando y qué te conviene hacer.",
    cafe: "En la lectura completa de tu taza: cada figura con su lugar, y qué hacer con lo que muestra.",
    huevo: "En la lectura completa de tu vaso: cada figura, lo que significa y qué hacer con lo que salió.",
    velas: "En la lectura completa de tu vela: la llama, la cera y el humo, y qué hacer con lo que muestran.",
    mano: "En la lectura completa de tu mano: el corazón, la cabeza, el trabajo y tus dones, línea por línea.",
    numeros: "En la lectura completa de tus números: tu misión, tu año y cómo te ven los demás.",
    suenos: "En la lectura completa de tu sueño: cada símbolo, lo que te está diciendo y qué hacer con eso.",
    astral: "En tu carta astral completa: tu Sol, tu Luna y tu ascendente, y cómo se cruzan en el amor y el trabajo.",
    pareja: "En la lectura completa de ustedes dos: qué los une, qué los tensiona y cómo cuidar la relación.",
    chocolate: "En la lectura completa de tu taza: cada figura que dejó la espuma, y qué hacer con lo que muestra.",
    tabaco: "En la lectura completa de tu tabaco: la ceniza, la quema, la capa y el humo, uno por uno.",
    vidas: "En la lectura de tus vidas pasadas: lo que tu alma trae, tus números kármicos y hacia dónde vas.",
    endulzamiento: "En tu endulzamiento: la imagen del ritual con tu foto, el lazo rojo, la miel y las velas, y qué día hacerlo.",
    ritual: "En tu ritual con foto: la imagen preparada para ti y qué día hacerlo.",
  },
  ar: {
    nombre: "في القراءة الكاملة لاسمك: الحرف الذي يحكمه، وطريقتك في الحب، ومواهبك.",
    tarot: "في القراءة الكاملة بطاقات أكثر: ما الذي يعيقك، وما الذي يتغيّر الآن، وما الخطوة الأنسب لك.",
    cafe: "في القراءة الكاملة لفنجانك: كل شكل ومكانه ومعناه، وما الخطوة الأنسب لك.",
    huevo: "في القراءة الكاملة لكأسك: كل شكل ظهر فيه ومعناه، وما الخطوة الأنسب لك.",
    velas: "في القراءة الكاملة لشمعتك: معنى اللهب والشمع والدخان، وما الخطوة الأنسب لك.",
    mano: "في القراءة الكاملة لكفّك: خط القلب وخط الرأس وخط العمل، خطًا خطًا، ومواهبك.",
    numeros: "في القراءة الكاملة لأرقامك: رسالتك في الحياة، وطبيعة سنتك هذه، وكيف يراك الناس.",
    suenos: "في القراءة الكاملة لحلمك: كل رمز ومعناه، وما الذي يقوله لك.",
    astral: "في خريطتك الفلكية الكاملة: شمسك وقمرك وطالعك، وأثرها في الحب والعمل.",
    pareja: "في القراءة الكاملة لكما: ما الذي يجمعكما، وما الذي يسبّب التوتر بينكما، وكيف تعتنيان بعلاقتكما.",
    firasa: "في القراءة الكاملة لوجهك: ما تقوله جبهتك وعيناك وأنفك وشفتاك عن طبعك في علم الفراسة.",
  },
  tr: {
    nombre: "Adının tam yorumunda: adını yöneten harf, nasıl sevdiğin ve yeteneklerin.",
    tarot: "Tam tarot falında daha çok kart açılır: seni ne durduruyor, neler değişiyor ve sana ne iyi gelir.",
    cafe: "Kahve falının tamamında: her şekil, fincandaki yeri ve sana ne söylediği.",
    huevo: "Bardağının tam yorumunda: çıkan her şekil ve sana ne söylediği.",
    velas: "Mumunun tam yorumunda: alev, eriyen mum ve duman, tek tek.",
    mano: "El falının tamamında: kalp, akıl ve iş çizgilerin ile yeteneklerin, tek tek.",
    numeros: "Sayılarının tam yorumunda: yaşam yolun, bu yılın ve başkalarının seni nasıl gördüğü.",
    suenos: "Rüyanın tam yorumunda: her sembol ve sana ne anlattığı.",
    astral: "Doğum haritanın tam yorumunda: Güneş burcun, Ay burcun ve yükselenin; aşkta ve işte birbirlerini nasıl etkiledikleri.",
    pareja: "İkinizin ayrıntılı uyum yorumunda: sizi ne bağlıyor, aranızda ne gerginlik yaratıyor ve ilişkinizi nasıl güçlendirirsiniz.",
    yildizname: "Yıldıznamenin tam yorumunda: adının ve annenin adının gösterdiği burç, gezegen ve gün.",
    iskambil: "İskambil falının tamamında: çektiğin kartların renkleri, değerleri ve sana ne söyledikleri.",
  },
};

/** Cómo se nombra la lectura completa al decir su precio («la limpia con huevo completa cuesta…»). */
const NOMBRE: Record<Mercado, Partial<Record<Tema, string>>> = {
  es: {
    nombre: "la lectura completa de tu nombre", tarot: "la tirada de tarot completa", cafe: "la lectura completa del café", huevo: "la lectura completa de la limpia con huevo", velas: "la lectura completa de la vela", mano: "la lectura completa de la mano", numeros: "la numerología completa", suenos: "la lectura completa de un sueño", astral: "la carta astral completa", pareja: "la compatibilidad de pareja completa",
    chocolate: "la lectura completa del chocolate", tabaco: "la lectura completa del tabaco", vidas: "la lectura de vidas pasadas", endulzamiento: "el endulzamiento", ritual: "el ritual con foto",
  },
  ar: {
    nombre: "القراءة الكاملة للاسم", tarot: "قراءة التاروت الكاملة", cafe: "قراءة الفنجان الكاملة", huevo: "القراءة الكاملة للبيضة", velas: "القراءة الكاملة للشمعة", mano: "القراءة الكاملة للكف", numeros: "قراءة الأرقام الكاملة", suenos: "تفسير الحلم الكامل", astral: "الخريطة الفلكية الكاملة", pareja: "قراءة التوافق الكاملة",
    firasa: "قراءة الوجه الكاملة",
  },
  tr: {
    nombre: "adının tam yorumu", tarot: "tam tarot falı", cafe: "tam kahve falı", huevo: "bardağının tam yorumu", velas: "mumunun tam yorumu", mano: "tam el falı", numeros: "sayılarının tam yorumu", suenos: "rüyanın tam yorumu", astral: "tam doğum haritası", pareja: "ayrıntılı uyum yorumu",
    yildizname: "tam yıldızname", iskambil: "tam iskambil falı",
  },
};
export const temasDe = (m: Mercado) => TEMAS.filter((t) => DETALLE[m][t]);

const mayuscula = (t: string, m: Mercado) => t.charAt(0).toLocaleUpperCase(m) + t.slice(1);

/**
 * El precio de esa lectura, dicho siempre igual: lo que la página cobra en la primera compra desde su país. Donde no se
 * puede pagar, se dice y no se la manda a pagar. Sin país, va el general y la pregunta.
 */
export function frasePrecio(m: Mercado, tema: Tema, p: PrecioChat): string {
  const nombre = NOMBRE[m][tema] ?? "";
  const gratis = PAGINA_TEMA[tema].primeraGratis;
  if (p.clase === "sin_pago") {
    const pais = nombrePais(p.pais, m);
    const T = {
      es: {
        gratis: "Si aún no tienes cuenta, tu primera lectura completa es gratis al crearla, y no te pide pagar nada.",
        play: `En ${pais} no funciona PayPal, que es como se paga en la página. Si quieres ${gratis ? "otra" : nombre} y tienes un teléfono Android, se compra en la app de Arcana en Google Play, y ves el precio antes de pagar.`,
        nada: `En ${pais} no funciona PayPal, que es como se paga en la página, así que por ahora ${gratis ? "solo tendrías esa" : `no puedes comprar ${nombre}`}. Prefiero decírtelo antes.`,
      },
      ar: {
        gratis: "إن لم يكن لديك حساب بعد، فقراءتك الكاملة الأولى مجانية عند إنشائه، ومن دون أي مقابل.",
        play: `الدفع على الموقع يتم عبر PayPal، وهو لا يعمل في ${pais}. وإن أردت ${gratis ? "قراءة أخرى" : nombre} وكان هاتفك أندرويد، فالشراء يتم من تطبيق Arcana على Google Play، ويظهر لك السعر قبل الدفع.`,
        nada: `الدفع على الموقع يتم عبر PayPal، وهو لا يعمل في ${pais}، ${gratis ? "فهذه القراءة وحدها هي المتاحة لك حاليًا" : `فلا يمكنك شراء ${nombre} حاليًا`}. أحببت أن أخبرك بذلك مسبقًا.`,
      },
      tr: {
        gratis: "Henüz hesabın yoksa, hesap açtığında ilk tam yorumun ücretsiz; hiçbir şey ödemezsin.",
        play: `Sitede ödeme PayPal ile yapılıyor, PayPal ise ${pais} için kapalı. ${gratis ? "Bir tane daha" : mayuscula(nombre, m)} istersen ve telefonun Android ise Google Play'deki Arcana uygulamasından alabilirsin; fiyatı ödemeden önce görürsün.`,
        nada: `Sitede ödeme PayPal ile yapılıyor, PayPal ise ${pais} için kapalı; ${gratis ? "şimdilik yalnızca bu yorumu alabilirsin" : `${nombre} şimdilik satın alınamıyor`}. Baştan söylemek istedim.`,
      },
    }[m];
    // La lectura corta del nombre cuesta 2 créditos: cabe en los 3 de bienvenida.
    const corta = tema === "nombre" ? { es: "La lectura corta de tu nombre sí es gratis al crear tu cuenta.", ar: "أما القراءة القصيرة لاسمك فهي مجانية عند إنشاء حسابك.", tr: "Adının kısa yorumu ise hesap açtığında ücretsiz." }[m] : null;
    return [gratis ? T.gratis : null, p.play ? T.play : T.nada, corta].filter(Boolean).join(" ");
  }
  if (p.clase === "exacto") {
    const pais = nombrePais(p.pais, m);
    const c = cifra(p, m);
    if (m === "es") return gratis ? `Si aún no tienes cuenta, tu primera lectura completa es gratis al crearla. Después, en ${pais}, ${nombre} cuesta ${c} en tu primera compra: un solo pago, sin suscripción.` : `En ${pais}, ${nombre} cuesta ${c} en tu primera compra: un solo pago, sin suscripción.`;
    if (m === "ar") return gratis ? `إن لم يكن لديك حساب بعد، فقراءتك الكاملة الأولى مجانية عند إنشائه. وبعدها، سعر ${nombre} في ${pais} هو ${c} في أول عملية شراء، يُدفع مرة واحدة من دون اشتراك.` : `سعر ${nombre} في ${pais} هو ${c} في أول عملية شراء، يُدفع مرة واحدة من دون اشتراك.`;
    return gratis ? `Henüz hesabın yoksa, hesap açtığında ilk tam yorumun ücretsiz. Sonrasında ${nombre} için fiyat, ilk alışverişinde ${c} (${pais}). Tek ödeme, abonelik yok.` : `${mayuscula(nombre, m)} için fiyat, ilk alışverişinde ${c} (${pais}). Tek ödeme, abonelik yok.`;
  }
  const usd = cifra({ moneda: "USD", monto: p.baseUSD }, m);
  const cop = cifra({ moneda: "COP", monto: p.colombiaCOP, pais: "CO" }, m);
  if (m === "es") return `${gratis ? `Si aún no tienes cuenta, tu primera lectura completa es gratis al crearla. Después, ${nombre}` : mayuscula(nombre, m)} cuesta ${usd} en la mayoría de los países (${cop} en Colombia) en tu primera compra, y puede variar en el tuyo. ¿Desde qué país me escribes? Así te digo el precio exacto.`;
  if (m === "ar") return `${gratis ? `إن لم يكن لديك حساب بعد، فقراءتك الكاملة الأولى مجانية عند إنشائه. وبعدها، سعر ${nombre}` : `سعر ${nombre}`} هو ${usd} في أغلب البلدان في أول عملية شراء، وقد يختلف في بلدك. من أي بلد أنت؟ وسأخبرك بالسعر الدقيق.`;
  // En Turquía no se paga en la página: sin saber el país, a quien escribe en turco no se le dice una cifra que quizá no valga.
  return `${gratis ? "Henüz hesabın yoksa, hesap açtığında ilk tam yorumun ücretsiz. Sonrasında fiyat" : `${mayuscula(nombre, m)} için fiyat`} ülkene göre değişir. Hangi ülkeden yazıyorsun? Sana net fiyatı söyleyeyim.`;
}

/**
 * Donde no hay cómo pagar y la lectura no cabe en los créditos de bienvenida, no se la anuncia ni se manda a la persona a
 * esa página: se le dice y se le deja la primera tirada de tarot, que sí es gratis (el nombre conserva la suya: la corta es gratis).
 */
const SIN_SALIDA: Record<Mercado, string> = {
  es: "La primera tirada de tarot completa sí es gratis al crear tu cuenta.",
  ar: "أما قراءة التاروت الكاملة الأولى فهي مجانية عند إنشاء حسابك.",
  tr: "İlk tam tarot falın ise hesap açtığında ücretsiz.",
};
function cuerpo(m: Mercado, tema: Tema, p: PrecioChat): { texto: string; destino: Tema; anuncia: boolean } {
  const texto = frasePrecio(m, tema, p);
  if (p.clase !== "sin_pago" || p.play || PAGINA_TEMA[tema].primeraGratis) return { texto, destino: tema, anuncia: true };
  return tema === "nombre" ? { texto, destino: tema, anuncia: false } : { texto: `${texto} ${SIN_SALIDA[m]}`, destino: "tarot", anuncia: false };
}

/** El mensaje de la oferta (va aparte, después de la mini lectura). */
export function bloqueOferta(m: Mercado, tema: Tema, red: RedChat, p: PrecioChat): string {
  const c = cuerpo(m, tema, p);
  return `${c.anuncia ? `${DETALLE[m][tema]}\n` : ""}${c.texto}\n\n👉 ${enlaceChat(m, red, c.destino)}`;
}

const GRACIAS: Record<Mercado, string> = { es: "Gracias por decírmelo 🌙", ar: "شكرًا لك 🌙", tr: "Teşekkür ederim 🌙" };
/** La respuesta a «¿desde qué país?»: solo el precio de esa lectura en su país y el enlace. */
export function bloquePrecio(m: Mercado, tema: Tema, red: RedChat, p: PrecioChat): string {
  const c = cuerpo(m, tema, p);
  return `${GRACIAS[m]}\n${c.texto}\n\n👉 ${enlaceChat(m, red, c.destino)}`;
}

/** Lo que la persona nombra. Manda sobre lo que diga el modelo: si pide «el precio de la carta astral», es la carta astral. */
const PEDIDO: [Tema, RegExp][] = [
  ["yildizname", /y[ıi]ld[ıi]zname|يلدز ?نامه/iu],
  ["iskambil", /[iı]skambil/iu],
  ["firasa", /فراس[ةه]|قراءة (?:ال)?وجه|yüz okuma/iu],
  ["endulzamiento", /endulzamiento|endulzar/iu],
  ["vidas", /vidas? pasadas?/iu],
  ["chocolate", /(?:lectura|leer|taza).{0,12}chocolate/iu],
  ["tabaco", /tabaco|(?:lectura|leer).{0,8}puro(?![\p{L}])/iu],
  ["huevo", /huevo|(?:ال)?بيض[ةه]|yumurta/iu],
  ["velas", /(?<![\p{L}])velas?(?![\p{L}])|(?:ال)?شمع[ةه]?|(?<![\p{L}])mum(?:un|um|u|lar\p{L}*)?(?![\p{L}])/iu],
  ["cafe", /(?:lectura|leer|taza|borra).{0,12}caf[eé]|فنجان|(?<![\p{L}])(?:ال)?قهو[ةه]|kahve|fincan/iu],
  ["astral", /carta (?:astral|natal)|خريط[ةه].{0,6}(?:فلك|ميلاد)|do[ğg]um harita/iu],
  ["mano", /(?:lectura|leer|leeme|l[eé]eme|foto).{0,14}(?<![\p{L}])(?:manos?|palma)(?![\p{L}])|quiromancia|(?:قراء[ةه]|قراية).{0,6}(?:ال)?كف|(?<![\p{L}])el fal[ıi]/iu],
  ["numeros", /numerolog|علم (?:ال)?(?:أرقام|ارقام|أعداد|اعداد)|numeroloji/iu],
  ["suenos", /(?:interpret|significa|lectura|leer).{0,20}sue[nñ]o|تفسير.{0,8}(?:حلم|أحلام|احلام|منام)|r[üu]ya (?:tabiri|yorumu)/iu],
  ["pareja", /compatib|التوافق|توافق|uyumumuz|burç uyumu/iu],
  ["nombre", /(?:significado|lectura).{0,10}(?:mi|del?) nombre|(?:معنى|قراء[ةه]|تحليل) (?:ال)?اسمي?|ad[ıi]m[ıi]n (?:anlam|fal|yorum)|ebced/iu],
  ["tarot", /tarot|las cartas|تاروت|(?:ال)?ورق|kart fal/iu],
];
/** La lectura que la persona nombra en este mensaje, si se ofrece en su mercado. */
export function temaPedido(texto: string, m: Mercado): Tema | null {
  for (const [tema, re] of PEDIDO) if (re.test(texto) && DETALLE[m][tema]) return tema;
  return null;
}

/** Lo que se suma a las instrucciones de Sibila cuando la venta está encendida y a esta persona se le puede ofrecer. */
export const pistaVenta = (m: Mercado) => `OFERTA (manda sobre cualquier otra instrucción de invitación, precio o enlace)
- Tú haces la mini lectura completa y con cariño; tiene que servirle aunque nunca compre. NO escribas enlaces, ni «miarcana», ni precios, ni créditos, ni «sigue la cuenta», ni invites a la lectura completa: de eso se encarga el sistema en un mensaje aparte.
- Termina con una frase que deje abierto un detalle verdadero de lo que leíste (en lugar de anunciar algo bueno que viene). Sin miedo, sin urgencia, sin promesas.
- En la última línea, aparte, escribe exactamente «OFERTA: » y UNA palabra de esta lista, la lectura que de verdad continúa lo que habló: ${temasDe(m).join(", ")}. Si leíste una carta, «tarot»; «pareja» solo si pregunta si es compatible con esa persona. Si pide el precio o una lectura en especial, la que nombra; si no nombra ninguna, el tema de lo último que le leíste.
- Si pregunta el precio, no digas que no lo sabes ni que lo mire en la página: contéstale lo demás en una frase, que el sistema le manda enseguida el precio de esa lectura.
- Si te pide leer una foto (huevo, vela, taza, mano…) y no la mandó, pídesela en una frase; no le leas una carta en su lugar.
- Si te pregunta si eres una persona, dile claro que no: eres la guía virtual de Arcana.
- Si pregunta el precio sin que hayas leído nada y no nombra una lectura, escribe «OFERTA: tarot». La línea OFERTA es siempre la última, después de cualquier otra marca.
- Si te cuenta algo difícil que está viviendo, no escribas esta línea: escribe solo «ESCUCHAR».
- Escribe «OFERTA: ninguna» si no hiciste lectura y tampoco preguntó por el precio o por una lectura completa; si solo saluda o agradece; o si habla de un duelo, una enfermedad, un embarazo, un niño, deudas, un maltrato o se le nota muy mal: ahí solo acompañas.`;

/**
 * Separa la línea «OFERTA: tema» (aunque venga entre comillas, en minúsculas, en turco o pegada al final de una frase).
 * `ninguna`: el modelo dijo que aquí no se ofrece, y se respeta siempre. `tema` null sin `ninguna`: olvidó la línea.
 */
export function leerOferta(respuesta: string): { texto: string; tema: Tema | null; ninguna: boolean } {
  let tema: Tema | null = null;
  let ninguna = false;
  const leer = (t: string) => {
    const limpio = t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^\p{L} ]/gu, "").trim();
    const palabra = limpio.split(" ")[0];
    if (/^(?:ningun|none|yok|hicbir|لا)/u.test(palabra)) ninguna = true;
    else tema = esTema(palabra) ? palabra : (PEDIDO.find(([, re]) => re.test(t))?.[0] ?? null);
    return "";
  };
  const texto = respuesta
    .replace(/[«"“(*]*(?<![\p{L}])OFERTA\s*[:：-]\s*(.*)$/gmu, (_, t: string) => leer(t))
    .replace(/^[ «"“(*]*(?:oferta|tekl[iİ]f)\s*[:：-]\s*((?:\S+[ \t]*){1,3})$/gimu, (_, t: string) => leer(t));
  return { texto: texto.replace(/\n{3,}/g, "\n\n").trim(), tema: ninguna ? null : tema, ninguna };
}

const MONEDA = "(?:d[oó]lar\\p{L}*|usd|us\\$|cop|mxn|pesos?|euros?|eur|soles|quetzal\\p{L}*|bol[ií]var\\p{L}*|reales|tl|lira\\p{L}*|₺|€|\\$|دولار\\p{L}*|ريال\\p{L}*|جنيه\\p{L}*|درهم|دينار|بيزو)";
/** Una cantidad de dinero o de créditos, en cualquier orden. */
const DINERO = new RegExp(`(?:us)?\\$\\s?\\d|\\d[\\d.,]*\\s*${MONEDA}(?![\\p{L}])|(?<![\\p{L}])(?:usd|cop|mxn)\\s?\\d|\\d+\\s*(?:cr[eé]ditos?|kredi|نقاط)(?![\\p{L}])`, "iu");
const VENDE = new RegExp(`${DINERO.source}|miarcana|(?:compra|comprar|tus|los) cr[eé]ditos|s[ií]gue(?:nos|me)(?= (?:en|para|a )|[.!…]|$)|s[ií]gue a arcana|تابع(?:ي|وا)?(?:نا|ني)?\\s*(?:arcana|أركانا|اركانا|حسابنا|صفحتنا)|(?:bizi|arcana\\S*|hesab\\S*|sayfam\\S*) takip et`, "iu");
const quitar = (texto: string, re: RegExp) =>
  texto
    .split("\n")
    .map((l) => (re.test(l) ? l.split(/(?<=[.!?؟…])\s+(?!com)/u).filter((f) => !re.test(f)).join(" ") : l))
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
/** Quita las frases en que el modelo, pese a todo, puso el enlace, un precio o «sigue la cuenta». */
export const sinVenta = (texto: string) => quitar(texto, VENDE);
/** Solo las cifras de dinero (cuando no se le ofrece nada). */
export const sinCifras = (texto: string) => quitar(texto, DINERO);
/** Si al quitar eso no queda nada: una frase corta antes del precio, o para seguir conversando. */
export const PUENTE: Record<Mercado, { conPrecio: string; sinPrecio: string }> = {
  es: { conPrecio: "Claro, aquí te cuento 🌙", sinPrecio: "Aquí estoy 🌙 ¿Qué te gustaría mirar hoy?" },
  ar: { conPrecio: "بكل سرور، إليك التفاصيل 🌙", sinPrecio: "أنا هنا 🌙 ما الذي يشغل بالك اليوم؟" },
  tr: { conPrecio: "Tabii, hemen anlatayım 🌙", sinPrecio: "Buradayım 🌙 Bugün neye bakmak istersin?" },
};
/** Los HECHOS del producto sin precios, monedas ni «adivina el país»: con la prueba encendida, el precio lo pone el código. */
export const hechosSinPrecios = (hechos: string) => hechos.split("\n").filter((l) => !/^- PRECIO/.test(l)).join("\n");

/** Palabras con las que nunca se vende: duelo, enfermedad, embarazo, niños, deudas, maltrato, juicios. */
const DELICADO = new RegExp(
  [
    "falleci|muri[oó]|murieron|se me muri|muerte de|duelo|velorio|funeral|difunt|q\\.?e\\.?p\\.?d|en paz descanse|(?<![\\p{L}])viud[oa]|perd[ií] (?:a )?(?:mi|mis|un|una) (?:pap|mam|padre|madre|espos|marid|hij|herman|abuel|beb|ni[nñ]|t[ií][oa]|amig|perr|gat|embarazo)",
    "enferm|c[aá]ncer|tumor|hospital|cl[ií]nica|cirug[ií]a|operaci[oó]n|me (?:van a operar|operan|operaron|diagnosticaron)|diagn[oó]stico|quimio|est[aá] (?:muy )?(?:grave|mal(?:ito|ita)? de salud)|embaraz|aborto",
    "mis? (?:hij[oa]s?|ni[nñ][oa]s?|beb[eé]s?|niet[oa]s?|sobrin[oa]s?)",
    "deuda|debo (?:mucho |mucha )?(?:dinero|plata)|embargo|desalojo|quiebra|(?:no tengo|sin) (?:dinero|plata|trabajo|empleo|para comer)|(?:perd[ií]|perdi[oó]) (?:el|mi|su) (?:trabajo|empleo)|desemplead|me (?:echaron|despidieron)",
    "c[aá]rcel|juicio|depresi|ansiedad|maltrat|me siento (?:muy |tan )?(?:sol[oa]|mal|vac[ií][oa]|perdid[oa])|no puedo m[aá]s",
    "(?<![\\p{L}])[وف]?(?:توفي|توفى|توفيت|توفت|متوفي|متوفى|مات|ماتت|ماتو|ابني|بنتي|بناتي|عيالي|ولدي|ولادي|اطفالي|أطفالي|طفلتي|حامل|ارملة|أرملة|ارمله|مطرود)(?![\\p{L}])|وفاة|المرحوم|يرحمه|يرحمها|رحمه الله|رحمها الله|رحمة الله علي|فقدت (?:أبي|ابي|أمي|امي|زوجي|أخي|اخي|أختي|اختي|عملي|وظيفتي)|مريض|مرض|سرطان|مستشفى|عملية جراحية|الحمل|إجهاض|اجهاض|طفلي|اولادي|أولادي|ديون|الديون|دين علي|بدون عمل|بلا عمل|عاطل|سجن|محكمة|اكتئاب|الاكتئاب|يضرب|وحيدة جدا|وحيد جدا",
    "vefat|rahmetli|kaybettim|kaybettik|(?<![\\p{L}])öld[üu]|(?<![\\p{L}])oldu(?= (?:annem|babam))|cenaze|hastal[ıi]k|hastay|hastane|(?:annem|babam|eşim|esim|kardeşim) (?:çok )?hasta|kanser|ameliyat|hamile|düşük yap|o[ğg]lum|k[ıi]z[ıi]m(?![\\p{L}])|[çc]ocu[ğg]um|[çc]ocuklar[ıi]m|bebe[ğg]im|borc|borç|iflas|i[şs]siz|(?<![\\p{L}])dul(?![\\p{L}])|hapis|mahkeme|depresyon|çok yalnızım",
  ].join("|"),
  "iu",
);
/** «soy cáncer», «برج السرطان», «برج الحمل»: signos, no una enfermedad ni un embarazo. */
const SIGNOS = /(?:soy|es|signo|luna en|sol en|ascendente(?: en)?|de|con un?|hombre|mujer) c[aá]ncer(?! de)|برج (?:الحمل|السرطان)/giu;

/** ¿La conversación (lo que escribió la persona) toca algo con lo que no se vende? */
export function esDelicado(textos: string[]): boolean {
  return textos.some((t) => senalDePeligro(t) !== null || DELICADO.test(t.replace(SIGNOS, " ")));
}

const PIDE_PRECIO = new RegExp(
  [
    "cu[aá]nto (?:me |te |les? |se |hay que |tengo que |habr[ií]a que )?(?:cuesta|costar[ií]a|vale|valdr[ií]a|es(?= (?:la|una|esa) (?:lectura|consulta|tirada|carta|limpia|completa)|[ ?.!]*$)|ser[ií]a|sale|saldr[ií]a|cobr[aá]s?|cobran|pag(?:o|ar)|debo pagar)|cu[aá]nto por|(?<![\\p{L}])precios?(?![\\p{L}])|qu[eé] (?:valor|costo|precio)|(?:tiene|tienen) (?:alg[uú]n )?(?:costo|valor)|(?:el|cu[aá]l es el) (?:costo|valor) (?:de (?:la|el|una|un|tu|su|las|los) (?:lectura|consulta|tirada|carta|limpia|completa|numerolog)|[?]|$)|es gratis|se paga",
    "(?<!(?:[اأ]هلا|[اأ]هلًا|مرحبا|مرحبًا|سهلا|سهلًا|عليكم|اتصل)\\s)(?<![\\p{L}])(?:بكم|بكام|بقديش|بقداش|بشحال|شحال|بيش|شكد|قديش|قداش)(?![\\p{L}])|كم (?:السعر|سعر|ثمن|يكلف|تكلف|التكلفة|الثمن|المبلغ|تكلفة|أدفع|ادفع)|السعر|الثمن|سعر القراءة",
    "ne kadar(?= ?(?:[?.!]|$|tut|para|ücret|öde|acaba))|fiyat|ücret|ka[çc] (?:para|lira|tl|dolar)|(?<![\\p{L}])ka[çc]a(?![\\p{L}])|paralı mı",
  ].join("|"),
  "iu",
);
export const pidePrecio = (texto: string) => PIDE_PRECIO.test(texto);

/** Los otros idiomas de la página: inglés, portugués, francés, indonesio e hindi. */
const PIDE_PRECIO_OTROS =
  /how much(?! (?:do|does|did) (?:he|she|they|i))|(?<!\p{L})(?:price|prices|pricing)(?!\p{L})|(?:what|does).{0,20}\bcosts?\b|quanto (?:custa|é|e|fica|sai|pago|tenho que pagar)|(?<!\p{L})pre[çc]os?(?!\p{L})|combien (?:ça |ca |cela |est-ce que ça )?(?:co[uû]te|vaut|dois-je payer)|c['’]est combien|(?<!\p{L})(?:prix|tarifs?)(?!\p{L})|(?<!\p{L})(?:berapa (?:harga|biaya|bayar)|harga|biaya)(?:nya)?(?!\p{L})|कीमत|क़ीमत|दाम|कितने (?:का|की|के|में|रुपये|पैसे)|कितना (?:खर्च|पैसा|लगेगा)/iu;

/**
 * Los chats de la página, la cuenta y Telegram: si preguntan cuánto cuesta, esta pista va en el mensaje en lugar de la
 * apertura. Sin ella Sibila contestaba en créditos y mandaba a ver los precios (29 dic 2026). Vacía si no preguntan
 * precio o si la persona cuenta algo delicado: ahí no se habla de dinero.
 */
export function pistaCifra(texto: string, anteriores: string[] = []): string {
  if (!(pidePrecio(texto) || PIDE_PRECIO_OTROS.test(texto)) || esDelicado([texto, ...anteriores])) return "";
  return `PREGUNTA CUÁNTO CUESTA (manda sobre las instrucciones de apertura, créditos y enlaces)
- La primera frase ya trae el precio en dinero: el nombre de la lectura que pide y la cifra exacta, con su moneda, de la línea «PRECIO de UNA lectura completa». Si pregunta por paquetes, por varias lecturas o por el Círculo, la de la línea de los paquetes. Si la lectura pide más de 5 créditos, la del paquete más pequeño que la cubra con los créditos de regalo. Contestar solo en créditos o mandar a ver los precios no es contestar.
- En español, tutea. Si dice que vive en otro país, dale igual esa cifra. Si las líneas PRECIO no traen cifra para su país, di lo que ellas dicen.
- Después, en una frase, qué recibe; si todavía no tiene cuenta y esa lectura cabe en los 3 créditos de bienvenida, que la primera le sale gratis. Cierra con el enlace. Máximo 70 palabras, sin imagen de entrada ni explicación de la tradición.
- Si en el mensaje cuenta algo difícil que está viviendo (un duelo, una enfermedad, deudas), esto no aplica: primero acompaña, sin cifras.`;
}

/** Cuando la venta está encendida y a esta persona no se le ofrece nada (duelo, ya se le ofreció hoy…): tampoco cifras viejas. */
export const PISTA_SIN_PRECIO = `PRECIOS (manda sobre los HECHOS)
- En esta respuesta no escribas ninguna cifra de dinero ni paquetes, ni invites a comprar. Si te pregunta cuánto cuesta algo, dile con sencillez que el precio de su país lo ve en la página antes de pagar.`;

/** En `detalle` de interacciones_redes queda «oferta:ar:nombre:IQ» («:?» si aún no dijo su país), así no hace falta otra columna. */
export const marcaOferta = (m: Mercado, tema: Tema, pais: string | null) => `oferta:${m}:${tema}:${pais ?? "?"}`;
export const RE_MARCA_OFERTA = /oferta:(es|ar|tr):([a-z]+)(?::([A-Z]{2}|\?))?/;

/**
 * ¿Se ofrece ahora? Una vez por persona cada 24 horas, salvo que pregunte el precio. Nunca en una conversación delicada
 * ni a quien pide ayuda con su cuenta o a una persona.
 */
export function puedeOfrecer(d: { activa: boolean; idioma: Idioma; texto: string; anteriores: string[]; ofrecidaHoy: boolean; pideAyuda: boolean }): Mercado | null {
  const m = mercadoDe(d.idioma);
  if (!d.activa || !m || d.pideAyuda || esDelicado([d.texto, ...d.anteriores])) return null;
  return d.ofrecidaHoy && !pidePrecio(d.texto) ? null : m;
}

// --- El nombre (mercado árabe) ---------------------------------------------------------------

const RAIZ_AR = ["البدايات", "الانسجام", "الإبداع", "الاستقرار", "الحرية", "الحب والمسؤولية", "الحكمة", "القوة والإنجاز", "الكرم"];
const ELEMENTO_AR: Record<Elemento, string> = {
  fuego: "الغالب على حروفه النار: قلب يندفع حين يحب، ولا يرتاح لمن يتركه معلّقًا بين نعم ولا.",
  aire: "الغالب على حروفه الهواء: قلب يحتاج إلى الكلام، وتقرّبه كلمة صادقة أكثر من ألف هدية.",
  agua: "الغالب على حروفه الماء: قلب يشعر بما لا يُقال، ويتعب حين يعطي أكثر مما يأخذ.",
  tierra: "الغالب على حروفه التراب: قلب لا يفتح بابه بسرعة، لكنه إذا أحب ثبت.",
};
const MEZCLA_AR = "حروفه موزّعة بين أكثر من عنصر: قلب متوازن، يفكر ويشعر في الوقت نفسه.";

/** Mini lectura del nombre, calculada con la tabla (sin IA): valor, raíz y elemento de sus letras. */
export function lecturaNombreArabe(nombre: string): string | null {
  if (!esEscrituraArabe(nombre)) return null;
  const v = calcularValor(nombre);
  if (v.total <= 0) return null;
  const elemento = v.dominantes.length === 1 ? ELEMENTO_AR[v.dominantes[0]] : MEZCLA_AR;
  return `اسم ${nombre} قيمته ${v.total} في حساب الجُمَّل، وجذره ${v.raiz}: ${RAIZ_AR[v.raiz - 1]} 🌙\n${elemento}\nبقي الحرف الأول من اسمك، وهو الذي يحكمه في علم الحروف، وله كلام عن طريقتك في الحب.`;
}

/** Quien escribe solo «اسمي»: se le pide el nombre para leérselo ahí mismo. */
export const PIDE_NOMBRE_AR = "أهلًا بك 🌙 ما اسمك الأول بالحروف العربية؟ سأقرأ لك هنا قيمته وعنصره.";

/**
 * El nombre que se lee: «اسمي فاطمة» siempre; un nombre suelto («فاطمة»), solo si Sibila se lo acababa de pedir (si no,
 * una palabra cualquiera se leería como nombre).
 */
export function nombreParaLeer(texto: string, ultimaDeSibila: string | null): string | null {
  const dice = /^\s*(?:أنا\s+|انا\s+)?(?:اسمي|إسمي|اسمى)\s+\S/u.test(texto);
  const sePidio = Boolean(ultimaDeSibila?.includes("ما اسمك الأول"));
  if (!dice && !sePidio) return null;
  const nombre = nombreDelComentario(texto.replace(/^\s*(?:أنا|انا)\s+(?=اسم|إسم)/u, ""));
  if (!nombre || !esEscrituraArabe(nombre)) return null;
  // Suelto, una sola palabra (o «عبد الله», «أم كلثوم»): «ليس الآن» también son dos palabras.
  const compuesto = /^(?:عبد|أبو|ابو|أم|ام|نور|سيف|عز|شمس|بدر)\s/u.test(nombre);
  return nombre.split(" ").length <= (dice || compuesto ? 2 : 1) ? nombre : null;
}

// --- La regla, fijada antes de empezar -------------------------------------------------------

/**
 * Hoy, de 321 personas en 30 días, ninguna compra llegó marcada desde los mensajes. Con 200 personas que reciban la
 * oferta, 3 compras ya son más de lo que da el azar partiendo de casi cero; con 1 o ninguna, el chat no vende así.
 */
export const REGLA_VENTA = { personas: 200, sirve: 3, noSirve: 1, personasExtra: 400, sirveExtra: 5, pagosSinCerrar: 8, hasta: "2027-02-28" } as const;
export type DecisionVenta = "midiendo" | "sirve" | "no_sirve" | "seguir" | "freno_pago";

export function decidirVenta(d: { ofrecidas: number; abrieronPago: number; compraron: number; hoy: string }): DecisionVenta {
  const r = REGLA_VENTA;
  if (d.compraron === 0 && d.abrieronPago >= r.pagosSinCerrar) return "freno_pago";
  if (d.ofrecidas >= r.personasExtra) return d.compraron >= r.sirveExtra ? "sirve" : "no_sirve";
  if (d.compraron >= r.sirveExtra) return "sirve";
  if (d.ofrecidas >= r.personas || d.hoy > r.hasta) return d.compraron >= r.sirve ? "sirve" : d.compraron <= r.noSirve ? "no_sirve" : d.hoy > r.hasta ? "no_sirve" : "seguir";
  return "midiendo";
}
