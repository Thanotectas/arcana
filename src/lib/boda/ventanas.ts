/**
 * «¿Cuándo me caso?» (vivah yog): los meses que la tradición de la India señala como más favorables para una boda.
 * Mira dos relojes a la vez, como hace un jyotishi: el periodo que vive la persona (mahadasha y antardasha) y el paso de
 * Guru (Júpiter) y Shani (Saturno) por la casa 7, la del matrimonio. Funciones puras, sin dependencias: los
 * tránsitos llegan como funciones, así que se pueden probar solas.
 */
import type { IdGraha, MahadashaKundli } from "../vedica/calculo";

export type FuerzaVentana = "suave" | "buena" | "fuerte";

/** Por qué se señala un tramo. «senor7»: regente de la casa 7; «en7»: planeta que está en ella. */
export type RazonBoda = "antar_senor7" | "antar_en7" | "antar_shukra" | "antar_guru" | "antar_senor1" | "antar_rahu" | "maha" | "guru7" | "guru_mira7" | "guru_luna" | "shani7" | "doble";

export interface VentanaBoda {
  /** Primer y último mes, «YYYY-MM». */
  desde: string;
  hasta: string;
  fuerza: FuerzaVentana;
  maha: IdGraha;
  antar: IdGraha;
  razones: RazonBoda[];
  puntos: number;
}

export interface DatosVentanas {
  /** Rashi de la casa 1 (Lagna o, sin hora, la Luna). */
  rashi1: number;
  rashiLuna: number;
  senor1: IdGraha;
  senor7: IdGraha;
  en7: IdGraha[];
  mahadashas: MahadashaKundli[];
  desde: Date;
  meses: number;
  sinHora: boolean;
  rashiGuru: (fecha: Date) => number;
  rashiShani: (fecha: Date) => number;
}

interface Mes {
  clave: string;
  maha: IdGraha;
  antar: IdGraha;
  puntos: number;
  razones: RazonBoda[];
}

const casa = (rashi: number, desde: number) => ((rashi - desde + 12) % 12) + 1;
/** Casas desde las que cada uno toca la 7: estando en ella o con sus miradas (drishti) especiales. */
const GURU_TOCA_7 = [1, 3, 7, 11]; // 7.ª, 5.ª, presencia y 9.ª
const SHANI_TOCA_7 = [1, 5, 7, 10]; // 7.ª, 3.ª, presencia y 10.ª

/** Cuánto pesa cada periodo para el matrimonio. */
function pesoDasha(g: IdGraha, d: DatosVentanas): { puntos: number; razon: RazonBoda } | null {
  if (g === d.senor7) return { puntos: 4, razon: "antar_senor7" };
  if (d.en7.includes(g)) return { puntos: 3.5, razon: "antar_en7" };
  if (g === "shukra") return { puntos: 3, razon: "antar_shukra" };
  if (g === "guru") return { puntos: 2, razon: "antar_guru" };
  if (g === d.senor1) return { puntos: 1.5, razon: "antar_senor1" };
  if (g === "rahu") return { puntos: 1, razon: "antar_rahu" };
  return null;
}

function mesDe(fecha: Date, d: DatosVentanas): Mes | null {
  const dia = fecha.toISOString().slice(0, 10);
  const maha = d.mahadashas.find((m) => m.inicio <= dia && dia < m.fin);
  const antar = maha?.antardashas.find((a) => a.inicio <= dia && dia < a.fin);
  if (!maha || !antar) return null;
  const razones: RazonBoda[] = [];
  let puntos = 0;
  const pa = pesoDasha(antar.senor, d);
  if (pa) {
    puntos += pa.puntos;
    razones.push(pa.razon);
  }
  const pm = pesoDasha(maha.senor, d);
  if (pm) {
    puntos += pm.puntos / 2;
    razones.push("maha");
  }
  const guru = d.rashiGuru(fecha);
  const casaGuru = casa(guru, d.rashi1);
  const tocaGuru = GURU_TOCA_7.includes(casaGuru);
  if (tocaGuru) {
    puntos += casaGuru === 7 ? 3 : 2.5;
    razones.push(casaGuru === 7 ? "guru7" : "guru_mira7");
  } else if (d.rashi1 !== d.rashiLuna && GURU_TOCA_7.includes(casa(guru, d.rashiLuna))) {
    puntos += 1.25;
    razones.push("guru_luna");
  }
  if (SHANI_TOCA_7.includes(casa(d.rashiShani(fecha), d.rashi1))) {
    puntos += tocaGuru ? 1.5 : 0.5;
    razones.push(tocaGuru ? "doble" : "shani7");
  }
  return { clave: dia.slice(0, 7), maha: maha.senor, antar: antar.senor, puntos, razones };
}

