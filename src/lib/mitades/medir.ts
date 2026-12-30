import type { MitadesRow } from "@/types/database";

/**
 * A cuántas personas trae cada persona. Módulo puro: recibe las filas de `mitades` y devuelve los números de /admin/mitades.
 *
 * Una «persona» es un navegador (o una cuenta, si la hay). Se cuenta como traída a quien abrió la segunda mitad y no había
 * aparecido antes. Solo entran quienes llevan 7 días o más, para que los recién llegados no bajen el promedio.
 */
export type FilaMedida = Pick<MitadesRow, "persona_a" | "persona_b" | "creado_en" | "compartido_en" | "abierto_en" | "completado_en" | "mensaje_en"> & {
  /** ¿La cuenta de ese lado se creó después de abrir su mitad? */
  cuentaNuevaA: boolean;
  cuentaNuevaB: boolean;
};

export const DIAS_MADURA = 7;
export const REGLA_MITADES = { personas: 100, sirve: 0.3, noSirve: 0.1 } as const;

export interface Medida {
  creados: number;
  compartidos: number;
  abiertos: number;
  completados: number;
  mensajes: number;
  cuentas: number;
  /** De quienes entraron invitados, cuántos mandaron después una lectura propia. */
  siguieron: number;
  personas: number;
  traidas: number;
  /** Personas nuevas que trae cada persona en sus primeros 7 días. */
  k: number | null;
}

export function medir(filas: FilaMedida[], ahora: number): Medida {
  const DIA = 86_400_000;
  const orden = [...filas].sort((a, b) => a.creado_en.localeCompare(b.creado_en));
  // La primera vez que aparece cada persona, y por quién llegó.
  const primera = new Map<string, number>();
  const invitadas = new Map<string, string>();
  const eventos = orden.flatMap((f) => [
    { cuando: Date.parse(f.creado_en), quien: f.persona_a, por: null as string | null },
    ...(f.persona_b && f.completado_en ? [{ cuando: Date.parse(f.completado_en), quien: f.persona_b, por: f.persona_a as string | null }] : []),
  ]);
  for (const e of eventos.sort((a, b) => a.cuando - b.cuando)) {
    if (primera.has(e.quien)) continue;
    primera.set(e.quien, e.cuando);
    if (e.por) invitadas.set(e.quien, e.por);
  }
  const maduras = new Set([...primera].filter(([, t]) => ahora - t >= DIAS_MADURA * DIA).map(([p]) => p));
  let traidas = 0;
  for (const [quien, por] of invitadas) if (maduras.has(por) && primera.get(quien)! - primera.get(por)! < DIAS_MADURA * DIA) traidas++;
  const creadores = new Set(orden.map((f) => f.persona_a));
  const cuantas = (c: (f: FilaMedida) => unknown) => orden.filter(c).length;
  return {
    creados: orden.length,
    compartidos: cuantas((f) => f.compartido_en),
    abiertos: cuantas((f) => f.abierto_en || f.completado_en),
    completados: cuantas((f) => f.completado_en),
    mensajes: cuantas((f) => f.mensaje_en),
    cuentas: orden.reduce((s, f) => s + Number(f.cuentaNuevaA) + Number(f.cuentaNuevaB), 0),
    siguieron: [...invitadas.keys()].filter((p) => creadores.has(p)).length,
    personas: maduras.size,
    traidas,
    k: maduras.size ? traidas / maduras.size : null,
  };
}

export type DecisionMitades = "midiendo" | "sirve" | "ajustar" | "no_sirve";
export function decidirMitades(m: Medida): DecisionMitades {
  if (m.personas < REGLA_MITADES.personas || m.k === null) return "midiendo";
  return m.k >= REGLA_MITADES.sirve ? "sirve" : m.k < REGLA_MITADES.noSirve ? "no_sirve" : "ajustar";
}
