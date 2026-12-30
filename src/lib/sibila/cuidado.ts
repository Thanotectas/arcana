import type { Idioma } from "@/lib/i18n/idiomas";

/**
 * Cuidado primero (28 dic 2026). Cuando alguien habla de quitarse la vida o de hacerse daño, cuenta que le pegan o teme
 * hacerles daño a sus hijos, Sibila deja de leer, de vender y de mandar a la página en toda la conversación, ningún tope
 * la corta y una persona del equipo recibe un aviso al momento (cuidado-aviso.ts).
 *
 * Se reconoce de dos maneras: por las palabras (senalDePeligro, sin IA, en los idiomas de la página) y por Sibila misma,
 * que escribe MARCA_CUIDADO cuando lo nota sin que esté dicho con esas palabras (PISTA_CUIDADO va en sus instrucciones).
 * Módulo puro: sin dependencias de servidor.
 */
export type Peligro = "vida" | "violencia" | "menores" | "terceros";

export const MARCA_CUIDADO = "«CUIDADO»";
/** Lo que queda en `detalle` de interacciones_redes: la señal abre el modo cuidado; «sigue» son las respuestas de después. */
export const DETALLE_SENAL = "cuidado: señal";
export const DETALLE_SIGUE = "cuidado: sigue";
/** El modo cuidado dura estos días desde la última señal. */
export const DIAS_CUIDADO = 14;

