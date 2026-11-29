"use server";

/**
 * Calculadoras védicas gratis (sin cuenta): Manglik dosha y Sade Sati. Usan el mismo motor que el Kundli
 * (calcularKundli) y el recorrido de Saturno de sade-sati.ts. Solo calculan: no guardan nada.
 */
import { localAUtc } from "@/lib/astro/carta";
import { calcularKundli, type ManglikPersona } from "./calculo";
import { calcularShani, type ResultadoShani } from "./sade-sati";

export interface EntradaVedica {
  fecha: string;
  hora: string;
  horaDesconocida: boolean;
  latitud: number;
  longitud: number;
  zonaHoraria: string;
}

export interface ResultadoVedicoGratis {
  ok: true;
  horaDesconocida: boolean;
  lagna: number | null; // rashi del Lagna
  rashiLuna: number;
  nakshatra: number;
  /** Sin hora: si ese día la Luna cambió de rashi, el otro posible. */
  rashiLunaOtro: number | null;
  rashiMangal: number;
  manglik: ManglikPersona;
  shani: ResultadoShani | null;
}

export type RespuestaVedica = ResultadoVedicoGratis | { ok: false; error: "datos" | "lugar" };

function zonaValida(zona: string) {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: zona });
    return true;
  } catch {
    return false;
  }
}

export async function calcularVedicaGratis(entrada: EntradaVedica, tipo: "manglik" | "sadesati"): Promise<RespuestaVedica> {
  const fecha = String(entrada?.fecha ?? "");
  const horaDesconocida = Boolean(entrada?.horaDesconocida);
  const hora = horaDesconocida ? "12:00" : String(entrada?.hora ?? "");
  const latitud = Number(entrada?.latitud);
  const longitud = Number(entrada?.longitud);
  const zonaHoraria = String(entrada?.zonaHoraria ?? "").slice(0, 64);

  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(fecha);
  if (!m || !/^([01]\d|2[0-3]):[0-5]\d$/.test(hora)) return { ok: false, error: "datos" };
  const anio = Number(m[1]);
  if (anio < 1900 || anio > 2100 || Number(m[2]) < 1 || Number(m[2]) > 12 || Number(m[3]) < 1 || Number(m[3]) > 31) return { ok: false, error: "datos" };
  if (!Number.isFinite(latitud) || !Number.isFinite(longitud) || Math.abs(latitud) > 90 || Math.abs(longitud) > 180 || !zonaValida(zonaHoraria)) {
    return { ok: false, error: "lugar" };
  }

  const datos = { nombre: "", fecha, hora, horaDesconocida, lugar: "", latitud, longitud, zonaHoraria };
  const k = calcularKundli(datos);
  let rashiLunaOtro: number | null = null;
  if (horaDesconocida) {
    // La Luna avanza unos 13° al día: sin hora, mirar el comienzo y el final del día.
    for (const h of ["00:00", "23:59"]) {
      const r = calcularKundli({ ...datos, hora: h, horaDesconocida: false }).luna.rashi;
      if (r !== k.luna.rashi) rashiLunaOtro = r;
    }
  }
  const mangal = k.grahas.find((g) => g.id === "mangal")!;
  return {
    ok: true,
    horaDesconocida,
    lagna: k.lagna ? k.lagna.rashi : null,
    rashiLuna: k.luna.rashi,
    nakshatra: k.luna.nakshatra,
    rashiLunaOtro,
    rashiMangal: mangal.rashi,
    manglik: k.manglik,
    shani: tipo === "sadesati" ? calcularShani(k.luna.rashi, localAUtc(fecha, hora, zonaHoraria)) : null,
  };
}
