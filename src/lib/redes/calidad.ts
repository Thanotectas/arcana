import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";
import { generarTexto } from "@/lib/ia";
import type { Encargo } from "./calendario";

/**
 * Calidad y variedad de las publicaciones que el agente de redes saca solas.
 *
 * - No repetirse: Sibila recibe los titulares y frases de los últimos 30 días y la orden de no parecerse a ninguno
 *   (REDES_NO_REPETIR=0 lo apaga).
 * - Nada básico: antes de guardar la semana, una revisión pone a cada pieza una nota de 1 a 5 (tema propio de
 *   Arcana, gancho que no sea genérico, imagen fuerte). Por debajo de 4 se reescribe una vez con lo que le faltó; si
 *   sigue por debajo, ese día no sale nada: mejor nada que algo pobre (REDES_FILTRO_CALIDAD=0 lo apaga).
 * - Si la revisión misma falla (la IA no responde), las piezas siguen como antes: el filtro nunca deja la semana vacía
 *   por un error suyo.
 *
 * Por ahora la revisión mira el texto y el visual pedido, no la imagen ya dibujada; mirar la imagen es el paso siguiente.
 */
export const NOTA_MINIMA = 4;
const DIAS_SIN_REPETIR = 30;

export interface Redaccion {
  fecha: string;
  titulo: string;
  extracto: string;
  texto: string;
}

export interface Revisada extends Redaccion {
  calidad: number | null;
  calidad_motivo: string | null;
}

export function filtroActivo() {
  return process.env.REDES_FILTRO_CALIDAD !== "0";
}

/** Titulares y frases de lo publicado o programado en los últimos 30 días antes de `desde`. */
export async function recientes(admin: SupabaseClient<Database>, desde: string): Promise<string[]> {
  if (process.env.REDES_NO_REPETIR === "0") return [];
  const inicio = new Date(Date.parse(`${desde}T12:00:00Z`) - DIAS_SIN_REPETIR * 86_400_000).toISOString().slice(0, 10);
  const { data } = await admin.from("publicaciones_programadas").select("titulo, extracto").gte("fecha", inicio).lt("fecha", desde).neq("estado", "descartada").order("fecha", { ascending: false }).limit(40);
  return (data ?? []).map((p) => `${p.titulo} — ${p.extracto}`);
}

/** Bloque para el encargo: lo que ya salió (no repetir) y las reglas de calidad de la casa. */
export function bloqueVariedad(anteriores: string[], reglas: string) {
  const partes: string[] = [];
  if (filtroActivo())
    partes.push(`Reglas de calidad (obligatorias):
- Nada básico ni genérico: cada pieza parte de algo propio de Arcana (la carta del día, una lectura de Sibila, la numerología del nombre, la compatibilidad, el abjad, el signo del año, las lunas) y lo cuenta desde dentro de la tradición.
- El titular es un gancho concreto que solo podría decir Arcana, no una frase de calendario ni de autoayuda.
- Muy visual: el titular y la frase deben poder ilustrarse con la carta, el signo o el símbolo de la imagen; nada que funcione como texto suelto sobre un fondo plano.`);
  if (anteriores.length) partes.push(`Ya se publicó esto en los últimos 30 días. No repitas titulares, frases, ganchos ni estructuras parecidas; busca otro ángulo:\n${anteriores.map((a) => `- ${a}`).join("\n")}`);
  if (reglas) partes.push(reglas);
  return partes.join("\n\n");
}

/**
 * Un visual pobre es texto sobre un glifo genérico: pasa cuando el encargo no trae carta, signo ni símbolo propio
 * (por ejemplo, las ofertas). Ahí se usa la rueda de signos.
 */
export function conVisualFuerte(e: Encargo): Encargo {
  const generico = !e.carta && (!e.simbolos.length || e.simbolos.every((s) => s === "✦"));
  return generico ? { ...e, carta: "rueda/signos" } : e;
}

const INSTRUCCION_REVISION = `Eres la editora de redes de Arcana, una app de tarot y astrología. Calificas publicaciones antes de que salgan. Responde SOLO con un arreglo JSON válido: [{"fecha": "AAAA-MM-DD", "nota": 1-5, "motivo": "una frase"}].
Nota 5: gancho concreto y propio de Arcana, tema de la casa, se ilustra con fuerza con su visual, distinto de lo anterior.
Nota 4: buena, sale así.
Nota 3 o menos: genérica, básica, de autoayuda o de calendario; parecida a algo ya publicado; o no se puede ilustrar más que con texto sobre un fondo plano.
El motivo dice qué le falta, en pocas palabras. No reescribas la publicación.`;

