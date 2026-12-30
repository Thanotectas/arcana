import { PAQUETE_SUELTA, PAQUETES } from "@/lib/creditos";
import { playVende } from "@/lib/marca/play";
import { precioUSDPara } from "@/lib/pagos/paridad";
import { convieneSuelta, esGolfo, sinPaypal } from "@/lib/pagos/suelta-reglas";
import { normalizar } from "@/lib/sibila/cuidado";
import type { Mercado } from "./venta-chat";

/**
 * El precio exacto que Sibila dice en el chat (30 dic 2026). Dos partes, las dos puras:
 * 1. paisDicho: el país de la persona, SOLO si ella lo dijo («vivo en Lima», «أنا من العراق», «Almanya'da yaşıyorum») o si
 *    lo contesta cuando Sibila se lo pregunta. Nunca se supone por el idioma.
 * 2. precioChat: lo que la página le va a cobrar por su primera compra desde ese país, con las mismas funciones que usa
 *    el pago (src/lib/pagos/suelta.ts). Si allí no se puede pagar, lo dice: no hay cifra.
 */

// --- El país -----------------------------------------------------------------------------------

/** Códigos que Intl nombra pero que no son el país donde alguien vive y paga (o que ya no existen). */
const FUERA = new Set("AC AN AQ BU BV CP CQ CS DD DG DY EA EU EZ FQ FX HM HV IC JT MI NH NQ NT PC PU PZ QO QU RH SU TA TP UK UM UN VD WK XA XB YD YU ZR ZZ".split(" "));
/** Otras formas de decir el país, gentilicios que no salen de su nombre y las ciudades más nombradas (todo ya normalizado). */
const APODOS: Record<string, string> = {
  CO: "tolima quindio antioquia cundinamarca risaralda boyaca narino bogota medellin cali barranquilla cartagena bucaramanga pereira manizales cucuta ibague بوغوتا",
  MX: "mejico cdmx ciudad+de+mexico monterrey guadalajara puebla tijuana queretaro merida+yucatan",
  PE: "lima arequipa trujillo+peru cusco", EC: "quito guayaquil cuenca+ecuador", VE: "caracas maracaibo valencia+venezuela barquisimeto",
  CL: "santiago+de+chile valparaiso concepcion+chile", AR: "buenos+aires rosario+argentina mendoza+argentina", BO: "la+paz+bolivia santa+cruz+de+la+sierra cochabamba",
  UY: "montevideo", PY: "asuncion", CR: "san+jose+de+costa+rica", GT: "ciudad+de+guatemala", HN: "tegucigalpa san+pedro+sula", NI: "managua", DO: "dominicana rep+dominicana santo+domingo", CU: "la+habana", PA: "",
  US: "nueva+jersey new+jersey estados+unidos eeuu ee+uu ee.uu ee.uu. ee.+uu. ee.+uu usa u.s.a. united+states miami new+york nueva+york houston chicago los+angeles+california texas florida+usa california امريكا الولايات+المتحده amerika abd",
  ES: "madrid barcelona sevilla malaga bilbao zaragoza", GB: "inglaterra londres england london بريطانيا انجلترا انكلترا لندن ingiltere londra", BR: "sao+paulo rio+de+janeiro", FR: "paris باريس", IT: "roma+italia milan",
  IQ: "بغداد البصره الموصل اربيل كربلاء النجف كركوك السليمانيه بابل", SY: "سوريه الشام دمشق حلب حمص اللاذقيه حماه ادلب", LB: "بيروت طرابلس+لبنان", EG: "القاهره الاسكندريه الجيزه المنصوره اسيوط",
  SA: "المملكه+السعوديه السعوديه الرياض جده الدمام المدينه+المنوره مكه", AE: "الامارات دبي ابوظبي ابو+ظبي الشارقه emiratos+arabes dubai", KW: "", QA: "الدوحه", BH: "المنامه", OM: "سلطنه+عمان مسقط", JO: "الزرقاء+الاردن اربد",
  PS: "فلسطين غزه الضفه الضفه+الغربيه رام+الله نابلس الخليل القدس palestina filistin", YE: "صنعاء عدن تعز", LY: "بنغازي طرابلس+ليبيا مصراته", SD: "الخرطوم ام+درمان", DZ: "الجزاير وهران قسنطينه", MA: "الدار+البيضاء كازا مراكش طنجه فاس اكادير casablanca", TN: "صفاقس سوسه",
  TR: "تركيا اسطنبول istanbul ankara izmir bursa antalya adana konya gaziantep mersin turkiye turkiya", DE: "المانيا برلين berlin almanya", CY: "kktc kuzey+kibris", NL: "holanda هولندا hollanda", SE: "السويد", AZ: "baku",
};
/** «soy colombiana», «انا عراقيه», «Azerbaycanliyim»: raíces completas, sin nombres de persona. */
const GENTILICIOS: Record<string, string> = {
  CO: "colombian[oa]", MX: "mexican[oa]", PE: "peruan[oa]", EC: "ecuatorian[oa]", VE: "venezolan[oa]", CL: "chilen[oa]", AR: "argentin[oa]", BO: "bolivian[oa]", UY: "uruguay[oa]", PY: "paraguay[oa]", CR: "costarricense|tic[oa]", GT: "guatemaltec[oa]", HN: "honduren[oa]", SV: "salvadoren[oa]", NI: "nicaraguense", PA: "panamen[oa]", DO: "dominican[oa]", CU: "cuban[oa]", ES: "espanol[a]?", PR: "puertorriquen[oa]|boricua",
  IQ: "عراقيه?", SY: "سوريه?", LB: "لبنانيه?", EG: "مصريه?", SA: "سعوديه?", AE: "اماراتيه?", KW: "كويتيه?", QA: "قطريه?", BH: "بحرينيه?", OM: "عمانيه?", JO: "اردنيه?", PS: "فلسطينيه?", YE: "يمنيه?", LY: "ليبيه?", SD: "سودانيه?", DZ: "جزاير[يى]ه?", MA: "مغربيه?", TN: "تونسيه?", TR: "تركيه?",
};

