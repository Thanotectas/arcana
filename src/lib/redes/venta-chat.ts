import { calcularValor, esEscrituraArabe, type Elemento } from "@/lib/abjad/calculo";
import type { Idioma } from "@/lib/i18n/idiomas";
import { senalDePeligro } from "@/lib/sibila/cuidado";
import { nombreDelComentario } from "./abjad-comentarios";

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
 * archivo, para que nunca se inventen. Módulo puro.
 */
export const AJUSTE_VENTA_CHAT = "venta_chat";

export const TEMAS = ["nombre", "tarot", "cafe", "huevo", "velas", "mano", "numeros", "suenos", "astral", "pareja"] as const;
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
};

export const esTema = (t: string): t is Tema => (TEMAS as readonly string[]).includes(t);
export const mercadoDe = (idioma: Idioma): Mercado | null => (idioma === "es" || idioma === "ar" || idioma === "tr" ? idioma : null);

/** miarcana.com/ar/chat/ig/nombre: enlace medido (src/app/chat) que lleva a la página de esa lectura. */
export const enlaceChat = (m: Mercado, red: RedChat, tema: Tema) => `https://miarcana.com${m === "es" ? "" : `/${m}`}/chat/${red === "instagram" ? "ig" : "fb"}/${tema}`;

/** Qué trae la completa que no está en la mini lectura. */
const DETALLE: Record<Mercado, Record<Tema, string>> = {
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
  },
  tr: {
    nombre: "Adının tam yorumunda: adını yöneten harf, nasıl sevdiğin ve yeteneklerin.",
    tarot: "Tam tarot falında daha çok kart açılır: önünde ne duruyor, neler değişiyor ve sana ne iyi gelir.",
    cafe: "Kahve falının tamamında: her şekil, fincandaki yeri ve sana ne söylediği.",
    huevo: "Bardağının tam yorumunda: çıkan her şekil ve sana ne söylediği.",
    velas: "Mumunun tam yorumunda: alev, eriyen mum ve duman, tek tek.",
    mano: "El falının tamamında: kalp, akıl ve iş çizgilerin ile yeteneklerin, tek tek.",
    numeros: "Sayılarının tam yorumunda: yaşam yolun, bu yılın ve başkalarının seni nasıl gördüğü.",
    suenos: "Rüyanın tam yorumunda: her sembol ve sana ne anlattığı.",
    astral: "Doğum haritanın tam yorumunda: Güneş burcun, Ay burcun ve yükselenin; aşkta ve işte birbirlerini nasıl etkiledikleri.",
    pareja: "İkinizin tam uyum yorumunda: sizi ne bağlıyor, aranızda ne gerginlik yaratıyor ve ilişkinize nasıl iyi bakarsınız.",
  },
};

/** El precio, dicho siempre igual. En Turquía no opera PayPal: no se promete una cifra que allí no se puede pagar. */
const PRECIO: Record<Mercado, { gratis: string; pago: string }> = {
  es: {
    gratis: "Si aún no tienes cuenta, la primera completa es gratis al crearla. Si después quieres otra, tu primera compra cuesta desde US$0,99 ($3.900 pesos en Colombia): un solo pago, sin suscripción.",
    pago: "En tu primera compra cuesta desde US$0,99 ($3.900 pesos en Colombia): un solo pago, sin suscripción. Ves el precio antes de pagar.",
  },
  ar: {
    gratis: "إن لم يكن لديك حساب بعد، فقراءتك الكاملة الأولى مجانية عند إنشائه. وإن أردت قراءة أخرى بعدها، فسعرها في أول عملية شراء يبدأ من 0.99 دولار أمريكي بحسب بلدك، تُدفع مرة واحدة من دون اشتراك.",
    pago: "سعرها في أول عملية شراء يبدأ من 0.99 دولار أمريكي بحسب بلدك، تُدفع مرة واحدة من دون اشتراك، ويظهر لك السعر قبل الدفع.",
  },
  tr: {
    gratis: "Henüz hesabın yoksa, hesap açtığında ilk tam yorumun ücretsiz. Sonra bir tane daha istersen fiyatını ödemeden önce görürsün; tek ödeme, abonelik yok.",
    pago: "Tek ödeme, abonelik yok; fiyatını ödemeden önce görürsün.",
  },
};

/** El mensaje de la oferta (va aparte, después de la mini lectura). */
export function bloqueOferta(m: Mercado, tema: Tema, red: RedChat): string {
  const p = PRECIO[m];
  return `${DETALLE[m][tema]}\n${PAGINA_TEMA[tema].primeraGratis ? p.gratis : p.pago}\n\n👉 ${enlaceChat(m, red, tema)}`;
}

/** Lo que se suma a las instrucciones de Sibila cuando la venta está encendida y a esta persona se le puede ofrecer. */
export const PISTA_VENTA = `OFERTA (manda sobre cualquier otra instrucción de invitación, precio o enlace)
- Tú haces la mini lectura completa y con cariño; tiene que servirle aunque nunca compre. NO escribas enlaces, ni «miarcana», ni precios, ni créditos, ni «sigue la cuenta», ni invites a la lectura completa: de eso se encarga el sistema en un mensaje aparte.
- Termina con una frase que deje abierto un detalle verdadero de lo que leíste (en lugar de anunciar algo bueno que viene). Sin miedo, sin urgencia, sin promesas.
- En la última línea, aparte, escribe exactamente «OFERTA: » y UNA palabra de esta lista, la lectura que de verdad continúa lo que habló: ${TEMAS.join(", ")}. Si leíste una carta, «tarot»; «pareja» solo si pregunta si es compatible con esa persona. Si pregunta por el precio, el tema de lo último que le leíste.
- Escribe «OFERTA: ninguna» si no hiciste lectura y tampoco preguntó por el precio o por una lectura completa; si solo saluda o agradece; o si habla de un duelo, una enfermedad, un embarazo, un niño, deudas, un maltrato o se le nota muy mal: ahí solo acompañas.`;

