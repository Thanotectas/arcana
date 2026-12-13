/**
 * A veces el modelo escribe las marcas del chat sin las comillas angulares («ELEGIR:3» sale como ELEGIR:3, o con
 * espacios o en mayúsculas). Esto las deja siempre en su forma canónica para que la app las reconozca.
 */
const MARCA_SUELTA = /(?:«[ \t]*)?\b(CARTA|PRODUCTO|ELEGIR|FOTO|RUNA|LENORMAND|ESPANOLA|GRAFICO)[ \t]*:[ \t]*([A-Za-z0-9-]{1,30})(?:[ \t]*»)?/g;

export function normalizarMarcas(texto: string) {
  return texto.replace(MARCA_SUELTA, (_, tipo: string, valor: string) => `«${tipo}:${valor.toLowerCase()}»`);
}

/** Indicaciones de tono para la voz ([softly], [whispers]…): suenan, pero no se muestran en el chat. */
const ETIQUETA_VOZ = /\[(?:softly|warmly|whispers|whispering|laughs softly|laughs|sighs|pause|gently|smiles)\]\s?/gi;

export function sinEtiquetasVoz(texto: string) {
  // También la que está a medio llegar al final del texto que se transmite.
  return texto.replace(ETIQUETA_VOZ, "").replace(/\[[a-z ]{0,14}$/i, "");
}

/** Sistemas para sacar piezas en la consulta (además del tarot): runas, Lenormand y baraja española. */
export type SistemaPiezas = "tarot" | "runas" | "lenormand" | "baraja";

/** Reverso de cada sistema para elegir boca abajo (las runas son piedras). */
export function dorsoDe(sistema: SistemaPiezas, i = 0) {
  if (sistema === "runas") return `/runas/piedra-${(i % 9) + 1}.webp`;
  if (sistema === "lenormand") return "/cartas/lenormand/dorso.webp";
  if (sistema === "baraja") return "/cartas/espanola/dorso.webp";
  return "/cartas/arcana/dorso.webp";
}

/** Imagen de una pieza mostrada en el chat con su marca («RUNA:fehu», «LENORMAND:l12», «ESPANOLA:oros-1»). */
export function imagenDeMarca(tipo: string, id: string) {
  if (tipo === "RUNA") return `/runas/${id}.webp`;
  if (tipo === "LENORMAND") return `/cartas/lenormand/${id}.webp`;
  if (tipo === "ESPANOLA") return `/cartas/espanola/${id}.webp`;
  return null;
}
