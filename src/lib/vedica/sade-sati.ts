/**
 * Sade Sati y Dhaiya de Shani: los años en que Saturno (sideral, Lahiri) transita la casa 12, 1 y 2 contadas desde
 * el rashi lunar de nacimiento (Sade Sati: unos siete años y medio), o la 4 y la 8 (Dhaiya o Kantak Shani: dos años
 * y medio). Se recorre el cielo por semanas y cada cambio de signo se afina al día.
 */
import { saturnoAparente } from "../astro/efemerides";
import { ayanamsaLahiri } from "../herramientas/sideral";
import { casaDesde } from "./calculo";

const DIA = 86400000;

export function rashiSaturno(fecha: Date) {
  const lon = (((saturnoAparente(fecha) - ayanamsaLahiri(fecha)) % 360) + 360) % 360;
  return Math.floor(lon / 30);
}

export type FaseShani = "subida" | "pico" | "bajada" | "dhaiya4" | "dhaiya8";

/** La fase según la casa de Saturno desde la Luna (12 → subida, 1 → pico, 2 → bajada, 4 y 8 → dhaiya). */
export function faseDe(casa: number): FaseShani | null {
  return casa === 12 ? "subida" : casa === 1 ? "pico" : casa === 2 ? "bajada" : casa === 4 ? "dhaiya4" : casa === 8 ? "dhaiya8" : null;
}

export interface TramoShani {
  rashi: number; // rashi de Saturno
  casa: number; // casa desde la Luna
  inicio: string; // YYYY-MM-DD
  fin: string;
}

const iso = (ms: number) => new Date(ms).toISOString().slice(0, 10);

/** Saturno por rashi entre dos fechas: tramos continuos con su inicio y fin (al día). */
export function tramosSaturno(desde: Date, hasta: Date, rashiLuna: number): TramoShani[] {
  const paso = 10 * DIA;
  const tramos: TramoShani[] = [];
  let t = Math.floor(desde.getTime() / DIA) * DIA; // desde la medianoche UTC, para afinar por días enteros
  let actual = rashiSaturno(new Date(t));
  let inicio = t;
  while (t < hasta.getTime()) {
    const sig = Math.min(t + paso, hasta.getTime());
    const r = rashiSaturno(new Date(sig));
    if (r !== actual) {
      // Afinar el cambio al día por bisección.
      let a = t;
      let b = sig;
      while (b - a > DIA) {
        const m = a + Math.floor((b - a) / 2 / DIA) * DIA || a + DIA;
        if (rashiSaturno(new Date(m)) === actual) a = m;
        else b = m;
      }
      // El cambio ocurre durante el día «a» (a medianoche aún no había cambiado; a la siguiente, sí).
      tramos.push({ rashi: actual, casa: casaDesde(actual, rashiLuna), inicio: iso(inicio), fin: iso(a) });
      actual = rashiSaturno(new Date(b));
      inicio = a;
    }
    t = sig;
  }
  tramos.push({ rashi: actual, casa: casaDesde(actual, rashiLuna), inicio: iso(inicio), fin: iso(hasta.getTime()) });
  return tramos;
}

export interface PeriodoSadeSati {
  tipo: "sadesati" | "dhaiya4" | "dhaiya8";
  inicio: string;
  fin: string;
  /** Las fases dentro del periodo (para la Sade Sati: subida, pico y bajada con sus fechas). */
  fases: { fase: FaseShani; inicio: string; fin: string }[];
}

/** Agrupa los tramos en periodos: la Sade Sati junta 12-1-2 (con las idas y vueltas por retrogradación). */
export function periodosShani(tramos: TramoShani[]): PeriodoSadeSati[] {
  const periodos: PeriodoSadeSati[] = [];
  for (const tr of tramos) {
    const fase = faseDe(tr.casa);
    if (!fase) continue;
    const tipo = fase === "dhaiya4" || fase === "dhaiya8" ? fase : "sadesati";
    const ultimo = periodos[periodos.length - 1];
    // Mismo tipo y pegado (o con una vuelta atrás de menos de un año por retrogradación): el mismo periodo.
    if (ultimo && ultimo.tipo === tipo && Date.parse(tr.inicio) - Date.parse(ultimo.fin) < 400 * DIA) {
      ultimo.fin = tr.fin;
      const uf = ultimo.fases[ultimo.fases.length - 1];
      if (uf.fase === fase) uf.fin = tr.fin;
      else ultimo.fases.push({ fase, inicio: tr.inicio, fin: tr.fin });
    } else {
      periodos.push({ tipo, inicio: tr.inicio, fin: tr.fin, fases: [{ fase, inicio: tr.inicio, fin: tr.fin }] });
    }
  }
  return periodos;
}

export interface ResultadoShani {
  rashiLuna: number;
  rashiSaturnoHoy: number;
  casaHoy: number;
  faseHoy: FaseShani | null;
  /** Periodo en curso (si lo hay). */
  actual: PeriodoSadeSati | null;
  /** Las Sade Sati de la vida (desde el nacimiento hasta los 90 años). */
  sadeSatis: PeriodoSadeSati[];
  /** Próximo periodo (Sade Sati o Dhaiya) que empieza después de hoy. */
  proximo: PeriodoSadeSati | null;
}

export function calcularShani(rashiLuna: number, nacimiento: Date, hoy: Date = new Date()): ResultadoShani {
  const limite = iso(nacimiento.getTime() + 90 * 365.25 * DIA);
  // Diez años más allá del límite para que la última Sade Sati no quede cortada.
  const hasta = new Date(Math.max(Date.parse(limite) + 10 * 365.25 * DIA, hoy.getTime() + 35 * 365.25 * DIA));
  const periodos = periodosShani(tramosSaturno(nacimiento, hasta, rashiLuna));
  const h = iso(hoy.getTime());
  const rashiHoy = rashiSaturno(hoy);
  const casaHoy = casaDesde(rashiHoy, rashiLuna);
  return {
    rashiLuna,
    rashiSaturnoHoy: rashiHoy,
    casaHoy,
    faseHoy: faseDe(casaHoy),
    actual: periodos.find((p) => p.inicio <= h && h < p.fin) ?? null,
    sadeSatis: periodos.filter((p) => p.tipo === "sadesati" && p.inicio < limite),
    proximo: periodos.find((p) => p.inicio > h) ?? null,
  };
}