/** Nota de 1 a 5 por fecha. Lanza error si la revisión no responde algo usable. */
async function calificar(piezas: Redaccion[], encargos: Encargo[], anteriores: string[]) {
  const entrada = piezas
    .map((p) => {
      const e = encargos.find((x) => x.fecha === p.fecha);
      return `- ${p.fecha} · tipo ${e?.tipo ?? "?"} · visual ${e?.carta ?? "glifo"}\n  Titular: ${p.titulo}\n  Frase: ${p.extracto}\n  Pie: ${p.texto.slice(0, 400)}`;
    })
    .join("\n");
  const previo = anteriores.length ? `\n\nYa publicado en los últimos 30 días:\n${anteriores.slice(0, 30).map((a) => `- ${a}`).join("\n")}` : "";
  const crudo = await generarTexto(`Publicaciones a calificar:\n${entrada}${previo}`, INSTRUCCION_REVISION, { effort: "low", maxTokens: 1200, nivel: "economico", idioma: "es" });
  const json = crudo.slice(crudo.indexOf("["), crudo.lastIndexOf("]") + 1);
  const datos = JSON.parse(json) as { fecha?: unknown; nota?: unknown; motivo?: unknown }[];
  if (!Array.isArray(datos)) throw new Error("revisión sin arreglo");
  const notas = new Map<string, { nota: number; motivo: string }>();
  for (const d of datos) {
    const nota = Math.round(Number(d.nota));
    if (typeof d.fecha === "string" && nota >= 1 && nota <= 5) notas.set(d.fecha, { nota, motivo: String(d.motivo ?? "").replace(/\s+/g, " ").trim().slice(0, 200) });
  }
  return notas;
}

/**
 * Califica la semana, reescribe una vez lo flojo y deja fuera lo que siga flojo. `reescribir` es el mismo redactor
 * de siempre con una indicación extra (qué le faltó a cada pieza).
 */
export async function filtrarCalidad(
  encargos: Encargo[],
  piezas: Redaccion[],
  anteriores: string[],
  reescribir: (encargos: Encargo[], indicacion: string) => Promise<Redaccion[]>,
): Promise<{ aceptadas: Revisada[]; descartadas: { fecha: string; motivo: string }[] }> {
  const sinNota = (p: Redaccion): Revisada => ({ ...p, calidad: null, calidad_motivo: null });
  if (!filtroActivo() || !piezas.length) return { aceptadas: piezas.map(sinNota), descartadas: [] };
  let notas: Map<string, { nota: number; motivo: string }>;
  try {
    notas = await calificar(piezas, encargos, anteriores);
  } catch (e) {
    console.error("[redes calidad] revisión fallida, la semana sale sin filtro:", e instanceof Error ? e.message : String(e));
    return { aceptadas: piezas.map(sinNota), descartadas: [] };
  }
  const aceptadas: Revisada[] = [];
  const flojas: Redaccion[] = [];
  for (const p of piezas) {
    const n = notas.get(p.fecha);
    // Sin nota para esa fecha: no se castiga un hueco de la revisión.
    if (!n || n.nota >= NOTA_MINIMA) aceptadas.push({ ...p, calidad: n?.nota ?? null, calidad_motivo: n?.motivo ?? null });
    else flojas.push(p);
  }
  if (!flojas.length) return { aceptadas, descartadas: [] };

  const descartadas: { fecha: string; motivo: string }[] = [];
  const indicacion = `Estas piezas se quedaron cortas y hay que escribirlas de nuevo, desde otro ángulo:\n${flojas.map((p) => `- ${p.fecha}: «${p.titulo}». Le faltó: ${notas.get(p.fecha)?.motivo || "un gancho propio y visual"}`).join("\n")}`;
  let segundas: Redaccion[] = [];
  let segundasNotas = new Map<string, { nota: number; motivo: string }>();
  try {
    segundas = await reescribir(encargos.filter((e) => flojas.some((p) => p.fecha === e.fecha)), indicacion);
    segundasNotas = segundas.length ? await calificar(segundas, encargos, anteriores) : segundasNotas;
  } catch (e) {
    console.error("[redes calidad] la reescritura falló:", e instanceof Error ? e.message : String(e));
  }
  for (const p of flojas) {
    const nueva = segundas.find((s) => s.fecha === p.fecha);
    const n = nueva ? segundasNotas.get(p.fecha) : undefined;
    if (nueva && n && n.nota >= NOTA_MINIMA) aceptadas.push({ ...nueva, calidad: n.nota, calidad_motivo: n.motivo });
    else descartadas.push({ fecha: p.fecha, motivo: n?.motivo || notas.get(p.fecha)?.motivo || "no pasó la revisión de calidad" });
  }
  return { aceptadas, descartadas };
}