/** Separa la línea «OFERTA: tema» (aunque venga entre comillas o pegada al final de una frase). `null`: no la escribió o no es un tema. */
export function leerOferta(respuesta: string): { texto: string; tema: Tema | null } {
  const re = /[«"“(*]*(?<![\p{L}])OFERTA\s*[:：]\s*[«"“*]*([\p{L}]+)?.*$/gmu;
  let tema: Tema | null = null;
  const texto = respuesta.replace(re, (_, t?: string) => {
    const limpio = (t ?? "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    if (esTema(limpio)) tema = limpio;
    return "";
  });
  return { texto: texto.replace(/\n{3,}/g, "\n\n").trim(), tema };
}

const VENDE = /miarcana|cr[eé]ditos?(?![\p{L}])|kredi|نقاط|US\$|\$\s?\d|دولار|s[ií]gue(?:nos|me)(?![\p{L}])|s[ií]gue a arcana|تابع(?:ي|وا)?(?:نا|ني)?\s*(?:arcana|أركانا|اركانا|حسابنا|صفحتنا)|takip et/iu;
/** Quita las frases en que el modelo, pese a todo, puso el enlace, un precio o «sigue la cuenta». */
export function sinVenta(texto: string): string {
  return texto
    .split("\n")
    .map((l) => (VENDE.test(l) ? l.split(/(?<=[.!?؟…])\s+(?!com)/u).filter((f) => !VENDE.test(f)).join(" ") : l))
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/** Palabras con las que nunca se vende: duelo, enfermedad, embarazo, niños, deudas, maltrato, juicios. */
const DELICADO = new RegExp(
  [
    "falleci|muri[oó]|muerte de|duelo|velorio|funeral|enferm|c[aá]ncer|hospital|cirug[ií]a|operaci[oó]n|embaraz|aborto|perd[ií] (?:a )?(?:mi|un) beb|mi (?:hij[oa]|ni[nñ][oa]|beb[eé])|deuda|embargo|desalojo|no tengo (?:dinero|plata|para comer)|c[aá]rcel|juicio|depresi|ansiedad|maltrat",
    "(?<![\\p{L}])[وف]?(?:توفي|توفى|توفيت|مات|ماتت|ابني|بنتي|حامل)(?![\\p{L}])|وفاة|المرحوم|رحمه الله|رحمها الله|مريض|مرض|سرطان|مستشفى|عملية جراحية|الحمل|إجهاض|اجهاض|طفلي|اولادي|أولادي|ديون|الديون|دين علي|سجن|محكمة|اكتئاب|الاكتئاب|يضرب",
    "vefat|öld[üu]|cenaze|hastal[ıi]k|hastay|hastane|kanser|ameliyat|hamile|düşük yap|oğlum|kızım|çocuğum|bebeğim|borc|borç|hapis|mahkeme|depresyon",
  ].join("|"),
  "iu",
);

/** ¿La conversación (lo que escribió la persona) toca algo con lo que no se vende? «برج الحمل» es Aries, no un embarazo. */
export function esDelicado(textos: string[]): boolean {
  return textos.some((t) => senalDePeligro(t) !== null || DELICADO.test(t.replace(/برج الحمل/g, " ")));
}

const PIDE_PRECIO = /cu[aá]nto (?:cuesta|vale|es|sale|cobra)|precio|valor de|costo|(?:بكم|كم (?:السعر|سعر|ثمن|يكلف|تكلف|التكلفة|الثمن))|السعر|الثمن|ne kadar|fiyat|ücret/iu;
export const pidePrecio = (texto: string) => PIDE_PRECIO.test(texto);

/** En `detalle` de interacciones_redes queda «oferta:ar:nombre» (así no hace falta otra columna). */
export const marcaOferta = (m: Mercado, tema: Tema) => `oferta:${m}:${tema}`;
export const RE_MARCA_OFERTA = /oferta:(es|ar|tr):([a-z]+)/;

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
export const PIDE_NOMBRE_AR = "أهلًا بك 🌙 اكتب لي اسمك الأول بالحروف العربية كما تكتبه عادةً، وسأقرأ لك هنا قيمته وعنصره.";

/**
 * El nombre que se lee: «اسمي فاطمة» siempre; un nombre suelto («فاطمة»), solo si Sibila se lo acababa de pedir (si no,
 * una palabra cualquiera se leería como nombre).
 */
export function nombreParaLeer(texto: string, ultimaDeSibila: string | null): string | null {
  const dice = /^\s*(?:أنا\s+|انا\s+)?(?:اسمي|إسمي|اسمى)\s+\S/u.test(texto);
  const sePidio = Boolean(ultimaDeSibila?.includes("اكتب لي اسمك"));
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
