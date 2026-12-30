import "server-only";
import { randomInt } from "node:crypto";
import { unstable_cache } from "next/cache";
import { cache } from "react";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import type { Json, MitadesRow } from "@/types/database";
import { enPrueba } from "./interruptor";
import { CODIGO, type Lado, type Mitad, type Par } from "./tipos";

/** Pares que una persona puede crear en un día, y mensajes de Sibila gratis por cuenta en 30 días. */
export const TOPE_PARES_DIA = 15;
export const MENSAJES_GRATIS = 3;
/** Si una escritura se quedó a medias, a los 3 minutos otra persona puede pedirla de nuevo. */
const ESPERA_MENSAJE_MS = 3 * 60_000;

const LETRAS = "abcdefghjkmnpqrstuvwxyz23456789"; // sin 0, o, 1, l, i
export const nuevoCodigo = () => Array.from({ length: 10 }, () => LETRAS[randomInt(LETRAS.length)]).join("");

export type ParNuevo = Pick<Par, "codigo" | "idioma" | "relacion" | "a" | "personaA" | "usuarioA"> & { desde: string | null; pais: string | null };

// ───────────── Vista previa: la caché de datos de Next, sin tocar la base ─────────────
// Cada dato se escribe una sola vez con su propia clave, así que una caché basta. Leer lo que no existe lanza, y lo que
// lanza no se guarda.
class NoEsta extends Error {}
async function dar<T>(clave: string, valor?: T): Promise<T> {
  if (valor === undefined) throw new NoEsta(clave);
  return valor;
}
async function anotado<T>(clave: string, valor?: T): Promise<T | null> {
  try {
    // «bind»: Next usa el texto de la función como parte de la clave, y al compilar ese texto cambia de una página a otra.
    // El de una función atada es siempre el mismo, así que todas leen el mismo dato.
    return await unstable_cache(dar.bind(null, clave, valor) as () => Promise<T>, ["mitades-prueba", clave], { revalidate: 60 * 60 * 24 * 14 })();
  } catch (e) {
    if (e instanceof NoEsta || (e as Error)?.message === clave) return null;
    throw e;
  }
}
type MitadB = Pick<Par, "personaB" | "usuarioB"> & { b: Mitad };
async function parPrueba(codigo: string): Promise<Par | null> {
  if (await anotado(`x:${codigo}`)) return null;
  const base = await anotado<Omit<Par, "b" | "personaB" | "usuarioB" | "mensaje">>(`a:${codigo}`);
  if (!base) return null;
  const [b, mensaje] = await Promise.all([anotado<MitadB>(`b:${codigo}`), anotado<string>(`m:${codigo}`)]);
  return { ...base, b: b?.b ?? null, personaB: b?.personaB ?? null, usuarioB: b?.usuarioB ?? null, mensaje };
}

// ───────────── La base ─────────────
const dePar = (f: MitadesRow): Par => ({
  codigo: f.codigo,
  idioma: f.idioma as Par["idioma"],
  relacion: f.relacion as Par["relacion"],
  a: f.a as unknown as Mitad,
  b: (f.b as unknown as Mitad | null) ?? null,
  personaA: f.persona_a,
  personaB: f.persona_b,
  usuarioA: f.usuario_a,
  usuarioB: f.usuario_b,
  mensaje: f.mensaje,
});
const tabla = () => getSupabaseAdmin().from("mitades");

export const leerPar = cache(async (codigo: string): Promise<Par | null> => {
  if (!CODIGO.test(codigo)) return null;
  if (enPrueba()) return parPrueba(codigo);
  const { data, error } = await tabla().select("*").eq("codigo", codigo).maybeSingle();
  if (error) throw new Error(`[mitades] ${error.message}`);
  return data ? dePar(data) : null;
});

/** Devuelve false si esa persona ya creó demasiados hoy. */
export async function crearPar(p: ParNuevo): Promise<boolean> {
  if (enPrueba()) {
    await anotado(`a:${p.codigo}`, { codigo: p.codigo, idioma: p.idioma, relacion: p.relacion, a: p.a, personaA: p.personaA, usuarioA: p.usuarioA });
    return true;
  }
  const { count, error: e1 } = await tabla().select("codigo", { count: "exact", head: true }).eq("persona_a", p.personaA).gte("creado_en", new Date(Date.now() - 86_400_000).toISOString());
  if (e1) throw new Error(`[mitades] ${e1.message}`);
  if ((count ?? 0) >= TOPE_PARES_DIA) return false;
  const { error } = await tabla().insert({ codigo: p.codigo, idioma: p.idioma, relacion: p.relacion, a: p.a as unknown as Json, persona_a: p.personaA, usuario_a: p.usuarioA, desde: p.desde, pais: p.pais });
  if (error) throw new Error(`[mitades] ${error.message}`);
  return true;
}

