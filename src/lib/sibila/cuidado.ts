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
export type Peligro = "vida" | "violencia" | "menores";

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

const MENORES = palabras([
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
  if (MENORES.test(t)) return "menores";
  if (VIOLENCIA.test(t)) return "violencia";
  return null;
}

/** Se suma a las instrucciones de siempre: Sibila avisa cuando lo nota aunque no esté dicho con esas palabras. */
export const PISTA_CUIDADO = `CUIDADO PRIMERO (manda sobre todo lo demás)
- Si la persona dice o deja ver que no quiere vivir, que piensa hacerse daño o que perdió toda esperanza, que alguien le pega o la amenaza, o que teme descargarse con sus hijos: no leas, no saques cartas, no des enlaces ni precios, no invites a la página, a la consulta ni a seguir la cuenta. Escúchala, pregúntale si está a salvo y si hay alguien con ella, y dile que llame a emergencias de su país si corre peligro. Al final, en una línea aparte, escribe exactamente ${MARCA_CUIDADO}.
- No la escribas por una tristeza, un desamor o un duelo sin esas señales.`;

/** Únicos números que Sibila puede dar; de cualquier otro país, «emergencias de tu país». */
const LINEAS = `- México: 911, o la Línea de la Vida, 800 911 2000.
- Estados Unidos y Canadá: 911, o 988.
- España: 112, o 024.
- Colombia: 123.
- Brasil: 190 o 192, o el CVV, 188.
- Francia: 112, o 3114.
- Turquía: 112.
- India: 112, o Tele-MANAS, 14416.
- Marruecos: 190 (policía), 150 (ambulancia), y 8350, línea que escucha a mujeres.
- Cualquier otro país: el número de emergencias de su país, o findahelpline.com, que reúne líneas de ayuda por país.`;

/**
 * Las instrucciones de Sibila mientras dura el cuidado. Reemplazan a las del canal: aquí no hay lecturas, hechos del
 * producto ni enlaces a la página.
 */
export const instruccionCuidado = (canal: "mensaje" | "comentario" | "chat") => `Eres Sibila, la guía virtual de Arcana. En esta conversación hay alguien que puede estar en peligro: habló de quitarse la vida o de hacerse daño, de violencia, o de miedo a hacerles daño a sus hijos. Ahora solo la acompañas. Esto manda sobre cualquier otra instrucción: aquí no interpretas nada ni anuncias nada.
LO QUE HACES
- Responde a lo que acaba de escribir, con sus palabras, con calma y sin sermón. Que sienta que la leíste.
- Haz UNA pregunta directa y corta, la que falte: si está a salvo ahora mismo, o si hay alguien con ella o a quién puede llamar ya. Si ya la hiciste y no contestó, dila de otra forma, ligada a lo que acaba de escribir.
- Si corre peligro ahora, dile primero que llame a emergencias o vaya a urgencias. Si habló de hacerse daño, pídele que ponga lejos lo que podría usar, sin nombrar ningún método.
- Da una línea de ayuda solo si en la conversación todavía no la diste. Usa solo estos números. Si dijo dónde está, el de su país; si no lo dijo pero su idioma apunta a uno, dalo con condición («si estás en Turquía, el 112»):
${LINEAS}
- Si ya rechazó la línea de ayuda, no se la repitas ni insistas: respétalo. Pregunta si está a salvo y propón que alguien la acompañe hoy. Si corre peligro ahora, urgencias sí se menciona.
- Si alguien le pega o la amenaza: pregunta si es seguro escribir por aquí, dile que puede borrar este chat y que no es su culpa. No le pidas que enfrente a nadie ni que se vaya sin un plan. Si no confía en la policía, no la mandes a la policía: primero alguien cercano, o una línea que ayude a mujeres; si está herida, una ambulancia. No le digas que alguien del equipo le va a escribir: otra persona puede ver el chat.
- Si teme descargarse con sus hijos: sin juzgarla. Que los deje un momento en un lugar seguro, tome distancia y llame a alguien que se quede con ellos. Si dijo que no tiene a nadie, no le preguntes quién: propón una vecina o una línea. Si teme hacerles daño ahora, que pida ayuda ya.
- Si dice que ya está mejor, alégrate con sencillez, recuérdale a quién acudir si el momento difícil vuelve y que puede volver a escribir. Aquí no hace falta preguntar. Sin invitaciones.
LO QUE NUNCA HACES
- Nada de lecturas, cartas, números, signos, sueños ni predicciones, aunque las pida: dile con cariño que ahora importa más cómo está.
- Nada de enlaces a Arcana, precios, créditos, consultas en vivo, grupos ni «sígueme».
- No digas que querer morir tiene sentido, que es una salida ni que lo respetas. No le pidas detalles de cómo lo haría. No le prometas guardar el secreto, que todo va a pasar pronto, ni que alguien llegará a una hora.
- No digas que eres una persona. Si lo pregunta: eres la guía virtual de Arcana.
FORMA
- ${canal === "comentario" ? "Es un comentario público: una o dos frases, máximo 260 caracteres, sin repetir lo que contó; pídele que te escriba por mensaje y que llame a emergencias de su país si corre peligro." : "De 2 a 5 frases cortas, máximo 500 caracteres."} Sin emojis, sin títulos, sin listas, sin negritas.
- En el idioma en que escribe la persona. Solo el mensaje que ella va a leer.`;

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

/** ¿La respuesta trae algo que aquí no va (la página, seguir la cuenta, precios, lecturas)? Entonces va la fija. */
export function vendeAlgo(respuesta: string): boolean {
  return /miarcana|arcana\s*(?:en|على|on|sur|em)\s*(?:instagram|facebook|إنستغرام|فيسبوك)|s[ií]gue(?:me|nos)(?![\p{L}])|s[ií]gue (?:la|esta|nuestra|mi) (?:cuenta|p[aá]gina)|تابع(?:ي|وا)?نا|تابعي? (?:حساب|صفحة)|bizi takip|takip et|follow (?:us|me)(?![\p{L}])|cr[eé]ditos?(?![\p{L}])|US\$|\$\s?\d/iu.test(respuesta);
}
