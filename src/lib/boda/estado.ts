import "server-only";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { IDIOMAS_BODA, idiomaBoda, type IdiomaBoda } from "./textos";

/**
 * Prueba de matrimonio para la India. Interruptor: fila `boda_india` de `ajustes` con lo encendido, por página e idioma
 * («gunas_hi,gunas_en,boda_hi»). Sin la fila todo está apagado: /gunas lleva a /kundli-milan y /vivah-yog a /kundli.
 */
export const AJUSTE_BODA = "boda_india";
export const PAGINAS_BODA = ["gunas", "boda"] as const;
export type PaginaBoda = (typeof PAGINAS_BODA)[number];
export type ClaveBoda = `${PaginaBoda}_${IdiomaBoda}`;
export const CLAVES_BODA: ClaveBoda[] = PAGINAS_BODA.flatMap((p) => IDIOMAS_BODA.map((i) => `${p}_${i}` as const));

/** En las vistas previas se ve todo encendido, y nada se escribe en la base real. */
const esProduccion = () => process.env.VERCEL_ENV === "production";

export async function encendidoBoda(): Promise<ClaveBoda[]> {
  if (!esProduccion()) return CLAVES_BODA;
  const { data, error } = await getSupabaseAdmin().from("ajustes").select("valor").eq("clave", AJUSTE_BODA).maybeSingle();
  if (error) console.error("[boda]", error.message);
  const valores = (data?.valor ?? "").split(",");
  return CLAVES_BODA.filter((c) => valores.includes(c));
}

/** El idioma de la página si está encendida en él; si no, null. */
export async function paginaEncendida(pagina: PaginaBoda, idioma: string): Promise<IdiomaBoda | null> {
  const i = idiomaBoda(idioma);
  return i && (await encendidoBoda()).includes(`${pagina}_${i}`) ? i : null;
}

export const EVENTOS_BODA = ["visita", "resultado", "compartido", "siguiente"] as const;
export type EventoBoda = (typeof EVENTOS_BODA)[number];

/** Suma un paso del recorrido. No guarda nombres, fechas ni nada que identifique a la persona. */
export async function anotarBoda(evento: EventoBoda, d: { pagina: PaginaBoda; idioma: IdiomaBoda; origen?: string | null; pais?: string | null }) {
  if (!esProduccion()) {
    console.log("[boda] paso", evento, d.pagina, d.idioma, d.origen ?? "", d.pais ?? "");
    return;
  }
  const { error } = await getSupabaseAdmin().from("boda_pasos").insert({ evento, pagina: d.pagina, idioma: d.idioma, origen: d.origen ?? null, pais: d.pais ?? null });
  if (error) console.error("[boda]", error.message);
}