const escapar = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
interface Lista { nombres: Map<string, string>; esPais: Set<string>; re: string }
let lista: Lista | null = null;
function paises(): Lista {
  if (lista) return lista;
  const nombres = new Map<string, string>();
  const idiomas = ["es", "ar", "tr", "en", "fr", "pt"].map((l) => new Intl.DisplayNames([l], { type: "region", fallback: "none" }));
  for (let a = 65; a <= 90; a++)
    for (let b = 65; b <= 90; b++) {
      const codigo = String.fromCharCode(a, b);
      if (FUERA.has(codigo)) continue;
      for (const d of idiomas) {
        const n = d.of(codigo);
        if (n) nombres.set(normalizar(n), codigo);
      }
    }
  // «Armenia, Quindío» y «Líbano, Tolima» son Colombia: el departamento manda como un país.
  const esPais = new Set([...nombres.keys(), ..."tolima quindio antioquia cundinamarca risaralda boyaca narino".split(" ")]);
  for (const [codigo, t] of Object.entries(APODOS)) for (const n of t.split(" ")) if (n) nombres.set(normalizar(n.replace(/\+/g, " ")), codigo);
  // El más largo primero: «guinea ecuatorial» antes que «guinea», «sudan del sur» antes que «sudan».
  const re = [...nombres.keys()].filter((n) => n.length > 2).sort((x, y) => y.length - x.length).map(escapar).join("|");
  lista = { nombres, esPais, re };
  return lista;
}

/** ¿Este texto de Sibila pregunta el país? Entonces un «Perú» a secas lo contesta. */
export const preguntaPais = (texto: string | null | undefined) => /qu[eé] pa[ií]s|(?:أي|اي) (?:بلد|دولة)|hangi ülke/iu.test(texto ?? "");

const FIN = "(?![\\p{L}\\p{M}])";
const INI = "(?<![\\p{L}\\p{M}])";
const VERBO_AR = "(?:ساكنه?|ساكنين|عايشه?|عايشين|عايشه|اعيش|اسكن|مقيمه?|مقيمين|متواجده?|موجوده?)";
const EN_AR = "(?:(?:في|ف|من) (?:دوله |مدينه )?|ب)";
const POS_TR = "'? ?(?:da|de|ta|te)";
const DE_TR = "'? ?(?:dan|den|tan|ten)";

