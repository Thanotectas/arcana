import "server-only";
import { createHmac } from "node:crypto";
import { unstable_cache } from "next/cache";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { huellaDe } from "@/lib/chat-visitas";
import { generarTexto } from "@/lib/ia";
import { calcularPersona, type PersonaAbjad } from "./calculo";
import { TRADICION_ABJAD, resumenAbjad } from "./prompt";
import { MERCADOS_NOMBRE, type MercadoNombre } from "./libre-textos";

/**
 * Lectura del nombre sin cuenta (/abjad para quien no ha entrado). El número, la raíz y los textos fijos se calculan en
 * el navegador y no cuestan nada. Lo único que gasta es el mensaje corto de Sibila, y tiene dos topes al día: uno por
 * visitante y uno para todo el sitio. Al llegar a un tope la persona sigue viendo su resultado, solo que sin ese mensaje.
 */
export const LIMITE_NOMBRE = { porVisitanteDia: 3, totalDia: 300 } as const;

/**
 * Interruptor: fila de `ajustes` con lo encendido: los mercados («ar», «ar,es») y «mensaje» si además Sibila escribe su
 * mensaje corto, que es lo único que gasta. Sin la fila, la página pide la cuenta como siempre.
 */
export const AJUSTE_NOMBRE = "nombre_libre";

/** En las vistas previas se ve encendido en los dos mercados, y nada se escribe en la base real. */
const esProduccion = () => process.env.VERCEL_ENV === "production";

export async function estadoNombreLibre(): Promise<{ mercados: MercadoNombre[]; mensaje: boolean }> {
  if (!esProduccion()) return { mercados: [...MERCADOS_NOMBRE], mensaje: true };
  const { data, error } = await getSupabaseAdmin().from("ajustes").select("valor").eq("clave", AJUSTE_NOMBRE).maybeSingle();
  if (error) console.error("[nombre libre]", error.message);
  const valores = (data?.valor ?? "").split(",");
  return { mercados: MERCADOS_NOMBRE.filter((m) => valores.includes(m)), mensaje: valores.includes("mensaje") };
}

export async function mercadosNombreLibre() {
  return (await estadoNombreLibre()).mercados;
}

export const EVENTOS_NOMBRE = ["visita", "resultado", "compartido", "cuenta"] as const;
export type EventoNombre = (typeof EVENTOS_NOMBRE)[number];

export interface DatosEvento {
  idioma: MercadoNombre;
  origen?: string | null;
  pais?: string | null;
}

/** Suma un paso del recorrido. No guarda el nombre ni nada que identifique a la persona. */
export async function anotarNombre(evento: EventoNombre, d: DatosEvento, huella: string | null = null) {
  if (!esProduccion()) {
    console.log("[nombre libre] paso", evento, d.idioma, d.origen ?? "", d.pais ?? "");
    return;
  }
  const { error } = await getSupabaseAdmin().from("nombre_libre").insert({ evento, idioma: d.idioma, origen: d.origen ?? null, pais: d.pais ?? null, huella });
  // 23505: la cuenta ya estaba contada.
  if (error && error.code !== "23505") console.error("[nombre libre]", error.message);
}

/** Una cuenta se cuenta una sola vez: la huella sale del id, sin guardarlo. */
export function huellaCuenta(usuarioId: string) {
  return createHmac("sha256", process.env.CORREO_SECRETO ?? process.env.SUPABASE_SERVICE_ROLE_KEY ?? "arcana").update(`cuenta:${usuarioId}`).digest("hex").slice(0, 40);
}

const pruebas = new Map<string, number>();

/**
 * ¿Puede pedir otro mensaje de Sibila? Si puede, lo anota de una vez. Sin la tabla (migración sin aplicar) o si la base
 * falla, la respuesta es no: mejor el texto fijo que un gasto sin tope.
 */