const MAXIMO_MESES = 10;

/**
 * Hasta tres tramos, en orden de fecha. Un tramo son meses seguidos con las mismas razones de fondo (el mismo
 * antardasha) y un puntaje parecido. Siempre devuelve al menos uno: el mejor de los años que se miran.
 */
export function buscarVentanas(d: DatosVentanas): VentanaBoda[] {
  const meses: Mes[] = [];
  for (let i = 0; i < d.meses; i++) {
    // Se mira a mitad de cada mes, empezando por el siguiente.
    const m = mesDe(new Date(Date.UTC(d.desde.getUTCFullYear(), d.desde.getUTCMonth() + 1 + i, 15)), d);
    if (m) meses.push(m);
  }
  const tramos: Mes[][] = [];
  for (const m of meses) {
    const ultimo = tramos[tramos.length - 1];
    const previo = ultimo?.[ultimo.length - 1];
    if (previo && previo.antar === m.antar && previo.maha === m.maha && Math.abs(previo.puntos - m.puntos) < 0.6 && ultimo.length < MAXIMO_MESES) ultimo.push(m);
    else tramos.push([m]);
  }
  const candidatos = tramos
    .map((t) => {
      const puntos = t.reduce((s, m) => s + m.puntos, 0) / t.length;
      return { t, puntos, orden: puntos + Math.min(t.length, 4) * 0.25 }; // un solo mes suelto pesa menos que un tramo
    })
    .sort((x, y) => y.orden - x.orden || x.t[0].clave.localeCompare(y.t[0].clave));
  const elegidos: typeof candidatos = [];
  for (const c of candidatos) {
    if (elegidos.length === 3) break;
    if (elegidos.length && c.puntos < 4) break;
    // Dos tramos pegados se leen como uno solo: se prefiere otro momento.
    const pegado = elegidos.some((e) => Math.abs(indice(e.t[0].clave) - indice(c.t[c.t.length - 1].clave)) <= 2 || Math.abs(indice(c.t[0].clave) - indice(e.t[e.t.length - 1].clave)) <= 2);
    if (!pegado) elegidos.push(c);
  }
  return elegidos
    .sort((x, y) => x.t[0].clave.localeCompare(y.t[0].clave))
    .map(({ t, puntos }) => ({
      desde: t[0].clave,
      hasta: t[t.length - 1].clave,
      fuerza: puntos >= 7.5 && !d.sinHora ? "fuerte" : puntos >= 5 ? "buena" : "suave",
      maha: t[0].maha,
      antar: t[0].antar,
      razones: t.reduce((mejor, m) => (m.razones.length > mejor.length ? m.razones : mejor), t[0].razones),
      puntos: Math.round(puntos * 100) / 100,
    }));
}

function indice(clave: string) {
  const [a, m] = clave.split("-").map(Number);
  return a * 12 + m;
}

/** Edad cumplida en una fecha («YYYY-MM-DD»). */
export function edadEn(nacimiento: string, dia: string) {
  const anios = Number(dia.slice(0, 4)) - Number(nacimiento.slice(0, 4));
  return dia.slice(5) < nacimiento.slice(5) ? anios - 1 : anios;
}

/** Hoy en la zona más adelantada: nadie que ya cumplió 18 en su país queda fuera por la hora del servidor. */
export function hoyAdelantado(ahora: Date = new Date()) {
  return new Date(ahora.getTime() + 14 * 3_600_000).toISOString().slice(0, 10);
}

/** ¿Es una fecha del calendario de verdad? (31 de abril no) */
export function fechaValida(fecha: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha) || fecha < "1900-01-01") return false;
  const d = new Date(`${fecha}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === fecha;
}
