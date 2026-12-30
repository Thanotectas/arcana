import type { Idioma } from "@/lib/i18n/idiomas";
import type { Elemento } from "@/lib/abjad/calculo";
import type { Numero } from "@/lib/ank-jyotish/calculo";
import type { PlanetasPersona } from "@/lib/astro/compatibilidad";

/**
 * «Dos mitades»: una lectura para dos personas. Cada una pone sus propios datos y ve su mitad al instante; la lectura de
 * los dos se abre cuando entra la segunda. Módulo puro (sirve en el navegador y en el servidor).
 */

/** Mercados con textos propios. Cada uno lee de lo que allí es natural: el cielo, las letras del nombre o los números. */
export const MERCADOS_MITADES = ["es", "ar", "tr", "hi"] as const;
export type MercadoMitades = (typeof MERCADOS_MITADES)[number];
export const mercadoMitades = (v: unknown): MercadoMitades | null => MERCADOS_MITADES.find((m) => m === v) ?? null;

export type Metodo = "cielo" | "letras" | "numeros";
export const METODO: Record<MercadoMitades, Metodo> = { es: "cielo", tr: "cielo", ar: "letras", hi: "numeros" };
/** En árabe basta el nombre; en los demás hace falta la fecha. */
export const pideFecha = (m: MercadoMitades) => METODO[m] !== "letras";

/** «especial» = alguien que se está conociendo. A la otra persona nunca se le dice que se eligió esto. */
export const RELACIONES = ["pareja", "especial", "amistad", "familia"] as const;
export type Relacion = (typeof RELACIONES)[number];
export const relacionValida = (v: unknown): Relacion | null => RELACIONES.find((r) => r === v) ?? null;
/** El orden en que se ofrecen: en árabe, amistad y familia primero. */
export const ORDEN_RELACIONES: Record<MercadoMitades, readonly Relacion[]> = {
  es: ["pareja", "especial", "amistad", "familia"],
  tr: ["pareja", "especial", "amistad", "familia"],
  ar: ["amistad", "familia", "pareja", "especial"],
  hi: ["pareja", "amistad", "familia", "especial"],
};

/** Lo que se guarda de cada persona: su nombre y lo ya calculado. La fecha de nacimiento no se guarda nunca. */
export type Mitad =
  | { metodo: "cielo"; nombre: string; planetas: PlanetasPersona }
  | { metodo: "letras"; nombre: string; escritura: string; inicial: string; elementoInicial: Elemento; dominante: Elemento; total: number; raiz: number }
  | { metodo: "numeros"; nombre: string; mulank: Numero; bhagyank: Numero };

export type Lado = "a" | "b";

export interface Par {
  codigo: string;
  idioma: MercadoMitades;
  relacion: Relacion;
  a: Mitad;
  b: Mitad | null;
  personaA: string;
  personaB: string | null;
  usuarioA: string | null;
  usuarioB: string | null;
  mensaje: string | null;
}

export const CODIGO = /^[a-z0-9]{10}$/;
/** La dirección del par, con el idioma en que se creó (sin prefijo en español). */
export const rutaPar = (codigo: string, idioma: Idioma) => `${idioma === "es" ? "" : `/${idioma}`}/m/${codigo}`;
