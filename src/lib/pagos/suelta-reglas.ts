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

export function convieneSuelta(d: { pais: string; pagaConPaypal: boolean; suelta: number; inicial: number }) {
  if (d.pagaConPaypal && sinPaypal(d.pais)) return false;
  return d.suelta <= d.inicial * TOPE;
}

/**
 * Cuándo se decide. Antes de la prueba compraba cerca del 3 % de quienes podían verla (1 de unas 31 personas en 30 días).
 * Con 40 personas, llegar a 4 compras por azar pasaría en 4 de cada 100 pruebas; si la oferta convirtiera al 12 %, se
 * vería en 7 de cada 10. Un A/B necesitaría más de 100 personas por grupo: meses con el tráfico de hoy.
 */
export const REGLA_SUELTA = { personas: 40, sirve: 4, noSirve: 1, personasExtra: 80, sirveExtra: 6, pagosSinCerrar: 8, hasta: "2027-03-15" } as const;

export type Decision = "midiendo" | "sirve" | "no_sirve" | "seguir" | "freno_pago";

export function decidirSuelta(d: { vieron: number; abrieron: number; pagaron: number; hoy: string }): Decision {
  const r = REGLA_SUELTA;
  // Ocho personas abren el pago y ninguna termina: el problema está en el pago, no en el precio.
  if (d.pagaron === 0 && d.abrieron >= r.pagosSinCerrar) return "freno_pago";
  if (d.vieron <= r.personas && d.pagaron >= r.sirve) return "sirve";
  if (d.vieron >= r.personasExtra) return d.pagaron >= r.sirveExtra ? "sirve" : "no_sirve";
  if (d.pagaron >= r.sirveExtra) return "sirve";
  if (d.vieron >= r.personas && d.pagaron <= r.noSirve) return "no_sirve";
  if (d.hoy > r.hasta) return "no_sirve";
  return d.vieron >= r.personas ? "seguir" : "midiendo";
}
