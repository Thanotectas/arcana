/**
 * Reglas puras de la prueba «lectura suelta» (sin dependencias de servidor): a qué países se ofrece y cuándo se decide.
 */

/**
 * Países sin PayPal (no están en developer.paypal.com/reference/country-codes, leído el 28 dic 2026). Allí la invitación
 * sigue como estaba: una oferta que nadie puede pagar no enseña nada del precio.
 */
const SIN_PAYPAL = new Set("AF BD CF CU GN GQ HT IQ IR KP LB LR LY MM MO PK PS SD SS SY TL TR UZ XK".split(" "));
/** ¿En ese país no se puede pagar con PayPal? */
export const sinPaypal = (pais: string) => SIN_PAYPAL.has(pais.toUpperCase());

/** Solo se ofrece si se nota la diferencia: como mucho el 75 % del paquete Inicial (en Egipto o India ya cuesta US$0,99). */
const TOPE = 0.75;
/** ¿Se nota la diferencia? Los dos montos, en la misma moneda. */
export const seNotaSuelta = (suelta: number, inicial: number) => suelta <= inicial * TOPE;

/**
 * El Golfo se enciende aparte (palabra «golfo» en la fila de ajustes): con los precios por país, allí la lectura suelta
 * cuesta US$2,39 (Arabia Saudita, Baréin, Omán) o US$2,99 (Emiratos, Kuwait, Catar), y ese monto lo aprueba Alejandro.
 */
const GOLFO = new Set(["SA", "BH", "OM", "AE", "KW", "QA"]);
export const esGolfo = (pais: string) => GOLFO.has(pais.toUpperCase());

export function convieneSuelta(d: { pais: string; pagaConPaypal: boolean; suelta: number; inicial: number }) {
  if (d.pagaConPaypal && sinPaypal(d.pais)) return false;
  return seNotaSuelta(d.suelta, d.inicial);
}

/** eventos_compra.via de lo que pasa dentro de la app de Google Play: no entra en la decisión de la prueba de la web. */
export const VIA_APP = "app";

/** La prueba corre por separado en los dos mercados donde hoy la gente llega a quedarse sin créditos (0 personas en hindi y turco en 30 días). */
export const MERCADOS_SUELTA = ["ar", "es"] as const;
export type MercadoSuelta = (typeof MERCADOS_SUELTA)[number];
export const mercadoSuelta = (idioma: string | null | undefined) => MERCADOS_SUELTA.find((m) => m === idioma) ?? null;

/**
 * Cuándo se decide, en cada mercado por su cuenta. Antes de la prueba compraba cerca del 3 % de quienes podían verla (1 de
 * 31 personas en 30 días, unas 15 por mercado). Con 25 personas, llegar a 3 compras por azar pasaría en 5 de cada 100
 * pruebas; si la oferta convirtiera al 15 %, se vería en 7 u 8 de cada 10. Un A/B necesitaría más de 100 personas por grupo.
 */
export const REGLA_SUELTA = { personas: 25, sirve: 3, noSirve: 0, personasExtra: 50, sirveExtra: 5, pagosSinCerrar: 5, hasta: "2027-03-15" } as const;

export type Decision = "midiendo" | "sirve" | "no_sirve" | "seguir" | "freno_pago";

export function decidirSuelta(d: { vieron: number; abrieron: number; pagaron: number; hoy: string }): Decision {
  const r = REGLA_SUELTA;
  // Varias personas abren el pago y ninguna termina: el problema está en el pago, no en el precio.
  if (d.pagaron === 0 && d.abrieron >= r.pagosSinCerrar) return "freno_pago";
  if (d.vieron <= r.personas && d.pagaron >= r.sirve) return "sirve";
  if (d.pagaron >= r.sirveExtra) return "sirve";
  if (d.vieron >= r.personasExtra || d.hoy > r.hasta) return "no_sirve";
  if (d.vieron < r.personas) return "midiendo";
  return d.pagaron <= r.noSirve ? "no_sirve" : "seguir";
}
