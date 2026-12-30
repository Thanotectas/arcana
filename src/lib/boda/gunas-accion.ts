"use server";

import { gunasDe, type EntradaGunas, type RespuestaGunas } from "./gunas";

/** /gunas: el puntaje de una pareja sin cuenta. No guarda nada. */
export async function calcularGunas(entrada: EntradaGunas): Promise<RespuestaGunas> {
  return gunasDe(entrada);
}
