/**
 * Precios aproximados de los paquetes en la moneda de cada país, para que Sibila pueda responder
 * «¿cuánto es en pesos mexicanos?». El cobro siempre es en pesos colombianos (Bold) y el banco de
 * la persona hace la conversión, así que todo se presenta como aproximado.
 *
 * Tasas: open.er-api.com (gratis, sin llave), guardadas un día. Si no responde, se usa la tabla de
 * respaldo, en unidades por dólar, a partir del precio en dólares de cada paquete.
 */

export interface Moneda {
  codigo: string;
  nombre: string;
  paises: string;
}

export const MONEDAS: Moneda[] = [
  { codigo: "MXN", nombre: "pesos mexicanos", paises: "México" },
  { codigo: "USD", nombre: "dólares", paises: "Estados Unidos, Ecuador, El Salvador, Panamá, Puerto Rico" },
  { codigo: "ARS", nombre: "pesos argentinos", paises: "Argentina" },
  { codigo: "CLP", nombre: "pesos chilenos", paises: "Chile" },
  { codigo: "PEN", nombre: "soles", paises: "Perú" },
  { codigo: "BOB", nombre: "bolivianos", paises: "Bolivia" },
  { codigo: "GTQ", nombre: "quetzales", paises: "Guatemala" },
  { codigo: "HNL", nombre: "lempiras", paises: "Honduras" },
  { codigo: "NIO", nombre: "córdobas", paises: "Nicaragua" },
  { codigo: "CRC", nombre: "colones", paises: "Costa Rica" },
  { codigo: "DOP", nombre: "pesos dominicanos", paises: "República Dominicana" },
  { codigo: "UYU", nombre: "pesos uruguayos", paises: "Uruguay" },
  { codigo: "PYG", nombre: "guaraníes", paises: "Paraguay" },
  { codigo: "BRL", nombre: "reales", paises: "Brasil" },
  { codigo: "EUR", nombre: "euros", paises: "España y Europa" },
  { codigo: "TRY", nombre: "liras turcas", paises: "Turquía" },
  { codigo: "XOF", nombre: "francos CFA (África occidental)", paises: "Senegal, Costa de Marfil, Malí, Burkina Faso, Benín, Togo, Níger" },
  { codigo: "XAF", nombre: "francos CFA (África central)", paises: "Camerún, Gabón, Congo, Chad, República Centroafricana" },
  { codigo: "CAD", nombre: "dólares canadienses", paises: "Canadá" },
  { codigo: "CHF", nombre: "francos suizos", paises: "Suiza" },
  { codigo: "MAD", nombre: "dírhams marroquíes", paises: "Marruecos" },
  { codigo: "INR", nombre: "rupias indias", paises: "India" },
  { codigo: "IDR", nombre: "rupias indonesias", paises: "Indonesia" },
  { codigo: "AED", nombre: "dírhams de los Emiratos", paises: "Emiratos Árabes Unidos" },
  { codigo: "SAR", nombre: "riales saudíes", paises: "Arabia Saudita" },
  { codigo: "EGP", nombre: "libras egipcias", paises: "Egipto" },
  { codigo: "KWD", nombre: "dinares kuwaitíes", paises: "Kuwait" },
  { codigo: "QAR", nombre: "riales cataríes", paises: "Catar" },
  { codigo: "BHD", nombre: "dinares bareiníes", paises: "Baréin" },
  { codigo: "OMR", nombre: "riales omaníes", paises: "Omán" },
  { codigo: "JOD", nombre: "dinares jordanos", paises: "Jordania" },
];

/** Moneda que se muestra según el país (código ISO de Vercel o de la región del idioma del navegador). */
export const PAIS_MONEDA: Record<string, string> = {
  MX: "MXN", US: "USD", EC: "USD", SV: "USD", PA: "USD", PR: "USD", VE: "USD", AR: "ARS", CL: "CLP", PE: "PEN", BO: "BOB",
  GT: "GTQ", HN: "HNL", NI: "NIO", CR: "CRC", DO: "DOP", UY: "UYU", PY: "PYG", BR: "BRL", CO: "COP",
  ES: "EUR", FR: "EUR", IT: "EUR", DE: "EUR", PT: "EUR", NL: "EUR", BE: "EUR", IE: "EUR", AT: "EUR", FI: "EUR", GR: "EUR", LU: "EUR",
  TR: "TRY", CA: "CAD", CH: "CHF", MA: "MAD", IN: "INR", ID: "IDR", AE: "AED", SA: "SAR", EG: "EGP", KW: "KWD", QA: "QAR", BH: "BHD", OM: "OMR", JO: "JOD",
  SN: "XOF", CI: "XOF", ML: "XOF", BF: "XOF", BJ: "XOF", TG: "XOF", NE: "XOF", GW: "XOF",
  CM: "XAF", GA: "XAF", CG: "XAF", TD: "XAF", CF: "XAF", GQ: "XAF",
};