/** Guarda la segunda mitad. Si otra persona se adelantó, no cambia nada y devuelve false. */
export async function completarPar(codigo: string, b: Mitad, personaB: string, usuarioB: string | null): Promise<boolean> {
  if (enPrueba()) {
    const guardado = await anotado<MitadB>(`b:${codigo}`, { b, personaB, usuarioB });
    return guardado?.personaB === personaB;
  }
  const ahora = new Date().toISOString();
  const { data, error } = await tabla()
    .update({ b: b as unknown as Json, persona_b: personaB, usuario_b: usuarioB, completado_en: ahora })
    .eq("codigo", codigo)
    .is("b", null)
    .neq("persona_a", personaB)
    .select("codigo");
  if (error) throw new Error(`[mitades] ${error.message}`);
  return Boolean(data?.length);
}

/** Solo la primera vez cuenta. */
export async function marcarPar(codigo: string, paso: "compartido_en" | "abierto_en") {
  if (enPrueba()) return;
  const ahora = new Date().toISOString();
  const { error } = await tabla().update(paso === "compartido_en" ? { compartido_en: ahora } : { abierto_en: ahora }).eq("codigo", codigo).is(paso, null);
  if (error) console.error("[mitades]", error.message);
}

/** Quien abrió su mitad sin cuenta y después la creó: el par queda en su cuenta y así se mide cuántas cuentas trae. */
export async function vincularCuenta(par: Par, lado: Lado, usuario: string) {
  if (enPrueba() || (lado === "a" ? par.usuarioA : par.usuarioB)) return;
  const { error } = await tabla().update(lado === "a" ? { usuario_a: usuario } : { usuario_b: usuario }).eq("codigo", par.codigo).is(lado === "a" ? "usuario_a" : "usuario_b", null);
  if (error) console.error("[mitades]", error.message);
}

export async function borrarPar(codigo: string) {
  if (enPrueba()) return void (await anotado(`x:${codigo}`, true));
  const { error } = await tabla().delete().eq("codigo", codigo);
  if (error) throw new Error(`[mitades] ${error.message}`);
}

/** Reserva la escritura del mensaje de Sibila para que no se pague dos veces por el mismo par. */
export async function reservarMensaje(codigo: string, usuario: string): Promise<"listo" | "ocupado" | "tope"> {
  if (enPrueba()) return "listo";
  const hace30 = new Date(Date.now() - 30 * 86_400_000).toISOString();
  const { count, error: e1 } = await tabla().select("codigo", { count: "exact", head: true }).eq("mensaje_por", usuario).gte("mensaje_desde", hace30).neq("codigo", codigo);
  if (e1) throw new Error(`[mitades] ${e1.message}`);
  if ((count ?? 0) >= MENSAJES_GRATIS) return "tope";
  const vencido = new Date(Date.now() - ESPERA_MENSAJE_MS).toISOString();
  const { data, error } = await tabla()
    .update({ mensaje_desde: new Date().toISOString(), mensaje_por: usuario })
    .eq("codigo", codigo)
    .is("mensaje", null)
    .not("b", "is", null)
    .or(`mensaje_desde.is.null,mensaje_desde.lt."${vencido}"`)
    .select("codigo");
  if (error) throw new Error(`[mitades] ${error.message}`);
  return data?.length ? "listo" : "ocupado";
}

/** Guarda el mensaje; sin texto, suelta la reserva para que se pueda pedir otra vez. */
export async function guardarMensaje(codigo: string, texto: string | null) {
  if (enPrueba()) {
    if (texto) await anotado(`m:${codigo}`, texto);
    return;
  }
  const { error } = await tabla().update(texto ? { mensaje: texto, mensaje_en: new Date().toISOString() } : { mensaje_desde: null, mensaje_por: null }).eq("codigo", codigo);
  if (error) console.error("[mitades]", error.message);
}
