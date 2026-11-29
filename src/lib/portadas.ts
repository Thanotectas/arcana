/** Portada de cada producto del catálogo, por su clave (la clave del catálogo no siempre coincide con la de la página). */
const PORTADA_DE_CLAVE: Record<string, string> = {
  kundli: "kundli", milan: "kundli-milan", weton: "weton", jodoh: "weton-jodoh", iskambil: "iskambil", marsella: "marsella",
  geomancia: "geomancia", abjad: "abjad", yildizname: "yildizname", nombres: "nombres", ascendente: "ascendente", siono: "si-o-no",
  angeles: "numeros-angelicales", ank: "ank-jyotish", manglik: "manglik", sadesati: "sade-sati", rashifal: "rashifal", firasa: "firasa", biorritmo: "biorritmo",
  suenos: "suenos", cafe: "cafe", quiromancia: "quiromancia", numerologia: "numerologia", astral: "carta-astral",
  huevo: "huevo", velas: "velas", tarot: "tarot",
  lenormand: "lenormand", baraja: "baraja-espanola", tabaco: "tabaco", chocolate: "chocolate", iching: "iching",
  runas: "runas", pendulo: "pendulo",
  luna: "luna", horoscopo: "horoscopo", hoy: "hoy", piedras: "piedras", rituales: "rituales",
  maya: "calendario-maya", akashicos: "registros-akashicos", vidas: "vidas-pasadas", revolucion: "revolucion-solar",
  cruce: "cruce", compatibilidad: "compatibilidad", aura: "aura", chino: "calendario-chino", sinastria: "sinastria",
};

export function portadaDeClave(clave: string) {
  const archivo = PORTADA_DE_CLAVE[clave];
  return archivo ? `/portadas/${archivo}.webp` : null;
}