/** Alguien más antes del país («mi ex vive en…», «زوجي من…», «sevgilim Almanya'da»): ese país no es el suyo. */
const OTRA_PERSONA = new RegExp(
  `${INI}(?:mi (?:ex|espos[oa]|marido|mujer|novi[oa]|pareja|hij[oa]|mama|papa|madre|padre|hermana|hermano|amig[oa]|amor|suegra|familia)|ellos|ella|exnovio|[وف]?(?:زوجي|زوجتي|حبيبي|حبيبتي|خطيبي|خطيبتي|طليقي|امي|ابي|بابا|ماما|اخي|اختي|صديقي|صديقتي|ابني|بنتي|اهلي|هو|هي|شخص|واحد)|sevgilim|esim|kocam|karim|annem|babam|kardesim|arkadasim|nisanlim|oglum|kizim)${FIN}`,
  "u",
);
/** Un viaje, un deseo, un sueño, un pasado, una negación o un nombre propio justo antes del país: tampoco. */
const NO_ES_AHI = new RegExp(
  `${INI}(?:(?:no|nunca|jamas|tampoco) (?:soy|somos|estoy|vivo|es)|(?:quiero|quisiera|queria|gustaria|voy a|sueno con|sone) .*|viaj\\p{L}*|vivia|vivi|naci|hombre|gente|(?:ما|مو|مش|ليس|لست|لا) ?(?:من|في|ساكنه?|عايشه?|مقيمه?|اعيش)?|(?:اريد|ابغي|ابغا|بدي|نفسي|حابه?|حلمت|كنت|كان|السفر|اسافر|اروح) .*|(?:me llamo|mi nombre es|اسمي|adim|ismim|benim adim))[ ,]*(?:de |en |a |para |من |في |ب|la |el )*$`,
  "u",
);
/** ¿Lo que va antes del país dice que no es donde está ella? Se mira desde el último «yo / soy / انا». */
function ajeno(t: string, pos: number): boolean {
  const antes = t.slice(0, pos);
  const yo = [...antes.matchAll(new RegExp(`${INI}(?:yo|soy|somos|estoy|estamos|[وف]?(?:انا|اني|نحن|احنا)|ben)${FIN}`, "gu"))].at(-1);
  return OTRA_PERSONA.test(yo ? antes.slice(yo.index) : antes) || NO_ES_AHI.test(antes);
}

interface Mencion { codigo: string; ini: number; fin: number }
let lector: RegExp | null = null;
/** Los países y ciudades que nombra el texto. «Barcelona, Venezuela» o «عمان - الاردن» es un solo lugar: manda el último país. */
function lugares(t: string): Mencion[] {
  lector ??= new RegExp(`(?<![\\p{L}\\p{M}])(?:[وف]?ب)?(${paises().re})(?=(?:'?(?:da|de|ta|te|dan|den|tan|ten|li|lu)(?:y[iu]m|y[iu]z)?)?(?![\\p{L}\\p{M}]))`, "gu");
  const sueltas: (Mencion & { pais: boolean })[] = [];
  for (const m of t.matchAll(lector)) {
    const codigo = paises().nombres.get(m[1]);
    if (codigo) sueltas.push({ codigo, ini: m.index, fin: m.index + m[0].length, pais: paises().esPais.has(m[1]) });
  }
  const grupos: (Mencion & { pais: boolean })[] = [];
  for (const s of sueltas) {
    const g = grupos.at(-1);
    if (g && /^[ ,،/().-]*(?:de |en )?$/u.test(t.slice(g.fin, s.ini))) {
      if (s.pais || !g.pais) g.codigo = s.codigo;
      g.pais ||= s.pais;
      g.fin = s.fin;
    } else grupos.push({ ...s });
  }
  return grupos;
}

