/**
 * Biorritmo: tres ciclos que arrancan el día en que naciste (energía 23 días, emociones 28, mente 33). Módulo puro,
 * sin dependencias: lo usan la calculadora del navegador, la respuesta fija en comentarios y los reels.
 *
 * Decisiones documentadas:
 * - El modelo clásico de Fliess y Swoboda (comienzos del siglo XX): cada ciclo es una onda seno que empieza en 0 el
 *   día del nacimiento. Se presenta como un ritmo personal para reflexionar, no como medida de la salud ni del cuerpo.
 * - Los días se cuentan entre fechas de calendario (sin horas), en UTC, para que el resultado sea el mismo en
 *   cualquier país para la misma fecha.
 * - «Día de cambio»: cuando la onda cruza el cero (|valor| < 10 %), el ciclo cambia de mitad.
 */

export type Ciclo = "energia" | "emociones" | "mente";
export const CICLOS: readonly { id: Ciclo; dias: number }[] = [
  { id: "energia", dias: 23 },
  { id: "emociones", dias: 28 },
  { id: "mente", dias: 33 },
];

export type Estado = "alto" | "bajo" | "cambio" | "subiendo" | "bajando";

const DIA = 86_400_000;

/** Fecha AAAA-MM-DD a milisegundos (medianoche UTC). */
function ms(fecha: string) {
  return Date.parse(`${fecha}T00:00:00Z`);
}

/** Días entre el nacimiento y una fecha (ambas AAAA-MM-DD). */
export function diasVividos(nacimiento: string, fecha: string) {
  return Math.round((ms(fecha) - ms(nacimiento)) / DIA);
}

/** Valor de un ciclo (de -100 a 100) a los `dias` de vida. */
export function valorCiclo(periodo: number, dias: number) {
  return Math.round(Math.sin((2 * Math.PI * dias) / periodo) * 100);
}

export function estadoCiclo(periodo: number, dias: number): Estado {
  const v = valorCiclo(periodo, dias);
  if (Math.abs(v) < 10) return "cambio";
  if (v >= 60) return "alto";
  if (v <= -60) return "bajo";
  return valorCiclo(periodo, dias + 1) > v ? "subiendo" : "bajando";
}

/** Suma de días a una fecha AAAA-MM-DD. */
export function sumarDias(fecha: string, n: number) {
  return new Date(ms(fecha) + n * DIA).toISOString().slice(0, 10);
}

export interface DiaBiorritmo {
  fecha: string;
  valores: Record<Ciclo, number>;
}

/** Los valores de los tres ciclos desde `desde` días antes hasta `hasta` días después de `fecha`. */
export function serie(nacimiento: string, fecha: string, desde = -10, hasta = 20): DiaBiorritmo[] {
  const base = diasVividos(nacimiento, fecha);
  const salida: DiaBiorritmo[] = [];
  for (let k = desde; k <= hasta; k++) {
    const d = base + k;
    salida.push({ fecha: sumarDias(fecha, k), valores: Object.fromEntries(CICLOS.map((c) => [c.id, valorCiclo(c.dias, d)])) as Record<Ciclo, number> });
  }
  return salida;
}

export interface ResultadoBiorritmo {
  dias: number;
  hoy: Record<Ciclo, { valor: number; estado: Estado }>;
  /** Promedio de los tres ciclos hoy (de -100 a 100). */
  total: number;
  /** El mejor día de los próximos 14 (mayor promedio de los tres). */
  mejorDia: { fecha: string; total: number };
}

export function calcularBiorritmo(nacimiento: string, fecha: string): ResultadoBiorritmo {
  const dias = diasVividos(nacimiento, fecha);
  const hoy = Object.fromEntries(CICLOS.map((c) => [c.id, { valor: valorCiclo(c.dias, dias), estado: estadoCiclo(c.dias, dias) }])) as ResultadoBiorritmo["hoy"];
  const promedio = (d: number) => Math.round(CICLOS.reduce((s, c) => s + valorCiclo(c.dias, d), 0) / CICLOS.length);
  let mejor = { fecha: sumarDias(fecha, 1), total: promedio(dias + 1) };
  for (let k = 2; k <= 14; k++) {
    const t = promedio(dias + k);
    if (t > mejor.total) mejor = { fecha: sumarDias(fecha, k), total: t };
  }
  return { dias, hoy, total: promedio(dias), mejorDia: mejor };
}

/** ¿La fecha AAAA-MM-DD es un nacimiento posible (de 1900 a hoy)? */
export function fechaNacimientoValida(fecha: string, hoy: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(fecha) && !Number.isNaN(ms(fecha)) && fecha >= "1900-01-01" && fecha <= hoy;
}
