import "server-only";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Idioma } from "@/lib/i18n/idiomas";

/**
 * La biblioteca de Sibila: manuales propios de Arcana, uno por práctica, que
 * se le pasan antes de cada lectura de ese tema (en un bloque del sistema que
 * queda en caché) para que lea con la misma tradición cada vez y no improvise.
 * Los manuales son Markdown en esta carpeta; para agregar uno, se crea el
 * archivo y se suma su nombre a TEMAS_MANUAL.
 *
 * Manuales por cultura (14 dic 2026): complementan al general cuando la persona escribe en turco, árabe o hindi
 * (kahve falı, قراءة الفنجان, हस्तरेखा, ज्योतिष). Se suman con manualPara(tema, idioma).
 */
export const TEMAS_MANUAL = ["huevo", "velas", "taza", "mano", "tabaco"] as const;
export type TemaManual = (typeof TEMAS_MANUAL)[number];

/** Archivos de los manuales por cultura. */
const MANUALES_CULTURA = ["taza-tr", "fincan-ar", "mano-hi", "jyotish-hi"] as const;
type ManualCultura = (typeof MANUALES_CULTURA)[number];

/** Qué manual de cultura acompaña a cada práctica en cada idioma. */
const CULTURA: Partial<Record<Idioma, Partial<Record<TemaManual, ManualCultura>>>> = {
  tr: { taza: "taza-tr" },
  ar: { taza: "fincan-ar" },
  hi: { mano: "mano-hi" },
};

const cache = new Map<string, string>();

function leer(nombre: string): string {
  const guardado = cache.get(nombre);
  if (guardado !== undefined) return guardado;
  let texto = "";
  try {
    texto = readFileSync(join(process.cwd(), "src/lib/conocimiento", `${nombre}.md`), "utf8").trim();
  } catch (e) {
    console.error(`[conocimiento] no se pudo leer ${nombre}.md:`, e instanceof Error ? e.message : e);
  }
  cache.set(nombre, texto);
  return texto;
}

/** El manual del tema, o una cadena vacía si no se puede leer (la lectura sigue sin él). */
export function manual(tema: TemaManual): string {
  return leer(tema);
}

/** El manual del tema y, si la persona escribe en turco, árabe o hindi, el de su tradición. */
export function manualPara(tema: TemaManual, idioma: Idioma | "auto" | null | undefined): string {
  const cultura = idioma && idioma !== "auto" ? CULTURA[idioma]?.[tema] : undefined;
  return [leer(tema), cultura ? leer(cultura) : ""].filter(Boolean).join("\n\n");
}

/** Todos los manuales de práctica y los de la tradición del idioma (para las fotos de redes, que no saben el tema). */
export function manualesPara(idioma: Idioma | "auto" | null | undefined): string {
  return TEMAS_MANUAL.map((t) => manualPara(t, idioma)).join("\n\n");
}

/** El huevo de Año Nuevo leído como la suerte del año (/suerte). Va aparte de TEMAS_MANUAL: solo lo usa esa lectura, y no se mezcla con el de las limpias. */
export function manualSuerte(): string {
  return leer("suerte");
}

/** El manual de astrología védica, para quien escribe o consulta en hindi. */
export function manualJyotish(): string {
  return leer("jyotish-hi");
}
