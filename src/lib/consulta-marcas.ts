/**
 * A veces el modelo escribe las marcas del chat sin las comillas angulares («ELEGIR:3» sale como ELEGIR:3, o con
 * espacios o en mayúsculas). Esto las deja siempre en su forma canónica para que la app las reconozca.
 */
const MARCA_SUELTA = /(?:«[ \t]*)?\b(CARTA|PRODUCTO|ELEGIR|FOTO)[ \t]*:[ \t]*([A-Za-z0-9-]{1,30})(?:[ \t]*»)?/g;

export function normalizarMarcas(texto: string) {
  return texto.replace(MARCA_SUELTA, (_, tipo: string, valor: string) => `«${tipo}:${valor.toLowerCase()}»`);
}