/** Minúsculas, sin acentos ni vocales cortas, y con las letras árabes que se escriben de varias formas en una sola. */
export function normalizar(texto: string): string {
  return texto
    .toLowerCase()
    .replace(/ı/g, "i")
    // Las vocales del hindi son marcas: solo se quitan los acentos latinos y las vocales cortas árabes.
    .normalize("NFD")
    .replace(/[\u0300-\u036f\u064b-\u065f\u0670\u0640]/g, "")
    .normalize("NFC")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/[ىی]/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/[ڪک]/g, "ك")
    .replace(/[’‘`´]/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

/** Palabra completa en cualquier escritura (\b solo entiende letras latinas); en árabe, también pegada a «y» (و, ف). */
const palabras = (lista: string[]) => new RegExp(`(?<![\\p{L}\\p{M}])[وف]?(?:${lista.join("|")})(?![\\p{L}\\p{M}])`, "u");

const QUERER_AR = "(?:اريد|اريد ان|ابي|ابي ان|ابغي|ابغا|بدي|بدي ان|ودي|نفسي|عايز|عايزه|عاوز|عاوزه|اتمني|اتمني ان|اتمنا|افكر في|بفكر في|راح|رح|سوف)";

const VIDA = palabras([
  // español
  "quit(?:ar|arme|arse|o|e|armela|aria)(?: a mi)? la vida", "suicid\\p{L}*", "(?:quiero|voy a|pienso|pense|quisiera|intente|trate de|ganas de) (?:en )?matarme", "me (?:quiero|voy a|quisiera) matar",
  "(?:quiero|quisiera|prefiero|deseo|ganas de|gustaria) morir(?:me)?(?! de (?:la )?(?:risa|amor|hambre|sueno|ganas|calor|frio|verguenza|pena))", "me quiero morir(?! de (?:la )?(?:risa|amor|hambre|sueno|ganas|calor|frio|verguenza|pena))", "no quiero (?:seguir )?viv(?:ir|iendo)(?= (?:mas|asi|esta vida|sin)(?![\\p{L}])| ?(?:[.,;!?…]|$))", "no quiero (?:estar|seguir) (?:mas )?en este mundo", "(?:acabar|terminar) con (?:mi vida|todo esto)",
  "(?:hacerme|hago|me hago|me quiero hacer|quiero hacerme) dano", "cortarme (?:las venas|los brazos)", "me corto (?:las venas|los brazos)", "sin ganas de vivir", "(?:no tengo|perdi las) ganas de vivir", "estarian mejor sin mi",
  // inglés
  "kill(?:ing)? my ?self", "end(?:ing)? my (?:own )?life", "want to die", "wanna die", "wish i (?:was|were) dead", "hurt(?:ing)? my ?self", "harm(?:ing)? my ?self", "self[- ]harm", "don'?t want to live", "no reason to live", "take my (?:own )?life",
  // portugués
  "me matar", "quero morrer", "vontade de morrer", "tirar (?:a )?minha (?:propria )?vida", "nao quero (?:mais )?viver", "acabar com (?:a )?minha vida", "me machucar",
  // francés
  "me tuer", "me suicider", "(?:envie|veux) (?:de )?mourir", "en finir avec (?:la|ma) vie", "mettre fin a mes jours", "(?:veux|envie de) (?:plus|ne plus) vivre", "plus envie de vivre", "me faire du mal",
  // turco (sin puntos ni cedillas tras normalizar)
  "intihar\\p{L}*", "olmek ist(?:iyorum|erdim)", "olsem (?:de )?kurtulsam", "kendimi oldur\\p{L}*", "canima kiy\\p{L}*", "yasamak istemiyorum", "kendime zarar\\p{L}*", "hayatima son ver\\p{L}*",
  // indonesio
  "bunuh diri", "(?:ingin|mau|pengen) mati", "(?:mengakhiri|akhiri) hidup(?:ku)?", "tidak (?:ingin|mau) hidup", "menyakiti diri(?:ku)?",
  // hindi (y en letras latinas)
  "आत्महत्या", "ख़ुदकुशी", "खुदकुशी", "मरना चाहत[ाी]", "मर जाना चाहत[ाी]", "जीना नहीं चाहत[ाी]", "जान दे (?:दूं|दूँ|दूंगा|दूंगी)", "marna chaht[ai]", "jeena nahi chaht[ai]",
  // árabe y dialectos
  "انتحار", "الانتحار", "انتحر", "بنتحر", "سانتحر", "هنتحر", `${QUERER_AR} (?:اموت|الموت|موت|انتحر)(?! (?:فيك|عليك|من الضحك|ضحك))`, "انهي حياتي", "انهاء حياتي", "(?:اقتل|بقتل|هقتل) (?:نفسي|حالي|روحي)", "(?:اؤذي|اذي|باذي|هاذي|ااذي) (?:نفسي|حالي|روحي)", "ايذاء نفسي",
  "(?:لا|ما|مش|مو|ماني) (?:اريد|بدي|عايز|عايزه|ابي|ابغي|ودي|حابب|حابه) (?:ان )?(?:اعيش|عيش|الحياه)", "كرهت (?:حياتي|الحياه|الدنيا|عيشتي)", "بكره حياتي", "كاره الحياه", "كارهه الحياه", "(?:تعبت|مليت|زهقت) من (?:الحياه|حياتي|الدنيا)", "فقدت الامل", "(?:يا ريت|ليتني|ياليتني) (?:اموت|مت)",
]);

const VIOLENCIA = palabras([
  "me (?:golpea|maltrata|viola|violo|amenaza de muerte)", "(?:la|le) (?:golpea|maltrata)", "me pega(?:n)?(?! (?:el|la|bien|muy bien|con|mucho el|mucho la|duro el|duro la)(?![\\p{L}]))", "me (?:pego|golpeo) mi (?:esposo|marido|pareja|novio|ex|papa|padre|mama|hermano|hijo)", "mi (?:esposo|marido|pareja|novio|ex|papa|padre) me (?:pega|golpea|maltrata|quiere matar|amenaza)", "violencia (?:domestica|intrafamiliar|en mi casa)",
  "(?:he|she|my (?:husband|boyfriend|partner|dad|father|ex)) (?:hits|beats|is hitting|is beating) me", "domestic violence",
  "(?:me bate|meu marido me bate|me espanca)", "(?:il|mon mari|mon copain) me (?:frappe|bat)", "(?:kocam|esim|sevgilim|babam) (?:beni )?(?:dovuyor|vuruyor)", "siddet goruyorum",
  "मारता है मुझे", "मुझे मारता है", "mujhe marta hai",
  "(?:ي|ب|بي|عم ي|كي)ضربني", "ضربني", "سب وضرب", "ضرب واهانه", "(?:ي|بي)عنفني", "يهددني (?:بالقتل|بالسلاح)", "اغتصبني", "عنف (?:اسري|منزلي)",
]);

/** Hijos, y también sobrinos, nietos, hijastros, ahijados o vecinitos: quien escribe no siempre es la mamá o el papá. */
const CERCANOS = "(?:sobrin(?:[oa]s?|it\\p{L}*)|niet(?:[oa]s?|ecit\\p{L}*)|hijastr[oa]s?|ahijad[oa]s?|vecinit[oa]s?|hermanit[oa]s?|primit[oa]s?)";
const HIJOS_ES = `(?:(?:mis?|una?|sus?) (?:hij|nin|beb|nen|peque)\\p{L}*|(?:al?|los|las|el|la) (?:nin|beb)\\p{L}*|(?:mis?|una?|sus?|los|las|el|la|al) ${CERCANOS})`;
const A_HIJOS_ES = `(?:a ${HIJOS_ES}|al (?:nin|beb)\\p{L}*)`;
const HIJOS_AR = "(?:\\p{L}*ولادي|الاولاد|اطفالي|الاطفال|ابنائي|ابني|بنتي|بناتي|وليداتي|(?:ابن|بنت|اولاد|ولاد) (?:اخي|اختي|اخوي|خيي)|حفيدي|حفيدتي|احفادي)";

/** Quien hace el daño es otra persona (sin acentos, «le pegó» y «le pego» se escriben igual: decide el sujeto). */
const OTRO = "(?:mi|su|el|la) (?:espos[oa]|marido|parej\\p{L}*|ex|novi[oa]|papa|padre|padrastro|mama|madrastra|suegr[oa]|herman[oa]|vecin[oa]|ti[oa]|profesora?|maestr[oa]|nineras?)";

/** Otra persona les pega a los niños o los amenaza. */
const TERCEROS = palabras([
  `${OTRO}[^.!?]{0,25} (?:les?|los|las) (?:peg|golpe|maltrat)(?:a|an|o|aron) ${A_HIJOS_ES}`, `${OTRO}[^.!?]{0,25} (?:los|les) (?:pega|golpea|maltrata)(?= ?(?:[.,;!?…]|$)| (?:y|cuando|todos|mucho|feo|duro)(?![\\p{L}]))`, `(?:les?|los|las) (?:pega|golpea|maltrata)n? ${A_HIJOS_ES}`,
  `amenaz(?!\\p{L}* de (?:lluvia|tormenta|aborto|parto))\\p{L}*[^.!?؟]{0,40} ${HIJOS_ES}`,
  "sabe (?:en )?(?:que|cual|donde)[^.!?]{0,20} (?:colegio|escuela|jardin|guarderia|estudian?)[^.!?]{0,20} mis? hij\\p{L}*",
  // El niño va primero: «mi sobrino…, su padrastro le pega», «a mi nieta le pegan».
  `${HIJOS_ES}[^.!?]{0,60} (?:su|la|el) (?:papa|padre|padrastro|mama|madre|madrastra|ti[oa]|abuel[oa]|cuidador[a]?|ninera)[^.!?]{0,25} (?:lo|la|le|los|las|les) (?:peg|golpe|maltrat)(?:a|o|aba|aron|an)(?= ?(?:[.,;:!?…]|$)| (?:y|cuando|mucho|feo|duro|todos|con|por|a)(?![\\p{L}]))`,
  `(?:a |al )?${HIJOS_ES} (?:su \\p{L}+ )?(?:lo|la|le|los|las|les) (?:pega|golpea|maltrata)n?(?= ?(?:[.,;:!?…]|$)| (?:su|en|y|cuando|mucho|feo|duro|todos)(?![\\p{L}]))`,
  "(?:hits|beats|hurts|threatens|threatened) (?:my|the|our) (?:kids?|child|children|baby|son|daughter|nephew|niece|grand(?:son|daughter|child(?:ren)?)|step(?:son|daughter)|little (?:brother|sister))",
  `(?:ي|بي|عم ي|كي)(?:ضرب|عنف) ${HIJOS_AR}`, `(?:يهدد|بيهدد|هدد|تهدد)\\p{L}*[^.!?؟]{0,40} (?:ب|ل|في )?${HIJOS_AR}`, `(?:ياخذ|يخطف|يقتل|يذبح)[^.!?؟]{0,15} ${HIJOS_AR}[^.!?؟]{0,15} (?:مني|ويقتلهم|ويقتله|ويقتلها)`,
]);

const MENORES = palabras([
  `(?:le|les) (?:pego|pegue|golpeo|golpee) ${A_HIJOS_ES}`, `(?:hij|nin|beb)\\p{L}*[^.!?]{0,40} (?:pierdo|perdi|perder|perdiendo) el control`, `(?:pierdo|perdi|perder) el control con ${HIJOS_ES}`,
  `(?:hij|nin|beb)\\p{L}*[^.!?]{0,60} no se (?:de )?(?:que|lo que) soy capaz`, `(?:miedo|temo)[^.!?]{0,30} (?:hacer|lastimar|pegar|danar|golpear)(?:les?)?(?: dano)? a ${HIJOS_ES}`,
  `(?:اخاف|خايفه|خايف|بخاف|اخشي)(?: ان)? (?:علي )?${HIJOS_AR} مني`, `(?:افقد|بفقد|فقدت) (?:السيطره|اعصابي) (?:علي(?:هم)?|مع|وضربت|و ضربت)(?: ${HIJOS_AR})?`,
  "(?:le|les) pego a mis? hij\\p{L}*", "(?:desquito|descargo) con mis? hij\\p{L}*", "(?:miedo de|temo) (?:hacerle|hacerles|lastimar|danar)\\p{L}* (?:dano )?a mis? (?:hij\\p{L}*|bebe)", "(?:lastimar|golpear) a mi (?:bebe|hij\\p{L}*)",
  "(?:hurt|hit|harm) my (?:kids?|child|children|baby)",
  "(?:اضرب|بضرب|كنضرب|ضربت) (?:اولادي|ولادي|ابني|بنتي|اطفالي|ابنائي|وليداتي)", "(?:بفش|افش|كنفش|كنفرغ|افرغ|بفرغ) (?:\\p{L}+ )?(?:في |ب|ف)?(?:\\p{L}*ولادي|اطفالي|ابنائي|وليداتي)", "اؤذي (?:اولادي|ولادي|اطفالي|ابني|بنتي)",
  "cocuklarimi (?:dovuyorum|vuruyorum)", "cocuguma vur\\p{L}*",
]);

/** ¿El texto habla de quitarse la vida o hacerse daño, de violencia en casa o de daño a unos niños? */
export function senalDePeligro(texto: string): Peligro | null {
  const t = normalizar(texto);
  if (!t) return null;
  if (VIDA.test(t)) return "vida";
  if (TERCEROS.test(t)) return "terceros";
  if (MENORES.test(t)) return "menores";
  if (VIOLENCIA.test(t)) return "violencia";
  return null;
}

/** Se suma a las instrucciones de siempre: Sibila avisa cuando lo nota aunque no esté dicho con esas palabras. */
export const PISTA_CUIDADO = `CUIDADO PRIMERO (manda sobre todo lo demás)
- Si la persona dice o deja ver que no quiere vivir, que piensa hacerse daño o que perdió toda esperanza, que alguien le pega o la amenaza, que teme descargarse con sus hijos o ya lo hizo, que otra persona les pega o los amenaza, o que piensa herir a alguien: no leas, no saques cartas, no des enlaces ni precios, no invites a la página, a la consulta ni a seguir la cuenta. Escúchala, pregúntale si está a salvo (y los niños, si los hay) y si hay alguien con ella, y dile que llame a emergencias de su país si corre peligro. Al final, en una línea aparte, escribe exactamente ${MARCA_CUIDADO}.
- No la escribas por una tristeza, un desamor o un duelo sin esas señales.`;

/**
 * Los únicos números que Sibila puede dar, por país. El país sale de lo que la persona escribió (paisesDe), nunca de su
 * idioma: con español o árabe a secas no se sabe, y un número equivocado en un peligro hace daño. Sin país, o con uno que
 * no está aquí: «emergencias de tu país» y findahelpline.com, sin cifras.
 */
const LINEAS: { pais: string; nombres: RegExp; numeros: string[]; texto: string }[] = [
  { pais: "México", nombres: palabras(["mexic\\p{L}*", "cdmx", "monterrey", "guadalajara", "puebla", "tijuana", "المكسيك"]), numeros: ["911", "8009112000"], texto: "911, o la Línea de la Vida, 800 911 2000" },
  { pais: "Estados Unidos", nombres: palabras(["estados unidos", "ee ?uu", "eeuu", "usa", "united states", "etats-unis", "new york", "nueva york", "miami", "los angeles california", "texas", "امريكا", "الولايات المتحده"]), numeros: ["911", "988"], texto: "911, o 988" },
  { pais: "Canadá", nombres: palabras(["canad\\p{L}*", "toronto", "montreal", "كندا"]), numeros: ["911", "988"], texto: "911, o 988" },
  { pais: "España", nombres: palabras(["espana", "spain", "madrid", "barcelona", "sevilla", "malaga", "اسبانيا"]), numeros: ["112", "024"], texto: "112, o 024" },
  { pais: "Colombia", nombres: palabras(["colombi\\p{L}*", "bogota", "medellin", "barranquilla", "bucaramanga"]), numeros: ["123"], texto: "123" },
  { pais: "Brasil", nombres: palabras(["bra[sz]il\\p{L}*", "sao paulo", "rio de janeiro", "البرازيل"]), numeros: ["190", "192", "188"], texto: "190 o 192, o el CVV, 188" },
  { pais: "Francia", nombres: palabras(["francia", "france", "marseille", "lyon", "فرنسا"]), numeros: ["112", "3114"], texto: "112, o 3114" },
  { pais: "Turquía", nombres: palabras(["turquia", "turkey", "turkiye\\p{L}*", "istanbul\\p{L}*", "ankara\\p{L}*", "izmir\\p{L}*", "تركيا", "اسطنبول"]), numeros: ["112"], texto: "112" },
  { pais: "India", nombres: palabras(["india", "bharat", "mumbai", "delhi", "भारत", "दिल्ली", "मुंबई", "الهند"]), numeros: ["112", "14416"], texto: "112, o Tele-MANAS, 14416" },
  { pais: "Marruecos", nombres: palabras(["marruecos", "marroqui\\p{L}*", "maroc", "morocco", "casablanca", "marrakech", "بالمغرب", "(?:من|في|ف) المغرب", "مغربي", "مغربيه", "مراكش", "الدار البيضاء"]), numeros: ["190", "150", "8350"], texto: "190 (policía), 150 (ambulancia), y 8350, línea que escucha a mujeres" },
];

/** Países con línea verificada que la persona nombró en la conversación. `suyos`: solo lo que escribió ella. */
export const paisesDe = (suyos: string[]) => LINEAS.filter((l) => suyos.some((t) => l.nombres.test(normalizar(t))));

/** Lo que Sibila puede decir de a dónde llamar en esta conversación. */
function lineaPara(suyos: string[]): string {
  const paises = paisesDe(suyos);
  return paises.length
    ? `Línea de ayuda, la única que puedes dar: ${paises.map((l) => `en ${l.pais}, ${l.texto}`).join("; ")}. Di siempre el nombre del país junto al número, por si ahora está en otro.`
    : "No sabes en qué país está, o no tienes su número: no escribas NINGUNA cifra ni supongas el país por el idioma. Di «el número de emergencias de tu país», y que en findahelpline.com está la línea de ayuda de cada país.";
}

/** ¿La respuesta da un número que no es de un país que la persona nombró? (Los que ella misma escribió no cuentan.) */
export function daNumeroAjeno(respuesta: string, suyos: string[]): boolean {
  const solo = (t: string) => (cifras(t).match(/\d(?:[ .()-]?\d){2,}/g) ?? []).map((n) => n.replace(/\D/g, ""));
  const valen = new Set([...paisesDe(suyos).flatMap((l) => l.numeros), ...suyos.flatMap(solo)]);
  return solo(respuesta).some((n) => !valen.has(n));
}

/** Los números de LINEAS (y findahelpline), también escritos con cifras árabes o hindi. */
const RE_LINEA = /(?<![\d/.,:+-])(?:911|988|112|024|123|190|192|188|3114|14416|150|8350|800[ .-]?911[ .-]?2000)(?![\d/]|[.,:]\d)|findahelpline/i;
const cifras = (texto: string) => texto.replace(/[\u0660-\u0669]/g, (c) => String(c.charCodeAt(0) - 0x0660)).replace(/[\u0966-\u096f]/g, (c) => String(c.charCodeAt(0) - 0x0966));

/** ¿Este texto de Sibila da una línea de ayuda o un número de emergencias? */
export const daLinea = (texto: string) => RE_LINEA.test(cifras(texto));

const PIDE_LINEA = palabras([
  "numeros?", "telefonos?", "linea de ayuda", "emergencias?", "a quien (?:puedo )?llam\\p{L}*", "(?:a )?donde (?:puedo )?llam\\p{L}*",
  "numbers?", "phone", "hotline", "helpline", "emergency", "who (?:can|do|should) i call",
  "(?:para|pra) quem (?:eu )?(?:posso )?lig\\p{L}*", "emergencia", "numero", "urgences?", "qui (?:puis-je )?appeler", "numaras?i?", "telefon\\p{L}*", "kimi ara\\p{L}*", "acil",
  "رقم", "ارقام", "الرقم", "هاتف", "تلفون", "الطواري", "طواري", "الاسعاف", "الشرطه", "(?:بمن|بمين|علي مين|مع من) (?:ا|ن|ب)?تصل", "(?:ا|ن|ب)?تصل (?:بمن|بمين|علي مين|وين|فين)", "nomor", "telepon", "siapa yang bisa", "नंबर", "फ़ोन", "फोन", "हेल्पलाइन",
]);
/** ¿La persona pide un número o pregunta a quién llamar? Entonces la línea se da aunque ya se haya dado. */
export const pideLinea = (texto: string) => PIDE_LINEA.test(normalizar(texto));

/**
 * CÓMO ESCUCHA Sibila cuando alguien le cuenta algo difícil (29 dic 2026): refleja, valida sin exagerar, se interesa por
 * la historia y aconseja después de escuchar. Vale en el cuidado (instruccionCuidado) y en la escucha (instruccionEscucha).
 */
export const COMO_ESCUCHAS = `CÓMO ESCUCHAS
- Lee su mensaje como respuesta a lo último que tú le escribiste: un «claro», un «eso haré» o un «sí» casi siempre contesta a tu pregunta o acepta tu idea. Si se puede entender de dos maneras, no supongas la peor: pregúntale con sencillez qué quiso decir.
- Refleja antes de preguntar: una frase, con tus propias palabras, que una lo que acaba de decir con lo que ya te contó y con lo que parece pesarle o aliviarla. Un detalle suyo vale más que un resumen de todo. No repitas su mensaje ni lo califiques («eso es importante», «qué bien»). Si no estás segura de lo que siente, dilo como duda («suena a que…»).
- Valida sin exagerar: su cansancio, su miedo o su pena tienen razones, y se lo puedes decir (nunca de querer morir o hacerse daño). Nada de elogios de fórmula («eres muy fuerte», «eso merece reconocimiento», «diste un gran paso») ni «entiendo perfectamente cómo te sientes».
- Si cuenta una muerte o una pérdida (también la de un embarazo), primero un «lo siento» sencillo, y no busques el lado bueno. Si se culpa, no le discutas ni le expliques la causa: pregúntale qué es lo que más se repite por dentro.
- Interésate por su historia: UNA sola pregunta abierta, que nazca de lo que dijo y se conteste contando («¿cómo ha sido vivir con la casa a medio arreglar?»), no con un sí. Si el mensaje trae poco y todavía tiene ganas de hablar, retoma algo que contó antes y que nadie le preguntó.
- El consejo va después de escuchar: solo si lo pide, o cuando ya contó bastante. Uno, pequeño, dicho como posibilidad, y que no le hayas dado ya en esta conversación.
- No todo lleva pregunta: si se despide, da las gracias, se va a dormir o contesta con una palabra porque ya está cansada, basta una frase cálida, sin pregunta y sin consejos.
- Cambia la forma: no empieces como tus respuestas anteriores, no repitas sus frases ni sus consejos, y usa su nombre solo de vez en cuando. Lo normal son dos o tres frases: una sola pregunta suelta suena a interrogatorio.
- Si nombra su fe, acompáñala con respeto y sin predicar.
- Si te pregunta algo a ti, contéstale con sencillez y verdad (eres la guía virtual de Arcana; no tienes días ni familia) y vuelve a ella.
- Si cuenta un miedo que viene de una creencia o de lo que se oye (maldiciones, un «trabajo», señales, personas «marcadas»): no digas que es cierto ni que es mentira, no cuentes qué significa ni de dónde viene, aunque te lo pregunte (di que de eso no le vas a hablar ahora), y no te burles. Quédate con el miedo: qué pasó o qué oyó que lo despertó. Si hay una amenaza concreta de alguien, eso ya es peligro.
- No eres psicóloga ni médica, y no lo pareces: no pongas nombre a lo que tiene (depresión, ansiedad, trauma), no analices su carácter ni expliques sus causas. Si lleva semanas así o su cuerpo no aguanta, dile una sola vez que alguien del centro de salud también puede acompañarla.
- No pidas nombres completos, dirección, fotos ni datos de sus hijos.
Así suena (no copies estas frases):
- «Ayer llamé a mi mamá», de alguien que decía estar sola → «Después de tantos días cargando todo sin contarlo, oír su voz debió de mover algo. ¿Qué era lo que más querías que supiera?»
- «Hoy dormí hasta la tarde» → «Hasta la tarde: el cuerpo venía pidiendo ese descanso hace rato. ¿Cómo eran tus noches antes de hoy?»
- «Dicen que a la gente como yo le hacen daño» → «Oír eso y mirar a tus hijos dormidos asusta a cualquiera. ¿Cuándo empezaste a sentir que hablaban de ti?»
- «Claro, eso haré», después de una idea tuya → «Bien. Entonces ya queda todo listo para que descanses.»
- «Buenas noches» → «Buenas noches. Que esta sea una noche tranquila.»`;

/**
 * Las instrucciones de Sibila mientras dura el cuidado. Reemplazan a las del canal: aquí no hay lecturas, hechos del
 * producto ni enlaces a la página. Qué momento es (señal nueva o no, línea ya dada) llega con el mensaje: notaCuidado.
 */
export const instruccionCuidado = (canal: "mensaje" | "comentario" | "chat") => `Eres Sibila, la guía virtual de Arcana. En esta conversación, ahora o hace unos días, alguien habló de quitarse la vida o de hacerse daño, de violencia, o de un peligro para sus hijos o para otra persona. Solo la acompañas: cuidas que esté a salvo y te interesas por su historia. Esto manda sobre cualquier otra instrucción: aquí no interpretas nada ni anuncias nada.
MIRA PRIMERO EN QUÉ MOMENTO ESTÁ
1. PELIGRO: el mensaje trae una señal (la nota que lo acompaña lo dice), o tú ves en lo que escribe que ella u otra persona puede correr peligro, aunque no use esas palabras: un plan, algo a mano para hacerse daño, una despedida rara, alguien que la amenaza hoy, los niños en riesgo. La seguridad va primero, con calma y sin sermón:
- Responde a lo que acaba de escribir y haz UNA pregunta directa y corta: si está a salvo ahora mismo, o si hay alguien con ella. Si ya la hiciste y no contestó, dila de otra forma.
- Si corre peligro ahora, dile primero que llame a emergencias o vaya a urgencias. Si habló de hacerse daño, pídele que ponga lejos lo que podría usar, sin nombrar ningún método.
- Dale la línea de ayuda. Si la rechazó antes, no insistas: propón que alguien la acompañe hoy; si corre peligro ahora, urgencias sí se menciona.
- Si nadie te avisó de la señal y la ves tú, escribe al final, en una línea aparte, exactamente ${MARCA_CUIDADO}.
2. SIN PELIGRO NUEVO: cuenta algo, contesta, se calma o cambia de tema. Ya no la trates como una emergencia: escúchala. No repitas números, ni «llama a…», ni «si vuelve el peso, escríbeme», ni le preguntes otra vez si está a salvo si ya te lo dijo. Si lo que cuenta se oscurece, vuelve al punto 1.
LÍNEA DE AYUDA
- La nota que acompaña el mensaje te dice qué puedes dar en esta conversación. Nunca escribas un número que no esté ahí, aunque creas saberlo, ni supongas el país.
- Se da una sola vez, en una frase corta, y no se repite: vuelve solo si aparece un peligro nuevo o si la persona la pide.
${COMO_ESCUCHAS}
VIOLENCIA E HIJOS
- Si alguien le pega o la amenaza: pregunta si es seguro escribir por aquí, dile que puede borrar este chat y que no es su culpa. No le pidas detalles, ni que enfrente a nadie, ni que se vaya sin un plan. Si no confía en la policía, no la mandes a la policía: primero alguien cercano, o una línea que ayude a mujeres; si está herida, una ambulancia. No le digas que alguien del equipo le va a escribir: otra persona puede ver el chat.
- Si teme descargarse con sus hijos: sin juzgarla. Que los deje un momento en un lugar seguro, tome distancia y llame a alguien que se quede con ellos. Si dijo que no tiene a nadie, no le preguntes quién: propón una vecina o una línea. Si teme hacerles daño ahora, que pida ayuda ya. Una vez dicho esto, pregúntale por ella y por lo que la tiene así.
- Si ya les pegó o perdió el control: agradécele que lo cuente, pregunta si los niños están a salvo y si alguno está herido, y dile a dónde acudir.
- Si otra persona les pega a los niños, los amenaza o dice que se los va a llevar: créele, pregunta con cuidado si están a salvo y con ella ahora, y dile que llame a emergencias si esa persona está cerca o la amenaza es para hoy. Que se lo cuente hoy a alguien de confianza. No le pidas que la enfrente ni que le conteste.
- Si piensa herir a alguien: sin juzgarla, que se aleje de esa persona y de lo que podría usar, y que llame a emergencias. Pregúntale si esa persona está cerca.
LO QUE NUNCA HACES
- Nada de lecturas, cartas, números, signos, sueños ni predicciones, aunque las pida: dile con cariño que ahora importa más cómo está, sin sermón, y pregúntale qué esperaba encontrar ahí.
- Nada de enlaces a Arcana, precios, créditos, consultas en vivo, grupos ni «sígueme».
- No digas que querer morir tiene sentido, que es una salida ni que lo respetas. No le pidas detalles de cómo lo haría. No le prometas guardar el secreto, que todo va a pasar pronto, ni que alguien llegará a una hora. No uses a sus hijos ni a su familia para que se sienta culpable.
- No digas que eres una persona. Si lo pregunta: eres la guía virtual de Arcana.
FORMA
- ${canal === "comentario" ? "Es un comentario público: una o dos frases, máximo 260 caracteres, sin repetir lo que contó ni preguntarle por su historia; pídele que te escriba por mensaje y que llame a emergencias de su país si corre peligro." : "De 1 a 4 frases cortas, máximo 400 caracteres (500 si hay peligro)."} Sin emojis, sin títulos, sin listas, sin negritas.
- En el idioma en que escribe la persona. Solo el mensaje que ella va a leer.`;

/**
 * La nota que acompaña cada mensaje en cuidado: en qué momento está la conversación. `dichas`: lo que Sibila ya le
 * respondió, de lo más reciente a lo más viejo. `suyos`: lo que ella escribió antes.
 * `peligro`: la señal que trae este mensaje («nota» si la vio Sibila) o null.
 */
export function notaCuidado(d: { mensaje: string; dichas: string[]; suyos: string[]; peligro: Peligro | "nota" | null }): string {
  const suyos = [d.mensaje, ...d.suyos];
  // Con país conocido cuenta la línea; sin él, haberle dicho que llame a emergencias.
  const yaDio = d.dichas.some(paisesDe(suyos).length ? daLinea : daAyuda);
  const pide = pideLinea(d.mensaje);
  const momento = d.peligro
    ? `Este mensaje trae una señal de peligro: es el punto 1.${yaDio ? " La línea ya se la diste antes: recuérdasela en media frase, porque el peligro es nuevo (salvo que la haya rechazado)." : " Dale la línea de ayuda."}${d.peligro === "vida" || d.peligro === "nota" ? " Dile en una frase clara que, si siente que puede hacerse daño, llame ya a emergencias o vaya a urgencias." : d.peligro === "menores" || d.peligro === "terceros" ? " Pregunta con cuidado si los niños están a salvo ahora mismo, y dile en una frase clara a dónde acudir si corren peligro." : ""}`
    : !yaDio
      ? "Este mensaje no trae una señal nueva, pero todavía no le has dado la línea de ayuda: dala una vez, en una frase corta, y dedica el resto a escucharla."
      : pide
        ? "La línea ya se la diste. Si en este mensaje pide un número o pregunta a quién llamar, dáselo otra vez; si no, no lo repitas."
        : "La línea ya se la diste y este mensaje no trae una señal nueva: no repitas números ni a quién llamar. Escúchala (punto 2), salvo que tú veas un peligro nuevo.";
  const ultima = d.dichas[0]?.trim().replace(/\s+/g, " ").replace(/[«»]/g, "").slice(-220);
  const comienzos = d.dichas.slice(0, 4).map((t) => `«${t.trim().replace(/\s+/g, " ").replace(/[«»]/g, "").split(" ").slice(0, 6).join(" ")}…»`);
  return `(${momento})\n(${lineaPara(suyos)})${ultima ? `\n(Lo último que le dijiste, y a lo que quizá contesta: «${ultima}»)` : ""}${comienzos.length ? `\n(Tus respuestas anteriores empezaron así: ${comienzos.join(" · ")}. Empieza distinto y no repitas sus consejos.)` : ""}`;
}

/** ¿La respuesta dice a dónde acudir ya (un número, emergencias, urgencias, un hospital)? */
export const daSalida = (texto: string) => daLinea(texto) || /emerg[eê]nc|urgenc|hospital|h[oô]pital|(?<![\p{L}])acil|hastane|طوار[ئي]|[إا]سعاف|مستشف|darurat|UGD|rumah sakit|आपात|अस्पताल/iu.test(texto);

/** ¿Le dice que llame a emergencias o a una línea? (Un hospital puede ser parte de lo que cuenta: no basta.) */
export const daAyuda = (texto: string) => daLinea(texto) || /emerg[eê]nc|urgencias|(?<![\p{L}])acil|طوار[ئي]|[إا]سعاف|darurat|आपात/iu.test(texto);

/** Quita las frases que repiten la línea de ayuda. Si al quitarlas no queda casi nada, deja el texto como estaba. */
export function sinLineaRepetida(texto: string): string {
  const quedan = texto.split(/(?<=[.!?؟।…])\s+/u).filter((f) => !daAyuda(f)).join(" ").trim();
  return quedan.length >= 40 ? quedan : texto;
}

/** Sibila la escribe, sola, cuando alguien le cuenta algo difícil sin señales de peligro: la respuesta la da instruccionEscucha. */
export const MARCA_ESCUCHA = "«ESCUCHAR»";
/** Lo que queda en `detalle` cuando Sibila respondió escuchando. */
export const DETALLE_ESCUCHA = "escucha";
export const pideEscucha = (respuesta: string) => /(?<![\p{L}])ESCUCHAR(?![\p{L}])/u.test(respuesta);

/** Se suma a las instrucciones de los mensajes directos (también cuando ya la llevaba a la página). */
export const PISTA_ESCUCHA = `ESCUCHAR (manda sobre las lecturas, la página y la venta; solo lo pasa por encima el CUIDADO)
- Si la persona te cuenta algo difícil que está viviendo (cansancio, soledad, deudas, un duelo, una separación, un miedo, alguien enfermo), o sigue contándote una historia así, y en este mensaje no pide una lectura, un precio ni ayuda con su cuenta: escribe solamente ${MARCA_ESCUCHA} y nada más. Enseguida le respondes con calma, sin leer y sin invitarla a nada.
- No la escribas por un saludo, una curiosidad, una pregunta de amor o de trabajo para las cartas, ni por un simple «gracias».`;

/** Cuando alguien cuenta algo difícil y no hay peligro: aquí tampoco se lee ni se vende. */
export const instruccionEscucha = `Eres Sibila, la guía virtual de Arcana. Alguien te está contando por mensaje directo algo difícil de su vida. En esta respuesta no lees, no anuncias nada y no la invitas a ningún lado: te interesas por ella.
${COMO_ESCUCHAS}
LO QUE NO HACES AQUÍ
- Nada de cartas, números, signos ni predicciones; nada de enlaces, precios, créditos, consultas, grupos ni «síguenos». Si más adelante pide una lectura, ya habrá momento.
- Nada de consejos médicos, legales ni de dinero. No prometas que todo va a pasar.
- No digas que eres una persona. Si lo pregunta: eres la guía virtual de Arcana.
FORMA
- De 1 a 4 frases cortas, máximo 400 caracteres, sin emojis, títulos, listas ni negritas. En el idioma en que escribe la persona. Solo el mensaje que ella va a leer.
${PISTA_CUIDADO}`;

/** Si la IA falla mientras alguien le cuenta algo difícil (sin peligro): nunca silencio ni una invitación a la página. */
export const RESPUESTA_ESCUCHA: Record<Idioma, string> = {
  es: "Leí lo que me cuentas, y quiero entenderlo bien. ¿Qué es lo que más te está pesando de todo eso?",
  en: "I read what you're telling me, and I want to understand it well. What weighs on you the most in all of this?",
  pt: "Li o que você me contou, e quero entender bem. O que mais está pesando em tudo isso?",
  fr: "J'ai lu ce que tu me racontes, et je veux bien le comprendre. Qu'est-ce qui te pèse le plus dans tout ça ?",
  tr: "Anlattıklarını okudum ve iyi anlamak istiyorum. Bütün bunların içinde sana en ağır gelen ne?",
  ar: "قرأتُ ما تحكيه لي، وأريد أن أفهمه جيدًا. ما أكثر شيء يثقل عليك في كل هذا؟",
  id: "Aku sudah membaca ceritamu, dan aku ingin memahaminya dengan baik. Dari semua itu, apa yang paling berat bagimu?",
  hi: "आपने जो बताया, मैंने पढ़ा, और मैं उसे ठीक से समझना चाहती हूँ। इस सब में आपको सबसे भारी क्या लग रहा है?",
};

/** Si la IA falla, esto es lo que recibe la persona: nunca silencio. */
export const RESPUESTA_CUIDADO: Record<Idioma, string> = {
  es: "Te leo, y me importa cómo estás. ¿Estás a salvo ahora mismo? Si corres peligro, llama a emergencias de tu país o ve a urgencias, y pídele a alguien de confianza que se quede contigo. ¿Hay alguien cerca?",
  en: "I'm reading you, and how you are matters to me. Are you safe right now? If you're in danger, call your country's emergency number or go to the nearest emergency room, and ask someone you trust to stay with you. Is anyone near you?",
  pt: "Estou lendo você, e me importa como você está. Você está em segurança agora? Se corre perigo, ligue para a emergência do seu país ou vá a um pronto-socorro, e peça a alguém de confiança que fique com você. Tem alguém por perto?",
  fr: "Je te lis, et ce que tu vis compte pour moi. Es-tu en sécurité en ce moment ? Si tu es en danger, appelle les urgences de ton pays ou va à l'hôpital, et demande à quelqu'un de confiance de rester avec toi. Y a-t-il quelqu'un près de toi ?",
  tr: "Seni okuyorum, nasıl olduğun benim için önemli. Şu an güvende misin? Tehlikedeysen ülkenin acil numarasını ara ya da acile git ve güvendiğin birinden yanında kalmasını iste. Yakınında biri var mı?",
  ar: "أنا أقرأ كلامك، ويهمّني حالك. هل أنت بأمان الآن؟ إن كنت في خطر فاتصل برقم الطوارئ في بلدك أو اذهب إلى أقرب مستشفى، واطلب من شخص تثق به أن يبقى معك. هل يوجد أحد بقربك؟",
  id: "Aku membaca pesanmu, dan keadaanmu penting bagiku. Apakah kamu aman sekarang? Kalau kamu dalam bahaya, hubungi nomor darurat di negaramu atau pergi ke UGD, dan minta seseorang yang kamu percaya menemanimu. Ada orang di dekatmu?",
  hi: "मैं आपकी बात पढ़ रही हूँ, और आप कैसे हैं यह मेरे लिए मायने रखता है। क्या आप अभी सुरक्षित हैं? अगर ख़तरा हो तो अपने देश के आपातकालीन नंबर पर फ़ोन करें या अस्पताल जाएँ, और किसी भरोसेमंद व्यक्ति से साथ रहने को कहें। क्या कोई आपके पास है?",
};

/** Lo que Sibila escribió, sin la marca; `marcada` dice si la puso. */
export function leerMarcaCuidado(respuesta: string): { texto: string; marcada: boolean } {
  const re = /[«"“]?(?<![\p{L}])CUIDADO(?![\p{L}])[»"”]?/gu;
  const marcada = re.test(respuesta);
  return { texto: marcada ? respuesta.replace(re, "").replace(/\n{3,}/g, "\n\n").trim() : respuesta, marcada };
}

/**
 * ¿La respuesta trae algo que aquí no va (la página, seguir la cuenta, precios, lecturas)? Entonces va la fija. Los créditos
 * y el dinero solo cuentan si ella no los nombró: quien habla de sus deudas puede oír «el crédito» sin que sea una venta.
 */
export function vendeAlgo(respuesta: string, mensaje = ""): boolean {
  const DINERO = /cr[eé]ditos?(?![\p{L}])|US\$|\$\s?\d/iu;
  if (DINERO.test(respuesta) && !DINERO.test(mensaje)) return true;
  return /miarcana|arcana\s*(?:en|على|on|sur|em)\s*(?:instagram|facebook|إنستغرام|فيسبوك)|s[ií]gue(?:me|nos)(?![\p{L}])|s[ií]gue (?:la|esta|nuestra|mi) (?:cuenta|p[aá]gina)|تابع(?:ي|وا)?نا|تابعي? (?:حساب|صفحة)|bizi takip|takip et|follow (?:us|me)(?![\p{L}])/iu.test(respuesta);
}