const LUGAR = "(?:(?!no |que |pensando|quiero|buscando|con |por |para |mi |una? relacion)[\\p{L}]+[ ,]+(?:de |del |en )?){0,3}?(?:la |el |los |las )?";
let reglas: { vive: RegExp[]; blando: RegExp[]; origen: RegExp[] } | null = null;
function reglasPais() {
  if (reglas) return reglas;
  // El lugar puede llevar su país detrás («Lima, Perú»): el patrón solo dice DÓNDE empieza; lugares() dice cuál es.
  const N = `(?:${paises().re})${FIN}`;
  const NT = `(?:${paises().re})`;
  const GENT = `(?:${Object.values(GENTILICIOS).join("|")})`;
  const re = (x: string) => new RegExp(x, "du");
  reglas = {
    // En primera persona, sin duda.
    vive: [
      re(`${INI}(?<!(?:no|nunca|jamas|que|si|cuando|te) )(?:vivo|resido|radico|vivimos)(?: aqui| aca| ahora| actualmente| hoy)? en ${LUGAR}(?<n>${N})`),
      re(`${INI}(?:me mude|nos mudamos|me vine|me vine a vivir) (?:a|para) (?:la |el |los |las )?(?<n>${N})`),
      re(`${INI}(?:te |le |les )?(?:escribo|escribiendo|escribimos|hablo|saludo) desde (?:la |el |los |las )?${LUGAR}(?<n>${N})`),
      re(`${INI}${"(?<n>"}${NT})${POS_TR}(?:yim|yiz| (?:yasiyor|oturuyor|kaliyor|ikamet ediyor)(?:um|uz))${FIN}`),
      re(`${INI}${"(?<n>"}${NT})${DE_TR} (?:yaziyor|ariyor)(?:um|uz)${FIN}`),
    ],
    // Puede hablar de otra persona, de un viaje o de un deseo: solo si el mensaje no nombra nada de eso.
    blando: [
      re(`${INI}(?:viviendo|radicad[oa]|residente|residenciad[oa]|establecid[oa]) (?:aqui |aca )?en ${LUGAR}(?<n>${N})`),
      re(`${INI}llevo (?:\\S+ )?(?:anos?|meses|tiempo) (?:viviendo )?en (?:la |el |los |las )?(?<n>${N})`),
      re(`${INI}(?:estoy|estamos|aqui|aca|me encuentro)(?: aqui| aca| ahora| actualmente)? en (?:la |el |los |las )?(?<n>${N})`),
      re(`${INI}(?:saludos|hola|bendiciones|aqui|aca|consulto|comunico) desde (?:la |el |los |las )?${LUGAR}(?<n>${N})`),
      re(`^desde (?:la |el |los |las )?(?<n>${N})`),
      re(`${INI}soy ${GENT} (?:pero |y )?(?:en|desde) (?:la |el |los |las )?(?<n>${N})`),
      re(`${INI}[وف]?${VERBO_AR}(?: حاليا| الان| هلا| الحين| هنا)? ${EN_AR}(?<n>${N})`),
      re(`${INI}[وف]?(?:اكتب|بكتب|اكلمك|بكلمك|اراسلك|احكي)(?: لك| لكم| اليك)? من (?<n>${N})`),
      re(`${INI}(?:انا|اني|احنا|نحن) (?:\\p{L}+ )?${GENT} (?:في |ف |ب)(?<n>${N})`),
      re(`${INI}${"(?<n>"}${NT})${DE_TR} (?:selam\\p{L}*|merhaba\\p{L}*)${FIN}`),
    ],
    // De dónde es: vale si no nombra otro lugar («soy de Colombia, llevo años en Chile» no dice dónde paga).
    origen: [
      re(`${INI}(?:soy|somos) (?:de|del) ${LUGAR}(?<n>${N})`),
      re(`${INI}[وف]?(?:انا|اني|احنا|نحن) (?:(?!برج|زمان|خايف|اعاني|تعبت)[\\p{L}]+ ){0,2}?من (?:دوله )?(?<n>${N})`),
      re(`^من (?:دوله )?(?<n>${N})`),
      re(`${INI}${"(?<n>"}${NT})'? ?l[iu]y[iu]m${FIN}`),
    ],
  };
  return reglas;
}

/** El lugar que empieza donde lo dice el patrón. «عمان» a secas puede ser Omán o Amán: no cuenta. */
function segun(t: string, rs: RegExp[], donde: Mencion[], seguro = false): string | null {
  for (const r of rs) {
    const m = r.exec(t);
    const pos = m?.indices?.groups?.n?.[0];
    if (!m || pos === undefined) continue;
    const g = donde.find((x) => pos >= x.ini && pos < x.fin);
    if (g && (seguro || !ajeno(t, pos)) && !(m.groups?.n === "عمان" && t.slice(g.ini, g.fin).replace(/^ب/, "") === "عمان")) return g.codigo;
  }
  return null;
}

