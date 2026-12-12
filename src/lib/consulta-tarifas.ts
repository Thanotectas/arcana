/**
 * Precios de la consulta con Sibila por mercado. `precioUSD` es lo que la persona paga de verdad en su mercado;
 * los créditos se calculan con el valor del crédito en su país (los paquetes cambian de precio por país, ver
 * src/lib/pagos/paridad.ts), así el Golfo no paga doble ni la voz queda bajo su costo en India o Egipto.
 * `costo` es la referencia con factor 1. La base cobra con la misma fórmula (costo_tarifa, migración 0102).
 *
 * - general (español y demás idiomas): chat 5 min ≈ US$0,99 y 15 min ≈ US$2,99; voz 5 min ≈ US$1,99 y 15 min ≈ US$4,99.
 * - golfo (Emiratos, Arabia Saudita, Kuwait, Catar, Baréin, Omán): chat 15 min ≈ US$4,99; voz 15 min ≈ US$7,99.
 * - arabe (Irak, Egipto, Marruecos y el resto del mundo árabe): una pregunta suelta ≈ US$0,99; voz 10 min ≈ US$2,99.
 * - india: chat 15 min ≈ ₹149; voz 10 min ≈ ₹219 (sin chat de 5 min: con ₹49 la comisión del pago se lo comería).
 * - videollamada (avatar de LiveAvatar, todavía sin lanzar): 15 min ≈ US$8,99 en todos los países, sin minutos gratis;
 *   piso de US$0,30/min (cuesta ≈ US$0,18/min). Está en la tabla consulta_tarifas (migración 0104), modo «video».
 */
export type Mercado = "general" | "golfo" | "arabe" | "india";

export interface Tarifa {
  minutos: number;
  costo: number;
  precio: string;
  /** Precio real que se busca en ese mercado, en dólares. */
  precioUSD: number;
  /** Si es una «pregunta suelta»: cuántos mensajes puede mandar la persona (la pregunta, sus cartas y una aclaración). */
  preguntas?: number;
}

export const TARIFAS: Record<Mercado, { chat: Tarifa[]; voz: Tarifa[] }> = {
  general: {
    chat: [
      { minutos: 5, costo: 2, precio: "US$0,99", precioUSD: 0.99 },
      { minutos: 15, costo: 7, precio: "US$2,99", precioUSD: 2.99 },
    ],
    voz: [
      { minutos: 5, costo: 5, precio: "US$1,99", precioUSD: 1.99 },
      { minutos: 15, costo: 12, precio: "US$4,99", precioUSD: 4.99 },
    ],
  },
  golfo: {
    chat: [{ minutos: 15, costo: 12, precio: "US$4,99", precioUSD: 4.99 }],
    voz: [{ minutos: 15, costo: 20, precio: "US$7,99", precioUSD: 7.99 }],
  },
  arabe: {
    chat: [{ minutos: 10, costo: 2, precio: "US$0,99", precioUSD: 0.99, preguntas: 3 }],
    voz: [{ minutos: 10, costo: 7, precio: "US$2,99", precioUSD: 2.99 }],
  },
  india: {
    chat: [{ minutos: 15, costo: 4, precio: "₹149", precioUSD: 1.69 }],
    voz: [{ minutos: 10, costo: 6, precio: "₹219", precioUSD: 2.49 }],
  },
};

const GOLFO = new Set(["AE", "SA", "KW", "QA", "BH", "OM"]);
const ARABE = new Set(["IQ", "EG", "MA", "DZ", "TN", "LY", "JO", "LB", "SY", "PS", "YE", "SD", "MR"]);

/** Mercado de la persona por su país (cabecera de Vercel) y, si no se sabe, por el idioma de la página. */
export function mercadoConsulta(pais: string | null | undefined, idioma: string): Mercado {
  const p = (pais ?? "").toUpperCase();
  if (GOLFO.has(p)) return "golfo";
  if (ARABE.has(p)) return "arabe";
  if (p === "IN") return "india";
  if (!p || p === "XX") {
    if (idioma === "ar") return "arabe";
    if (idioma === "hi") return "india";
  }
  return "general";
}

/** La tarifa pedida, o la primera del mercado si no existe. */
export function tarifaValida(mercado: Mercado, modo: "chat" | "voz", minutos: unknown): Tarifa {
  const lista = TARIFAS[mercado][modo];
  return lista.find((t) => t.minutos === minutos) ?? lista[0];
}

/** Valor de referencia de un crédito (paquete Buscador, US$5,99 por 15) y del más barato (Iniciado, US$12,99 por 40). */
const VALOR_CREDITO_USD = 0.4;
const VALOR_CREDITO_MINIMO_USD = 0.325;
/**
 * Lo mínimo que debe dejar cada minuto después de la comisión de Play (15 %): su costo más un 40 % de margen.
 * Voz ≈ US$0,15/min (ElevenLabs US$0,08 + Sonnet US$0,071); chat con voz ≈ US$0,10/min (Sonnet + la voz de cada respuesta).
 */
const PISO_POR_MINUTO_USD = { chat: 0.17, voz: 0.26 } as const;

/**
 * Créditos que cuesta una tarifa en un país. Misma fórmula que costo_tarifa en la base (migración 0102):
 * el precio real entre el valor del crédito en ese país, con un piso para que la sesión no quede bajo su costo.
 */
export function costoTarifa(t: Tarifa, modo: "chat" | "voz", factor: number): number {
  const f = Math.max(factor || 1, 0.1);
  // El margen mínimo evita que el redondeo de JavaScript (4,4999…) difiera del de la base (numérico exacto: 4,5 → 5).
  const porPrecio = Math.round(t.precioUSD / (VALOR_CREDITO_USD * f) + 1e-9);
  // Una pregunta suelta cuenta como 0,7 minutos por mensaje (cada respuesta cuesta ≈ US$0,07).
  const minutos = t.preguntas ? Math.ceil(t.preguntas * 0.7) : t.minutos;
  const piso = Math.ceil((minutos * PISO_POR_MINUTO_USD[modo]) / 0.85 / (VALOR_CREDITO_MINIMO_USD * f) - 1e-9);
  return Math.max(1, porPrecio, piso);
}

/** Las tarifas de un mercado con su costo en créditos para el país de la persona. */
export function tarifasPara(mercado: Mercado, modo: "chat" | "voz", factor: number): Tarifa[] {
  return TARIFAS[mercado][modo].map((t) => {
    const costo = costoTarifa(t, modo, factor);
    return { ...t, costo, precio: precioAproximado(costo, factor, mercado) };
  });
}

/** Lo que cuestan esos créditos de verdad en el país (paquete Buscador), para el «≈» del botón. */
function precioAproximado(creditos: number, factor: number, mercado: Mercado) {
  const usd = creditos * VALOR_CREDITO_USD * Math.max(factor || 1, 0.1);
  if (mercado === "india") return `₹${Math.max(9, Math.round((usd * 88) / 10) * 10 - 1)}`;
  return `US$${(Math.ceil(usd * 10) / 10 - 0.01).toFixed(2).replace(".", ",")}`;
}