/** Bandera de un país por su código ISO (para el selector de moneda). */
export const BANDERA_MONEDA: Record<string, string> = {
  COP: "🇨🇴", MXN: "🇲🇽", USD: "🇺🇸", ARS: "🇦🇷", CLP: "🇨🇱", PEN: "🇵🇪", BOB: "🇧🇴", GTQ: "🇬🇹", HNL: "🇭🇳", NIO: "🇳🇮",
  CRC: "🇨🇷", DOP: "🇩🇴", UYU: "🇺🇾", PYG: "🇵🇾", BRL: "🇧🇷", EUR: "🇪🇺", TRY: "🇹🇷", XOF: "🇸🇳", XAF: "🇨🇲", CAD: "🇨🇦", CHF: "🇨🇭", MAD: "🇲🇦",
  INR: "🇮🇳", IDR: "🇮🇩", AED: "🇦🇪", SAR: "🇸🇦", EGP: "🇪🇬", KWD: "🇰🇼", QAR: "🇶🇦", BHD: "🇧🇭", OMR: "🇴🇲", JOD: "🇯🇴",
};

/** Respaldo aproximado (unidades por 1 USD, nov 2026). Solo se usa si el servicio de tasas no responde. */
const RESPALDO_POR_USD: Record<string, number> = {
  COP: 3950, MXN: 18.5, USD: 1, ARS: 1450, CLP: 940, PEN: 3.45, BOB: 6.96, GTQ: 7.67, HNL: 26.2, NIO: 36.7, CRC: 505, DOP: 63, UYU: 40, PYG: 7200, BRL: 5.4, EUR: 0.86, TRY: 41, XOF: 565, XAF: 565, CAD: 1.4, CHF: 0.8, MAD: 9.2, INR: 88, IDR: 16500, AED: 3.67, SAR: 3.75, EGP: 48, KWD: 0.307, QAR: 3.64, BHD: 0.376, OMR: 0.385, JOD: 0.709,
};

type Tasas = { porUSD: Record<string, number>; fuente: "del día" | "aproximadas" };

let memoria: { tasas: Tasas; hasta: number } | null = null;

/** Unidades de cada moneda por 1 USD (incluye COP si viene del servicio). */
export async function tasasDelDia(): Promise<Tasas> {
  if (memoria && memoria.hasta > Date.now()) return memoria.tasas;
  let tasas: Tasas = { porUSD: RESPALDO_POR_USD, fuente: "aproximadas" };
  try {
    const r = await fetch("https://open.er-api.com/v6/latest/USD", { next: { revalidate: 86400 }, signal: AbortSignal.timeout(4000) });
    if (r.ok) {
      const d = (await r.json()) as { result?: string; rates?: Record<string, number> };
      if (d.result === "success" && d.rates?.COP && d.rates.MXN) tasas = { porUSD: d.rates, fuente: "del día" };
    }
  } catch {
    // Sin conexión con el servicio: queda el respaldo.
  }
  memoria = { tasas, hasta: Date.now() + (tasas.fuente === "del día" ? 12 : 1) * 3600_000 };
  return tasas;
}

/** Valor aproximado en otra moneda de un precio dado en COP (y su equivalente en USD, para el respaldo). */
export function convertir(tasas: Tasas, precioCOP: number, precioUSDCentavos: number, codigo: string) {
  const cop = tasas.porUSD.COP;
  const destino = tasas.porUSD[codigo];
  if (!destino) return null;
  return cop ? (precioCOP / cop) * destino : (precioUSDCentavos / 100) * destino;
}

/**
 * Precio en las tres monedas de referencia para publicaciones y respuestas: «$ 1.900 COP · $0.49 USD · ≈ $9 MXN».
 * Usa las tasas del día ya cargadas (tasasDelDia) o, si aún no se cargaron, la tabla de respaldo: el MXN es aproximado.
 */
export function tresMonedas(precioCOP: number, precioUSDCentavos: number) {
  const tasas = memoria?.tasas ?? { porUSD: RESPALDO_POR_USD, fuente: "aproximadas" as const };
  const cop = new Intl.NumberFormat("es-CO", { maximumFractionDigits: 0 }).format(precioCOP);
  const usd = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(precioUSDCentavos / 100);
  const mxn = convertir(tasas, precioCOP, precioUSDCentavos, "MXN");
  const mx = mxn === null ? "" : ` · ≈ $${new Intl.NumberFormat("es-MX", { maximumFractionDigits: 0 }).format(Math.max(1, Math.round(mxn)))} MXN`;
  return `$ ${cop} COP · $${usd} USD${mx}`;
}

/**
 * Monedas en las que el precio grande va en la moneda local (no en dólares), con su símbolo y redondeo de cada país:
 * India, el Golfo, Egipto, Jordania e Indonesia leen precios en su moneda; se cobra el equivalente en dólares con PayPal.
 */