const BANDERA = /([\u{1F1E6}-\u{1F1FF}])([\u{1F1E6}-\u{1F1FF}])/u;
/** Lo que acompaña a un país cuando la respuesta es solo el país. */
const CORTESIA = new RegExp(
  `${INI}(?:hola|gracias|muchas|buenas?|buenos|dias|tardes|noches|noche|sibila|soy|somos|estoy|vivo|yo|de|del|desde|en|la|el|los|las|ciudad|pues|si|claro|aqui|te|escribo|[وف]?(?:انا|من|في|ف|شكرا|مرحبا|اهلا|السلام|عليكم|دوله|مدينه|ساكنه?|عايشه?|مقيمه?|اكتب|لك|نعم)|ben|selam|merhaba|tesekkurler|tesekkur|ederim|evet|yaziyorum|yasiyorum|oturuyorum|da|de|dan|den|ta|te|tan|ten|liyim|luyum|dayim|deyim)${FIN}`,
  "gu",
);

const limpio = (texto: string) => normalizar(texto.replace(/(?<!\p{L})[éÉ]l(?!\p{L})/gu, "ellos")).replace(/[¡¿"«»()]/g, " ").replace(/\s+/g, " ").trim();

/** Contesta «¿desde qué país?»: el país nombrado o su gentilicio, si no habla de otra persona, de un viaje ni lo niega. */
function respuestaPais(texto: string): string | null {
  const b = BANDERA.exec(texto);
  const t = limpio(texto);
  const g = lugares(t);
  if (g.length > 1 || g.some((x) => ajeno(t, x.ini))) return null;
  if (g.length === 1) return t.split(" ").length <= 12 ? g[0].codigo : null;
  if (OTRA_PERSONA.test(t) || /(?:^| )(?:no|مو|مش|لست|degil\p{L}*)(?: |$)/u.test(t)) return null;
  if (t.split(" ").length <= 5) for (const [codigo, gent] of Object.entries(GENTILICIOS)) if (new RegExp(`${INI}(?:${gent})${FIN}`, "u").test(t)) return codigo;
  const deBandera = b ? String.fromCharCode(b[1].codePointAt(0)! - 0x1f1e6 + 65, b[2].codePointAt(0)! - 0x1f1e6 + 65) : null;
  return deBandera && t.split(" ").length <= 5 && !FUERA.has(deBandera) ? deBandera : null;
}

/** ¿El mensaje es solo el país («México», «Hola, soy de Lima, Perú 🙏»)? Entonces se le puede contestar el precio sin IA. */
export function soloPais(texto: string): boolean {
  let t = limpio(texto);
  for (const g of lugares(t).reverse()) t = `${t.slice(0, g.ini)} ${t.slice(g.fin)}`;
  t = t.replace(new RegExp(`${INI}(?:${Object.values(GENTILICIOS).join("|")})${FIN}`, "gu"), " ").replace(CORTESIA, " ");
  return !/[\p{L}\p{N}?؟]/u.test(t);
}

/**
 * El país donde está la persona, solo si lo dijo, de lo más reciente a lo más viejo. Donde vive manda sobre de dónde es
 * («soy venezolana pero vivo en Chile»): el precio y el pago dependen de dónde está. Un gentilicio suelto («soy
 * colombiana») no dice dónde vive: se le pregunta. `antes`: lo que Sibila le había dicho antes de ese mensaje.
 */
export function paisDicho(mensajes: { texto: string; antes?: string | null }[]): string | null {
  const r = reglasPais();
  let origen: string | null = null;
  for (const m of mensajes) {
    const t = limpio(m.texto);
    if (!t) continue;
    const donde = lugares(t);
    const vive = segun(t, r.vive, donde, true);
    if (vive) return vive;
    const aqui = segun(t, r.blando, donde);
    if (aqui) return aqui;
    if (!origen && new Set(donde.map((g) => g.codigo)).size === 1) origen = segun(t, r.origen, donde);
    if (preguntaPais(m.antes)) origen ??= respuestaPais(m.texto);
  }
  return origen;
}

const NOMBRE_CORTO: Record<string, Partial<Record<Mercado, string>>> = {
  GB: { es: "el Reino Unido" },
  NL: { es: "los Países Bajos" },
  PS: { es: "Palestina", ar: "فلسطين", tr: "Filistin" },
  SA: { ar: "السعودية" },
  AE: { ar: "الإمارات", es: "los Emiratos Árabes Unidos" },
  US: { ar: "أمريكا", tr: "ABD" },
};
/** El nombre del país en el idioma del mercado, corto y como se dice («Palestina», no «Territorios Palestinos»). */
export function nombrePais(codigo: string, m: Mercado): string {
  const corto = NOMBRE_CORTO[codigo]?.[m];
  if (corto) return corto;
  return new Intl.DisplayNames([m], { type: "region" }).of(codigo) ?? codigo;
}

// --- El precio ---------------------------------------------------------------------------------

export type PrecioChat =
  | { clase: "exacto"; pais: string; moneda: "USD" | "COP"; monto: number }
  /** Allí no se puede pagar en la página. `play`: la app de Google Play sí vende en ese país. */
  | { clase: "sin_pago"; pais: string; play: boolean }
  /** No se sabe el país: el de la mayoría de los países y el de Colombia, y se le pregunta el suyo. */
  | { clase: "general"; baseUSD: number; colombiaCOP: number };

/** Puerto Rico y los demás territorios de Estados Unidos pagan como Estados Unidos. */
const COMO: Record<string, string> = { PR: "US", GU: "US", VI: "US", AS: "US", MP: "US" };

export interface Encendido {
  /** ¿El pago en dólares (PayPal) está encendido? Si no, todos pagan en pesos. */
  dolares: boolean;
  /** ¿La app cobra con Google Play? */
  play: boolean;
  /** ¿La lectura suelta se ofrece en este mercado? ¿Y en el Golfo? (la fila oferta_suelta: «ar,es», «golfo») */
  suelta: boolean;
  golfo: boolean;
}

/** Lo encendido de la lectura suelta para un mercado, leído de la fila de ajustes. */
export function sueltaPara(valor: string | null | undefined, m: Mercado): { suelta: boolean; golfo: boolean } {
  const v = (valor ?? "").split(",");
  return { suelta: v.includes(m), golfo: v.includes("golfo") };
}

/**
 * Lo que paga en su primera compra para leer completo: la lectura suelta donde la página se la ofrece (las mismas reglas de
 * src/lib/pagos/suelta.ts) y, donde no (turco, el Golfo, Egipto, India…), el paquete Inicial. Los dos alcanzan para cualquier
 * lectura de hasta 5 créditos.
 */
export function precioChat(pais: string | null, d: Encendido): PrecioChat {
  const paquete = d.suelta ? PAQUETE_SUELTA : PAQUETES[0];
  if (!pais) return { clase: "general", baseUSD: paquete.precioUSDCentavos, colombiaCOP: paquete.precioCOP };
  if (pais === "CO" || !d.dolares) return { clase: "exacto", pais, moneda: "COP", monto: paquete.precioCOP };
  if (sinPaypal(pais)) return { clase: "sin_pago", pais, play: d.play && playVende(pais) };
  const paga = COMO[pais] ?? pais;
  const suelta = precioUSDPara(PAQUETE_SUELTA.precioUSDCentavos, paga);
  const inicial = precioUSDPara(PAQUETES[0].precioUSDCentavos, paga);
  const ofrecida = d.suelta && (d.golfo || !esGolfo(paga)) && convieneSuelta({ pais: paga, pagaConPaypal: true, suelta, inicial });
  return { clase: "exacto", pais, moneda: "USD", monto: ofrecida ? suelta : inicial };
}

/** Países de habla hispana que escriben los decimales con punto. */
const CON_PUNTO = new Set("MX US PR GT HN SV NI PA DO CU PE".split(" "));
/** La cifra como se escribe en cada mercado. */
export function cifra(p: { moneda: "USD" | "COP"; monto: number; pais?: string }, m: Mercado): string {
  if (p.moneda === "COP") {
    const n = new Intl.NumberFormat("es-CO", { maximumFractionDigits: 0 }).format(p.monto);
    return m === "es" ? `$${n} pesos${p.pais === "CO" ? "" : " colombianos"}` : m === "ar" ? `${n} بيزو كولومبي` : `${n} Kolombiya pesosu`;
  }
  const n = (p.monto / 100).toFixed(2);
  return m === "es" ? `US$${p.pais && CON_PUNTO.has(p.pais) ? n : n.replace(".", ",")}` : m === "ar" ? `${n} دولار أمريكي` : `${n.replace(".", ",")} ABD doları`;
}