export async function pedirPermiso(ip: string, agente: string, d: DatosEvento): Promise<boolean> {
  const dia = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Bogota" }).format(new Date());
  const huella = huellaDe(`nombre:${dia}:${ip}:${agente}`);
  if (!esProduccion()) {
    const van = pruebas.get(huella) ?? 0;
    if (van >= LIMITE_NOMBRE.porVisitanteDia) return false;
    pruebas.set(huella, van + 1);
    return true;
  }
  const admin = getSupabaseAdmin();
  const desde = `${dia}T05:00:00.000Z`; // medianoche de Bogotá
  const [suyos, todos] = await Promise.all([
    admin.from("nombre_libre").select("id", { count: "exact", head: true }).eq("evento", "mensaje").eq("huella", huella).gte("creado_en", desde),
    admin.from("nombre_libre").select("id", { count: "exact", head: true }).eq("evento", "mensaje").gte("creado_en", desde),
  ]);
  if (suyos.error || todos.error || suyos.count === null || todos.count === null) {
    console.error("[nombre libre] sin tope, no se usa la IA:", (suyos.error ?? todos.error)?.message);
    return false;
  }
  if (suyos.count >= LIMITE_NOMBRE.porVisitanteDia || todos.count >= LIMITE_NOMBRE.totalDia) return false;
  const { error } = await admin.from("nombre_libre").insert({ evento: "mensaje", idioma: d.idioma, origen: d.origen ?? null, pais: d.pais ?? null, huella });
  if (error) console.error("[nombre libre] tope:", error.message);
  return !error;
}

/** El nombre calculado en el servidor, o null si no hay letras que contar o es demasiado largo para ser un nombre. */
export function personaDe(nombre: unknown, escritura: unknown, idioma: MercadoNombre): PersonaAbjad | null {
  const p = calcularPersona(String(nombre ?? "").trim().slice(0, 40), String(escritura ?? "").slice(0, 40), idioma);
  return p.total > 0 && p.letras.length <= 24 ? p : null;
}

function limpiarMensaje(texto: string) {
  return texto
    .replace(/^#+\s.*$/gm, " ")
    .replace(/[*_`#>]/g, "")
    .replace(/\s*[—–]\s*/g, ", ")
    .replace(/\s+/g, " ")
    .trim();
}

/** El mensaje corto de Sibila. El mismo nombre en el mismo idioma se reutiliza un mes: no se vuelve a pagar. */
export const mensajeDeSibila = unstable_cache(
  async (nombre: string, escritura: string, idioma: MercadoNombre): Promise<string> => {
    const persona = calcularPersona(nombre, escritura, idioma);
    const primera = persona.letras[0];
    const texto = await generarTexto(
      `Alguien acaba de descubrir el número de su nombre y ya lo tiene en pantalla, con su raíz y la letra que lo abre. Escríbele un mensaje corto, como si le hablaras al oído.\n\n${resumenAbjad({ persona, madre: null, conMadre: null })}\nLetra inicial: ${primera.escrita}\n\n` +
        "Tres frases, entre 40 y 60 palabras en total, en un solo párrafo, sin título, sin listas y sin Markdown. " +
        "Empieza por su nombre. Primera frase: un rasgo reconocible que nace de cómo se mezclan sus elementos (el que domina y el que falta), dicho con una escena cotidiana y no con adjetivos. " +
        "Segunda: lo que la gente suele no ver de esa persona. Tercera: un gesto concreto y pequeño para hoy. " +
        "No repitas el número ni la raíz, no expliques el cálculo, no hagas preguntas, no hables de créditos ni de cuentas. " +
        "No sabes si es hombre o mujer: evita las palabras que lo den por hecho siempre que el idioma lo permita. " +
        "Si lo escrito no parece un nombre de persona, habla solo de las letras, con respeto, sin repetir la palabra.",
      TRADICION_ABJAD,
      { idioma, nivel: "economico", razonar: true, effort: "low", maxTokens: 400, funcion: "nombre sin cuenta" },
    );
    const limpio = limpiarMensaje(texto);
    if (limpio.length < 40 || limpio.length > 700) throw new Error(`[nombre libre] mensaje fuera de medida (${limpio.length})`);
    return limpio;
  },
  ["nombre-libre-1"],
  { revalidate: 60 * 60 * 24 * 30 },
);
