import Image from "next/image";

/**
 * Portada ilustrada de cada producto (public/portadas/<archivo>.webp, 16:9). Solo se muestra la que ya existe:
 * al agregar una imagen nueva, se suma aquí su clave.
 */
const PORTADAS: Record<string, string> = {
  kundli: "kundli",
  "kundli-milan": "kundli-milan",
  weton: "weton",
  "weton-jodoh": "weton-jodoh",
  iskambil: "iskambil",
  marsella: "marsella",
  geomancia: "geomancia",
  abjad: "abjad",
  yildizname: "yildizname",
  nombres: "nombres",
  ascendente: "ascendente",
  "si-o-no": "si-o-no",
  "numeros-angelicales": "numeros-angelicales",
  "ank-jyotish": "ank-jyotish",
  manglik: "manglik",
  "sade-sati": "sade-sati",
  rashifal: "rashifal",
  firasa: "firasa",
  biorritmo: "biorritmo",
  suenos: "suenos",
  cafe: "cafe",
  quiromancia: "quiromancia",
  numerologia: "numerologia",
  "carta-astral": "carta-astral",
  huevo: "huevo",
  velas: "velas",
  tarot: "tarot",
};

export function PortadaProducto({ clave, prioridad = true }: { clave: string; prioridad?: boolean }) {
  const archivo = PORTADAS[clave];
  if (!archivo) return null;
  return (
    <div className="relative -mx-4 aspect-[16/9] overflow-hidden sm:mx-0 sm:rounded-3xl sm:border sm:border-oro/20 sm:shadow-[0_30px_80px_rgba(0,0,0,0.45)]">
      <Image src={`/portadas/${archivo}.webp`} alt="" fill priority={prioridad} sizes="(max-width: 768px) 100vw, 672px" className="aparecer object-cover" />
      {/* Fundido hacia el fondo de la página para que el título de abajo entre suave. */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-noche to-transparent" aria-hidden />
    </div>
  );
}

export function tienePortada(clave: string) {
  return Boolean(PORTADAS[clave]);
}

/** Portada de cada producto del catálogo, por su clave (la clave del catálogo no siempre coincide con la de la página). */
const PORTADA_DE_CLAVE: Record<string, string> = {
  kundli: "kundli", milan: "kundli-milan", weton: "weton", jodoh: "weton-jodoh", iskambil: "iskambil", marsella: "marsella",
  geomancia: "geomancia", abjad: "abjad", yildizname: "yildizname", nombres: "nombres", ascendente: "ascendente", siono: "si-o-no",
  angeles: "numeros-angelicales", ank: "ank-jyotish", manglik: "manglik", sadesati: "sade-sati", rashifal: "rashifal", firasa: "firasa", biorritmo: "biorritmo",
  suenos: "suenos", cafe: "cafe", quiromancia: "quiromancia", numerologia: "numerologia", astral: "carta-astral",
  huevo: "huevo", velas: "velas", tarot: "tarot",
};

export function portadaDeClave(clave: string) {
  const archivo = PORTADA_DE_CLAVE[clave];
  return archivo ? `/portadas/${archivo}.webp` : null;
}