export const MONEDA_LOCAL_GRANDE: Record<string, { locale: string; decimales: number; redondeo: number }> = {
  INR: { locale: "en-IN", decimales: 0, redondeo: 1 },
  IDR: { locale: "id-ID", decimales: 0, redondeo: 1000 },
  EGP: { locale: "en-EG", decimales: 0, redondeo: 1 },
  SAR: { locale: "en-SA", decimales: 0, redondeo: 1 },
  AED: { locale: "en-AE", decimales: 0, redondeo: 1 },
  QAR: { locale: "en-QA", decimales: 0, redondeo: 1 },
  KWD: { locale: "en-KW", decimales: 2, redondeo: 0.05 },
  BHD: { locale: "en-BH", decimales: 2, redondeo: 0.05 },
  OMR: { locale: "en-OM", decimales: 2, redondeo: 0.05 },
  JOD: { locale: "en-JO", decimales: 2, redondeo: 0.05 },
};

/** «₹89», «SAR 15», «KWD 1.25»: el aproximado redondeado hacia arriba (nunca menos de lo que se cobra). */
export function formatoMonedaLocal(valor: number, codigo: string) {
  const m = MONEDA_LOCAL_GRANDE[codigo];
  if (!m) return formatoMoneda(valor, codigo);
  const redondo = Math.ceil(valor / m.redondeo - 1e-9) * m.redondeo;
  return new Intl.NumberFormat(m.locale, { style: "currency", currency: codigo, currencyDisplay: "narrowSymbol", minimumFractionDigits: m.decimales, maximumFractionDigits: m.decimales }).format(redondo);
}

export function formatoMoneda(valor: number, codigo: string) {
  const decimales = valor < 20 ? 2 : 0;
  const numero = new Intl.NumberFormat("es-419", { minimumFractionDigits: decimales, maximumFractionDigits: decimales }).format(valor);
  return `${numero} ${codigo}`;
}

const NOMBRE_PAIS: Record<string, string> = {
  CO: "Colombia", MX: "México", US: "Estados Unidos", EC: "Ecuador", SV: "El Salvador", PA: "Panamá", PR: "Puerto Rico", VE: "Venezuela",
  AR: "Argentina", CL: "Chile", PE: "Perú", BO: "Bolivia", GT: "Guatemala", HN: "Honduras", NI: "Nicaragua", CR: "Costa Rica",
  DO: "República Dominicana", UY: "Uruguay", PY: "Paraguay", BR: "Brasil", ES: "España", FR: "Francia", IT: "Italia", DE: "Alemania",
  PT: "Portugal", NL: "Países Bajos", BE: "Bélgica", IE: "Irlanda", AT: "Austria", FI: "Finlandia", GR: "Grecia",
  IN: "India", ID: "Indonesia", AE: "Emiratos Árabes Unidos", SA: "Arabia Saudita", EG: "Egipto", TR: "Turquía", MA: "Marruecos",
};

/**
 * Si se sabe el país de la persona (el chat de la página lo trae de Vercel), los precios en su moneda para que
 * Sibila los dé primero. Sin país, null: Sibila lo deduce de lo que la persona escribe.
 */
export async function preciosParaPais(pais: string | null | undefined, paquetes: { nombre: string; precioCOP: number; precioUSDCentavos: number }[]) {
  const codigo = pais ? pais.toUpperCase() : "";
  const moneda = PAIS_MONEDA[codigo];
  if (!moneda) return null;
  const tasas = await tasasDelDia();
  const nombre = NOMBRE_PAIS[codigo] ?? codigo;
  if (moneda === "COP") return `La persona escribe desde ${nombre}: da los precios en pesos colombianos (y, si ayuda, también en dólares).`;
  const m = MONEDAS.find((x) => x.codigo === moneda);
  const lineas = paquetes.map((p) => {
    const v = convertir(tasas, p.precioCOP, p.precioUSDCentavos, moneda);
    return v === null ? null : `- ${p.nombre}: ≈ ${formatoMoneda(v, moneda)} (${tresMonedas(p.precioCOP, p.precioUSDCentavos)})`;
  }).filter(Boolean);
  return `La persona escribe desde ${nombre}: cuando hables de precios, empieza por su moneda (${m?.nombre ?? moneda}) y luego, entre paréntesis, la referencia en pesos colombianos y dólares. Sus precios:\n${lineas.join("\n")}`;
}

/** Bloque para los hechos de Sibila: cada moneda con el precio aproximado de cada paquete. */
export async function preciosEnMonedas(paquetes: { nombre: string; precioCOP: number; precioUSDCentavos: number }[]) {
  const tasas = await tasasDelDia();
  const lineas = MONEDAS.map((m) => {
    const precios = paquetes.map((p) => {
      const v = convertir(tasas, p.precioCOP, p.precioUSDCentavos, m.codigo);
      return v === null ? null : `${p.nombre} ≈ ${formatoMoneda(v, m.codigo)}`;
    });
    return precios.includes(null) ? null : `- ${m.nombre} (${m.paises}): ${precios.join(" · ")}`;
  }).filter(Boolean);
  return `Precios aproximados en otras monedas (tasas ${tasas.fuente}; el cobro es en pesos colombianos y el banco de la persona hace la conversión, así que puede variar un poco):\n${lineas.join("\n")}`;
}
