import Image from "next/image";
import Link from "next/link";
import type { Idioma } from "@/lib/i18n/idiomas";
import type { ItemCatalogoTexto } from "@/lib/catalogo";
import { IconoCatalogo } from "./IconoCatalogo";
import { portadaDeClave } from "./PortadaProducto";

/** Idioma cuya selección le sirve a cada país (alguien en la India que lee en inglés ve igual lo indio). */
const IDIOMA_PAIS: Record<string, Idioma> = {
  IN: "hi", NP: "hi", ID: "id", MY: "id", TR: "tr",
  SA: "ar", AE: "ar", KW: "ar", QA: "ar", BH: "ar", OM: "ar", EG: "ar", MA: "ar", DZ: "ar", TN: "ar", JO: "ar", LB: "ar", IQ: "ar",
  FR: "fr", BE: "fr", SN: "fr", CI: "fr", BR: "pt", PT: "pt",
};

/** En español no hay productos «de otro mercado»: lo más elegido en Latinoamérica y España. */
const ELEGIDOS_ES = ["tarot", "huevo", "velas", "astral", "numerologia", "quiromancia", "cafe", "suenos"];

const TITULO: Record<Idioma, { titulo: string; enPais: string }> = {
  es: { titulo: "Para ti", enPais: "Lo más elegido en {pais}" },
  en: { titulo: "For you", enPais: "Most loved in {pais}" },
  pt: { titulo: "Para você", enPais: "O mais escolhido em {pais}" },
  fr: { titulo: "Pour toi", enPais: "Les favoris en {pais}" },
  tr: { titulo: "Senin için", enPais: "{pais} için en sevilenler" },
  ar: { titulo: "مختارات لك", enPais: "الأكثر اختيارًا في {pais}" },
  id: { titulo: "Untukmu", enPais: "Paling disukai di {pais}" },
  hi: { titulo: "आपके लिए", enPais: "{pais} में सबसे पसंदीदा" },
};

function nombrePais(pais: string, idioma: Idioma) {
  try {
    return new Intl.DisplayNames([idioma], { type: "region" }).of(pais) ?? null;
  } catch {
    return null;
  }
}

/**
 * Carrusel «Para ti»: lo propio del idioma y del país (con su portada ilustrada), antes del catálogo completo.
 * Desliza de lado en el celular; todo lo demás sigue abajo, en el catálogo.
 */
export function ParaTi({ idioma, pais, items }: { idioma: Idioma; pais: string | null; items: ItemCatalogoTexto[] }) {
  const delPais = pais ? IDIOMA_PAIS[pais.toUpperCase()] : undefined;
  const mercados = new Set<Idioma>([idioma, ...(delPais ? [delPais] : [])]);
  let elegidos = items.filter((i) => i.destacadoEn?.some((m) => mercados.has(m)));
  if (idioma === "es" && !delPais) elegidos = ELEGIDOS_ES.map((c) => items.find((i) => i.clave === c)).filter((i): i is ItemCatalogoTexto => Boolean(i));
  // Primero lo del país (en la India, lo indio aunque lea en inglés), luego lo del idioma; a igualdad, lo que tiene portada.
  const puntos = (i: ItemCatalogoTexto) => (delPais && i.destacadoEn?.includes(delPais) ? 4 : 0) + (i.destacadoEn?.includes(idioma) ? 2 : 0) + (portadaDeClave(i.clave) ? 1 : 0);
  elegidos = [...elegidos].sort((a, b) => puntos(b) - puntos(a)).slice(0, 10);
  if (elegidos.length < 3) return null;
  const t = TITULO[idioma];
  const paisVisible = delPais && pais ? nombrePais(pais.toUpperCase(), idioma) : null;
  return (
    <section aria-label={t.titulo}>
      <h2 className="font-display text-center text-3xl font-semibold text-oro-suave">{paisVisible ? t.enPais.replace("{pais}", paisVisible) : t.titulo}</h2>
      <div className="-mx-4 mt-6 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-3 [scrollbar-width:thin]">
        {elegidos.map((i) => {
          const portada = portadaDeClave(i.clave);
          return (
            <Link key={i.clave} href={i.href} className="tarjeta tarjeta-modulo group w-64 shrink-0 snap-start overflow-hidden sm:w-72">
              <div className="relative aspect-[16/9] bg-gradient-to-br from-violeta/40 to-noche">
                {portada ? (
                  <Image src={portada} alt="" fill sizes="288px" className="object-cover transition duration-500 group-hover:scale-105" />
                ) : (
                  <span className="absolute inset-0 flex items-center justify-center">
                    <IconoCatalogo clave={i.clave} className="h-12 w-12 text-oro-suave" />
                  </span>
                )}
              </div>
              <div className="p-4">
                <p className="flex items-baseline justify-between gap-2">
                  <span className="font-display text-xl font-semibold">{i.nombre}</span>
                  <span className="shrink-0 text-xs text-texto-suave">{i.costoTexto}</span>
                </p>
                <p className="mt-1 line-clamp-2 text-sm text-texto-suave">{i.descripcion}</p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
