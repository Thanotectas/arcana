/**
 * El huevo de Año Nuevo (/suerte): precios, fechas y reglas, todo en este archivo. Sin dependencias de servidor.
 *
 * Alejandro eligió US$0,99 el 1 de enero y US$1,49 desde el 2 (29 dic 2026). Se enciende y se apaga en /admin/suerte.
 */
export const SUERTE = {
  anio: 2027,
  /** El día de la oferta, en la hora de cada persona. */
  dia: "2027-01-01",
  /** Último día en que se puede empezar una lectura (hora de cada persona). */
  hasta: "2027-01-31",
  /** Hasta cuándo sale arriba en la portada y en /inicio. */
  portadaHasta: "2027-01-07",
  /** Precio del día de la oferta. En pesos es el mismo de «Prueba» (US$0,99). */
  oferta: { usdCentavos: 99, cop: 3900 },
  /** Precio normal: el que se cobra desde el 2 de enero y el que sale tachado el 1. */
  normal: { usdCentavos: 149, cop: 5900 },
  /** Muestras gratis por cuenta: cuántas lecturas sin pagar puede tener una persona (cada foto cuesta escribirla). */
  muestrasPorCuenta: 3,
  /** Fotos por cuenta contando las que no se veían bien. */
  fotosPorCuenta: 8,
} as const;

/** ordenes.paquete y eventos_compra.paquete de esta lectura. */
export const PAQUETE_SUERTE = "suerte";
/** Fila de la tabla ajustes que la enciende («1»). Sin la fila, /suerte solo la ven las cuentas ilimitadas. */
export const AJUSTE_SUERTE = "suerte_2027";
export const TITULO_SUERTE = "Tu suerte para 2027";

export type MomentoSuerte = "antes" | "oferta" | "normal" | "cerrada";

/** Fecha «AAAA-MM-DD» en una zona horaria; null si la zona no existe. */
export function fechaEn(zona: string, ahora: Date): string | null {
  try {
    return new Intl.DateTimeFormat("en-CA", { timeZone: zona, year: "numeric", month: "2-digit", day: "2-digit" }).format(ahora);
  } catch {
    return null;
  }
}

/**
 * En qué momento está la persona, con la hora de SU lugar (la zona de su conexión, que da Vercel). Así el 1 de enero
 * empieza a las 12 de la noche en Madrid, Bogotá, Ciudad de México y Los Ángeles, cada uno en la suya. Si no se conoce la
 * zona, se abre con la medianoche de Bogotá y la oferta dura hasta la de Los Ángeles: nadie pierde el precio por eso.
 */
export function momentoSuerte(zona: string | null | undefined, ahora = new Date()): MomentoSuerte {
  const local = zona ? fechaEn(zona, ahora) : null;
  const abre = local ?? fechaEn("America/Bogota", ahora)!;
  const cierra = local ?? fechaEn("America/Los_Angeles", ahora)!;
  if (abre < SUERTE.dia) return "antes";
  if (cierra <= SUERTE.dia) return "oferta";
  return cierra <= SUERTE.hasta ? "normal" : "cerrada";
}

/** Lo que guarda la lectura en `entrada` (además de la foto y la pregunta). */
export interface EntradaSuerte {
  foto: string;
  fotosExtra?: string[];
  pregunta?: string;
  /** Marca de esta lectura: es del huevo de Año Nuevo, no una limpia. */
  suerte: number;
  /** Ya se pagó: se escribe la lectura completa. */
  completa?: boolean;
}

/** Lo que guarda la lectura en `resultado`. */
export interface ResultadoSuerte {
  /** Referencias de las órdenes creadas para abrirla: basta una aprobada. */
  ordenes?: string[];
  /** La primera parte, tal como se mostró antes de pagar (con su anexo). */
  muestra?: string;
}

export const esSuerte = (l: { tipo: string; entrada: unknown }) => l.tipo === "huevo" && Boolean((l.entrada as EntradaSuerte | null)?.suerte);
export const suerteCompleta = (l: { entrada: unknown }) => Boolean((l.entrada as EntradaSuerte | null)?.completa);
