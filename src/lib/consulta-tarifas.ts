/**
 * Precios de la consulta con Sibila por mercado, en créditos (1 crédito ≈ US$0,40 en los paquetes).
 * `precio` es solo la referencia que se muestra al lado («≈ US$0,99»); se cobra siempre en créditos.
 * Las mismas cifras están en la tabla consulta_tarifas (migración 0101), que es la que cobra.
 *
 * - general (español y demás idiomas): chat 5 min ≈ US$0,99 y 15 min ≈ US$2,99; voz 5 min ≈ US$1,99 y 15 min ≈ US$4,99.
 * - golfo (Emiratos, Arabia Saudita, Kuwait, Catar, Baréin, Omán): chat 15 min ≈ US$4,99; voz 15 min ≈ US$7,99.
 * - arabe (Irak, Egipto, Marruecos y el resto del mundo árabe): una pregunta suelta ≈ US$0,99; voz 10 min ≈ US$2,99.
 * - india: chat 15 min ≈ ₹149; voz 10 min ≈ ₹219 (sin chat de 5 min: con ₹49 la comisión del pago se lo comería).
 */
export type Mercado = "general" | "golfo" | "arabe" | "india";

export interface Tarifa {
  minutos: number;
  costo: number;
  precio: string;
  /** Si es una «pregunta suelta»: cuántos mensajes puede mandar la persona (la pregunta, sus cartas y una aclaración). */
  preguntas?: number;
}

export const TARIFAS: Record<Mercado, { chat: Tarifa[]; voz: Tarifa[] }> = {
  general: {
    chat: [
      { minutos: 5, costo: 2, precio: "US$0,99" },
      { minutos: 15, costo: 7, precio: "US$2,99" },
    ],
    voz: [
      { minutos: 5, costo: 5, precio: "US$1,99" },
      { minutos: 15, costo: 12, precio: "US$4,99" },
    ],
  },
  golfo: {
    chat: [{ minutos: 15, costo: 12, precio: "US$4,99" }],
    voz: [{ minutos: 15, costo: 20, precio: "US$7,99" }],
  },
  arabe: {
    chat: [{ minutos: 10, costo: 2, precio: "US$0,99", preguntas: 3 }],
    voz: [{ minutos: 10, costo: 7, precio: "US$2,99" }],
  },
  india: {
    chat: [{ minutos: 15, costo: 4, precio: "₹149" }],
    voz: [{ minutos: 10, costo: 6, precio: "₹219" }],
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
