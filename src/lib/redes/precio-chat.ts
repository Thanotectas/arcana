import { PAQUETE_SUELTA, PAQUETES } from "@/lib/creditos";
import { playVende } from "@/lib/marca/play";
import { precioUSDPara } from "@/lib/pagos/paridad";
import { convieneSuelta, sinPaypal } from "@/lib/pagos/suelta-reglas";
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
  CO: "bogota medellin cali barranquilla cartagena bucaramanga pereira manizales cucuta ibague بوغوتا",
  MX: "mejico cdmx ciudad+de+mexico monterrey guadalajara puebla tijuana queretaro merida+yucatan",
  PE: "lima arequipa trujillo+peru cusco", EC: "quito guayaquil cuenca+ecuador", VE: "caracas maracaibo valencia+venezuela barquisimeto",
  CL: "santiago+de+chile valparaiso concepcion+chile", AR: "buenos+aires rosario+argentina mendoza+argentina", BO: "la+paz+bolivia santa+cruz+de+la+sierra cochabamba",
  UY: "montevideo", PY: "asuncion", CR: "san+jose+de+costa+rica", GT: "ciudad+de+guatemala", HN: "tegucigalpa san+pedro+sula", NI: "managua", DO: "dominicana rep+dominicana santo+domingo", CU: "la+habana", PA: "",
  US: "estados+unidos eeuu ee+uu ee.uu ee.uu. ee.+uu. ee.+uu usa u.s.a. united+states miami new+york nueva+york houston chicago los+angeles+california texas florida+usa california امريكا الولايات+المتحده amerika abd",
  ES: "madrid barcelona sevilla malaga bilbao zaragoza", GB: "inglaterra londres england london بريطانيا انجلترا انكلترا لندن ingiltere londra", BR: "sao+paulo rio+de+janeiro", FR: "paris باريس", IT: "roma+italia milan",
  IQ: "بغداد البصره الموصل اربيل كربلاء النجف كركوك السليمانيه بابل", SY: "سوريه الشام دمشق حلب حمص اللاذقيه حماه ادلب", LB: "بيروت طرابلس+لبنان", EG: "القاهره الاسكندريه الجيزه المنصوره اسيوط",
  SA: "السعوديه الرياض جده الدمام المدينه+المنوره مكه", AE: "الامارات دبي ابوظبي ابو+ظبي الشارقه emiratos+arabes dubai", KW: "", QA: "الدوحه", BH: "المنامه", OM: "سلطنه+عمان مسقط", JO: "الزرقاء+الاردن اربد",
  PS: "فلسطين غزه الضفه الضفه+الغربيه رام+الله نابلس الخليل القدس palestina filistin", YE: "صنعاء عدن تعز", LY: "بنغازي طرابلس+ليبيا مصراته", SD: "الخرطوم ام+درمان", DZ: "الجزاير وهران قسنطينه", MA: "الدار+البيضاء كازا مراكش طنجه فاس اكادير casablanca", TN: "صفاقس سوسه",
  TR: "تركيا اسطنبول istanbul ankara izmir bursa antalya adana konya gaziantep mersin turkiye turkiya", DE: "المانيا برلين berlin almanya", NL: "holanda هولندا hollanda", SE: "السويد", AZ: "baku",
};
/** «soy colombiana», «انا عراقيه», «Azerbaycanliyim»: raíces completas, sin nombres de persona. */
const GENTILICIOS: Record<string, string> = {
  CO: "colombian[oa]", MX: "mexican[oa]", PE: "peruan[oa]", EC: "ecuatorian[oa]", VE: "venezolan[oa]", CL: "chilen[oa]", AR: "argentin[oa]", BO: "bolivian[oa]", UY: "uruguay[oa]", PY: "paraguay[oa]", CR: "costarricense|tic[oa]", GT: "guatemaltec[oa]", HN: "honduren[oa]", SV: "salvadoren[oa]", NI: "nicaraguense", PA: "panamen[oa]", DO: "dominican[oa]", CU: "cuban[oa]", ES: "espanol[a]?", PR: "puertorriquen[oa]|boricua",
  IQ: "عراقيه?", SY: "سوريه?", LB: "لبنانيه?", EG: "مصريه?", SA: "سعوديه?", AE: "اماراتيه?", KW: "كويتيه?", QA: "قطريه?", BH: "بحرينيه?", OM: "عمانيه?", JO: "اردنيه?", PS: "فلسطينيه?", YE: "يمنيه?", LY: "ليبيه?", SD: "سودانيه?", DZ: "جزاير[يى]ه?", MA: "مغربيه?", TN: "تونسيه?", TR: "تركيه?",
};
/** «عمان» sin vocales es Omán y también Amán (Jordania): solo cuenta como respuesta a «¿desde qué país?». «تونس» es país y ciudad: igual da. */
const DUDOSOS = new Set(["عمان"]);

