import "server-only";

/**
 * Reglas aprendidas para las publicaciones automáticas, por idioma. Las calcula la app de crecimiento con las cifras
 * de cada red (qué ganchos, temas y formatos rinden más en español, árabe, hindi y turco) y las expone en JSON:
 *
 *   { "actualizado": "2026-12-12", "general": ["…"], "es": ["…"], "ar": ["…"], "hi": ["…"], "tr": ["…"] }
 *
 * REDES_REGLAS_URL es la dirección de ese JSON y REDES_REGLAS_CLAVE la clave que se manda en la cabecera
 * `x-clave`. Sin REDES_REGLAS_URL no se lee nada y todo sale como antes. Si la lectura falla o tarda más de
 * 4 segundos, también: las reglas ayudan a redactar, nunca detienen una publicación.
 */
type Reglas = Partial<Record<string, string[]>> & { actualizado?: string };

const HORA = 3_600_000;
let guardadas: { reglas: Reglas; hasta: number } | null = null;

async function leer(): Promise<Reglas> {
  const url = (process.env.REDES_REGLAS_URL ?? "").trim();
  if (!url) return {};
  if (guardadas && guardadas.hasta > Date.now()) return guardadas.reglas;
  try {
    const res = await fetch(url, {
      headers: { "x-clave": (process.env.REDES_REGLAS_CLAVE ?? "").trim() },
      cache: "no-store",
      signal: AbortSignal.timeout(4_000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const datos = (await res.json()) as unknown;
    const reglas: Reglas = {};
    if (datos && typeof datos === "object") {
      for (const [clave, valor] of Object.entries(datos as Record<string, unknown>)) {
        // Solo listas de frases cortas: nada de enlaces ni bloques largos que se cuelen en las instrucciones.
        if (Array.isArray(valor)) {
          reglas[clave] = valor
            .filter((v): v is string => typeof v === "string")
            .map((v) => v.replace(/\s+/g, " ").trim().slice(0, 220))
            .filter((v) => v && !/https?:\/\/|www\./i.test(v))
            .slice(0, 8);
        }
      }
    }
    guardadas = { reglas, hasta: Date.now() + HORA };
    return reglas;
  } catch (e) {
    console.error("[redes reglas]", e instanceof Error ? e.message : String(e));
    guardadas = { reglas: {}, hasta: Date.now() + HORA / 4 };
    return {};
  }
}

/** Bloque de texto con las reglas generales y las del idioma, listo para sumar al encargo. Vacío si no hay. */
export async function reglasPara(idioma: string): Promise<string> {
  const r = await leer();
  const lineas = [...(r.general ?? []), ...(r[idioma] ?? [])];
  if (!lineas.length) return "";
  return `Lo que mejor ha funcionado con este público (aplícalo sin copiar frases):\n${lineas.map((l) => `- ${l}`).join("\n")}`;
}
