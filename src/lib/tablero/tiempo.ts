import type { Periodo, Serie } from "./tipos";

/** Tramos del tablero en hora de Bogotá (UTC-5, sin horario de verano). Funciones puras. */
export const HORA = 3_600_000;
export const DIA = 24 * HORA;
const DESFASE = 5 * HORA;

/** Medianoche de Bogotá del día de `ms`. */
export function medianoche(ms: number) {
  return Math.floor((ms - DESFASE) / DIA) * DIA + DESFASE;
}

export interface Rango { desde: number; hasta: number; desdePrevio: number; hastaPrevio: number; paso: number; cubos: number; tramo: "hora" | "dia" }

/** Hoy se compara con ayer hasta la misma hora; 7 y 30 días, con los 7 o 30 anteriores hasta la misma hora. */
export function rangoDe(periodo: Periodo, ahora: number): Rango {
  const dias = periodo === "hoy" ? 1 : periodo === "7d" ? 7 : 30;
  const desde = medianoche(ahora) - (dias - 1) * DIA;
  const salto = dias * DIA;
  return { desde, hasta: ahora, desdePrevio: desde - salto, hastaPrevio: ahora - salto, paso: dias === 1 ? HORA : DIA, cubos: dias === 1 ? 24 : dias, tramo: dias === 1 ? "hora" : "dia" };
}

export function tramosDe(r: Rango) {
  return Array.from({ length: r.cubos }, (_, i) => new Date(r.desde + i * r.paso).toISOString());
}

/** Reparte los registros en tramos. `primero` es el registro más viejo que existe: si el periodo anterior empieza antes, no se compara. */
export function serieDe(registros: { t: number; n?: number }[], r: Rango, primero: number | null): Serie {
  const valores = new Array<number>(r.cubos).fill(0);
  const previos = new Array<number>(r.cubos).fill(0);
  let total = 0, previo = 0, ultimo = 0;
  for (const { t, n = 1 } of registros) {
    if (t > ultimo && t <= r.hasta) ultimo = t;
    if (t >= r.desde && t <= r.hasta) {
      valores[Math.min(r.cubos - 1, Math.floor((t - r.desde) / r.paso))] += n;
      total += n;
    } else if (t >= r.desdePrevio && t < r.desde) {
      previos[Math.min(r.cubos - 1, Math.floor((t - r.desdePrevio) / r.paso))] += n;
      if (t <= r.hastaPrevio) previo += n;
    }
  }
  const comparable = primero !== null && primero <= r.desdePrevio + DIA;
  return { valores, previos: comparable ? previos : null, total, previo: comparable ? previo : null, ultimo: ultimo ? new Date(ultimo).toISOString() : null, desde: primero !== null && primero > r.desde ? new Date(primero).toISOString() : null };
}

export function enRango(t: number, r: Rango) {
  return t >= r.desde && t <= r.hasta;
}