const escapar = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
interface Lista { nombres: Map<string, string>; re: string }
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
  for (const [codigo, t] of Object.entries(APODOS)) for (const n of t.split(" ")) if (n) nombres.set(normalizar(n.replace(/\+/g, " ")), codigo);
  // El más largo primero: «guinea ecuatorial» antes que «guinea», «sudan del sur» antes que «sudan».
  const re = [...nombres.keys()].filter((n) => n.length > 2).sort((x, y) => y.length - x.length).map(escapar).join("|");
  lista = { nombres, re };
  return lista;
}

const FIN = "(?![\\p{L}\\p{M}])";
const INI = "(?<![\\p{L}\\p{M}])";
type Regla = { re: RegExp; codigo?: string };
let reglas: { vive: Regla[]; origen: Regla[]; solo: RegExp; suelto: RegExp } | null = null;
function reglasPais() {
  if (reglas) return reglas;
  const N = `(${paises().re})`;
  // Entre medio cabe la ciudad («de Lima, Perú», «en un pueblo de México»), nunca un verbo ni una frase larga.
  const LUGAR = "(?:(?!no |que |pensando|quiero|buscando|con |por |para |mi |una? relacion)[\\p{L}]+[ ,]+(?:de |del |en )?){0,3}?(?:la |el |los |las )?";
  const re = (t: string) => new RegExp(t, "u");
  reglas = {
    vive: [
      { re: re(`${INI}(?<!no )(?<!no te )(?:vivo|resido|radico|vivimos|estoy viviendo|me encuentro)(?: aqui| aca| ahora| actualmente)? en ${LUGAR}${N}${FIN}`) },
      { re: re(`${INI}(?<!no )(?:estoy|estamos|aqui|aca)(?: aqui| aca| ahora| actualmente)? en (?:la |el |los |las )?${N}${FIN}`) },
      { re: re(`${INI}(?:escribo|escribiendo|escribimos|saludos|hola|hablo|comunico|bendiciones|aqui|aca) desde (?:la |el |los |las )?${LUGAR}${N}${FIN}`) },
      { re: re(`^desde (?:la |el |los |las )?${N}${FIN}`) },
      { re: re(`${INI}(?<!مو )(?<!مش )(?<!لست )(?<!لا )(?:ساكنه?|ساكنين|عايشه?|عايشين|اعيش|اسكن|مقيمه?|متواجده?|موجوده?)(?: حاليا| الان| هلا| الحين)? (?:(?:في|ف|من) (?:دوله |مدينه )?|ب)${N}${FIN}`) },
      { re: re(`${INI}(?:اكتب|بكتب|اكلمك|بكلمك|اراسلك|احكي)(?: لك| لكم| اليك)? من ${N}${FIN}`) },
      { re: re(`${INI}${N}'? ?(?:da|de|ta|te)(?:yim|yiz| yasiyor\\p{L}*| oturuyor\\p{L}*| kaliyor\\p{L}*| ikamet\\p{L}*)${FIN}`) },
      { re: re(`${INI}${N}'? ?(?:dan|den|tan|ten) (?:yaziyor\\p{L}*|ariyor\\p{L}*|selam\\p{L}*|merhaba\\p{L}*)${FIN}`) },
    ],
    origen: [
      { re: re(`${INI}(?<!no )(?:soy|somos) (?:de|del) ${LUGAR}${N}${FIN}`) },
      { re: re(`${INI}(?:انا|اني|احنا|نحن) (?:(?!مو|مش|لست|مب|ليس|ما |خايف|اعاني|تعبت|زعلان)[\\p{L}]+ ){0,2}?من (?:دوله )?${N}${FIN}`) },
      { re: re(`^من (?:دوله )?${N}${FIN}`) },
      ...Object.entries(GENTILICIOS).flatMap(([codigo, g]) => [{ re: re(`${INI}(?<!no )(?:soy|انا|اني)(?: una?| بنت| شاب)? (?:${g})${FIN}`), codigo }]),
      { re: re(`${INI}${N}'? ?l[iu]y[iu]m${FIN}`) },
    ],
    solo: re(`^(?:hola[ ,]*)?(?:pues |soy |estoy |vivo |yo )*(?:de |del |desde |en |من |في |انا من |ben )?(?:la |el |los |las )?(?:[\\p{L}]+[ ,]+(?:de )?){0,2}?${N}'?(?:\\p{L}{0,8})?[\\s.!,،☺-🫿❤️🙏]*$`),
    suelto: re(`${INI}[بف]?${N}${FIN}`),
  };
  return reglas;
}

