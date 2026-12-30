import type { DatosNacimiento } from "../astro/carta";
import { calcularMilan, type IdKoota, type ResultadoMilan } from "../vedica/milan";
import { zonaHorariaValida } from "../seguridad";
import type { ErrorGunas } from "./textos";
import { edadEn, fechaValida, hoyAdelantado } from "./ventanas";

export interface EntradaPersona {
  nombre?: unknown;
  fecha?: unknown;
  hora?: unknown;
  horaDesconocida?: unknown;
  /** Solo si la persona agregó su ciudad. */
  lugar?: { latitud?: unknown; longitud?: unknown; zonaHoraria?: unknown } | null;
}

export interface EntradaGunas {
  a?: EntradaPersona;
  b?: EntradaPersona;
}

export interface ResultadoGunas {
  ok: true;
  a: { nombre: string; rashi: number; nakshatra: number };
  b: { nombre: string; rashi: number; nakshatra: number };
  total: number;
  nivel: ResultadoMilan["nivel"];
  kootas: { id: IdKoota; puntos: number; maximo: number }[];
  doshas: ResultadoMilan["doshas"];
  excepciones: ResultadoMilan["excepciones"];
  /** Sin hora de alguno: entre qué puntajes puede estar, si cambia a lo largo del día. */
  rango: { min: number; max: number } | null;
  /** Mismo nakshatra y distinto rashi: el total que dan los calendarios que en ese caso cuentan los 8 de Nadi. */
  otros: number | null;
  /** Solo con la hora y la ciudad de los dos: sin eso no hay Lagna. */
  manglik: ResultadoMilan["manglik"] | null;
}

export type RespuestaGunas = ResultadoGunas | { ok: false; error: ErrorGunas };

/** La India tiene una sola hora: para los gunas (que solo miran la Luna) no hace falta la ciudad. */
const INDIA = { latitud: 28.6139, longitud: 77.209, zonaHoraria: "Asia/Kolkata" };

function leerPersona(p: EntradaPersona | undefined): { datos: DatosNacimiento; conCiudad: boolean } | { error: ErrorGunas } {
  const nombre = String(p?.nombre ?? "").replace(/\s+/g, " ").trim().slice(0, 30);
  if (!nombre) return { error: "nombre" };
  const fecha = String(p?.fecha ?? "");
  const hoy = hoyAdelantado();
  if (!fechaValida(fecha) || fecha > hoy) return { error: "fecha" };
  if (edadEn(fecha, hoy) < 18) return { error: "edad" };
  const horaDesconocida = p?.horaDesconocida === true;
  const hora = horaDesconocida ? "12:00" : String(p?.hora ?? "");
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(hora)) return { error: "hora" };
  let lugar = INDIA;
  if (p?.lugar) {
    const { latitud, longitud, zonaHoraria } = p.lugar;
    if (typeof latitud !== "number" || typeof longitud !== "number" || !(Math.abs(latitud) <= 90) || !(Math.abs(longitud) <= 180) || !zonaHorariaValida(zonaHoraria)) return { error: "lugar" };
    lugar = { latitud, longitud, zonaHoraria };
  }
  return { datos: { nombre, fecha, hora, horaDesconocida, lugar: "", ...lugar }, conCiudad: Boolean(p?.lugar) };
}

/** Horas que hay que mirar: sin hora, el principio, la mitad y el final del día (la Luna avanza unos 13° en un día). */
const horas = (d: DatosNacimiento) => (d.horaDesconocida ? ["00:00", "12:00", "23:59"] : [d.hora]);

/** Los 36 gunas de una pareja. Solo calcula: no guarda nada, no usa IA. */
export function gunasDe(entrada: EntradaGunas | null | undefined): RespuestaGunas {
  const a = leerPersona(entrada?.a);
  if ("error" in a) return { ok: false, error: a.error };
  const b = leerPersona(entrada?.b);
  if ("error" in b) return { ok: false, error: b.error };
  const r = calcularMilan(a.datos, b.datos);

  let rango: ResultadoGunas["rango"] = null;
  if (a.datos.horaDesconocida || b.datos.horaDesconocida) {
    const totales = horas(a.datos).flatMap((ha) => horas(b.datos).map((hb) => calcularMilan({ ...a.datos, hora: ha, horaDesconocida: false }, { ...b.datos, hora: hb, horaDesconocida: false }).total));
    const min = Math.min(...totales, r.total);
    const max = Math.max(...totales, r.total);
    if (min !== max) rango = { min, max };
  }
  const nadi = r.kootas.find((k) => k.id === "nadi")!;
  return {
    ok: true,
    a: { nombre: r.a.nombre, rashi: r.a.rashi, nakshatra: r.a.nakshatra },
    b: { nombre: r.b.nombre, rashi: r.b.rashi, nakshatra: r.b.nakshatra },
    total: r.total,
    nivel: r.nivel,
    kootas: r.kootas,
    doshas: r.doshas,
    excepciones: r.excepciones,
    rango,
    otros: nadi.puntos === 0 && r.a.nakshatra === r.b.nakshatra && r.a.rashi !== r.b.rashi ? r.total + nadi.maximo : null,
    manglik: a.conCiudad && b.conCiudad && !a.datos.horaDesconocida && !b.datos.horaDesconocida ? r.manglik : null,
  };
}

/** Pareja inventada del ejemplo (21 de 36, comprobada contra Drik Panchang). */
export const EJEMPLO_GUNAS = { a: { fecha: "1995-02-23", hora: "16:40" }, b: { fecha: "1999-09-20", hora: "19:00" } };