const buscar = (t: string, rs: Regla[]): string | null => {
  for (const r of rs) {
    const m = r.re.exec(t);
    if (!m) continue;
    if (r.codigo) return r.codigo;
    if (!DUDOSOS.has(m[1])) return paises().nombres.get(m[1]) ?? null;
  }
  return null;
};

/** ¿Este texto de Sibila pregunta el país? Entonces un «Perú» a secas lo contesta. */
export const preguntaPais = (texto: string | null | undefined) => /qu[eé] pa[ií]s|(?:أي|اي) (?:بلد|دولة)|hangi ülke/iu.test(texto ?? "");

/**
 * El país que la persona dijo, de lo más reciente a lo más viejo. Donde vive manda sobre de dónde es («soy venezolana pero
 * vivo en Chile»): el precio y el pago dependen de dónde está. `antes`: lo que Sibila le había dicho antes de ese mensaje.
 */
export function paisDicho(mensajes: { texto: string; antes?: string | null }[]): string | null {
  const r = reglasPais();
  let origen: string | null = null;
  for (const m of mensajes) {
    // Los nombres propios llevan mayúscula y tildes: se comparan sin ellas.
    const t = normalizar(m.texto).replace(/[¡¿"«»()]/g, "").trim();
    if (!t) continue;
    const vive = buscar(t, r.vive);
    if (vive) return vive;
    const deDonde = buscar(t, r.origen);
    if (deDonde) {
      origen ??= deDonde;
      continue;
    }
    if (origen || !preguntaPais(m.antes)) continue;
    if (/(?:^| )(?:no|ni|مو|مش|ليس|لست|degil\p{L}*)(?: |$)/u.test(t)) continue;
    const solo = r.solo.exec(t)?.[1] ?? (t.split(" ").length <= 6 ? r.suelto.exec(t)?.[1] : undefined);
    if (solo) origen = paises().nombres.get(solo) ?? null;
  }
  return origen;
}

const NOMBRE_CORTO: Record<string, Partial<Record<Mercado, string>>> = {
  PS: { es: "Palestina", ar: "فلسطين", tr: "Filistin" },
  SA: { ar: "السعودية" },
  AE: { ar: "الإمارات" },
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

/**
 * `dolares`: ¿el pago en dólares (PayPal) está encendido? Si no, todos pagan en pesos. `play`: ¿la app cobra con Google Play?
 * Es la primera compra: la lectura suelta donde se ofrece; donde no conviene (Egipto, India), el paquete Inicial, que allí
 * cuesta lo mismo. Las dos alcanzan para cualquier lectura de hasta 5 créditos.
 */
export function precioChat(pais: string | null, d: { dolares: boolean; play: boolean }): PrecioChat {
  if (!pais) return { clase: "general", baseUSD: PAQUETE_SUELTA.precioUSDCentavos, colombiaCOP: PAQUETE_SUELTA.precioCOP };
  if (pais === "CO" || !d.dolares) return { clase: "exacto", pais, moneda: "COP", monto: PAQUETE_SUELTA.precioCOP };
  if (sinPaypal(pais)) return { clase: "sin_pago", pais, play: d.play && playVende(pais) };
  const paga = COMO[pais] ?? pais;
  const suelta = precioUSDPara(PAQUETE_SUELTA.precioUSDCentavos, paga);
  const inicial = precioUSDPara(PAQUETES[0].precioUSDCentavos, paga);
  return { clase: "exacto", pais, moneda: "USD", monto: convieneSuelta({ pais: paga, pagaConPaypal: true, suelta, inicial }) ? suelta : inicial };
}

/** La cifra como se escribe en cada mercado. */
export function cifra(p: { moneda: "USD" | "COP"; monto: number; pais?: string }, m: Mercado): string {
  if (p.moneda === "COP") {
    const n = new Intl.NumberFormat("es-CO", { maximumFractionDigits: 0 }).format(p.monto);
    return m === "es" ? `$${n} pesos${p.pais === "CO" ? "" : " colombianos"}` : m === "ar" ? `${n} بيزو كولومبي` : `${n} Kolombiya pesosu`;
  }
  const n = (p.monto / 100).toFixed(2);
  return m === "es" ? `US$${n.replace(".", ",")}` : m === "ar" ? `${n} دولار أمريكي` : `${n.replace(".", ",")} ABD doları`;
}
