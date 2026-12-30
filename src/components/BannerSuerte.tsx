import Image from "next/image";
import Link from "next/link";
import { getIdioma } from "@/lib/i18n/servidor";
import { comprasVisibles } from "@/lib/plataforma";
import { momentoActual, precioSuerte, suerteEnPortada } from "@/lib/suerte/servidor";

/**
 * El huevo de Año Nuevo arriba del todo en la portada y en /inicio: los videos del 30 y del 31 mandan a miarcana.com, sin
 * dirección propia. Solo en español, con la lectura encendida y hasta SUERTE.portadaHasta.
 */
export async function BannerSuerte() {
  if ((await getIdioma()) !== "es" || !(await comprasVisibles()) || !(await suerteEnPortada())) return null;
  const momento = await momentoActual();
  const precio = await precioSuerte(momento);
  const antes = momento === "antes";
  return (
    <Link href="/suerte" className="tarjeta block overflow-hidden border-oro/60 text-left transition hover:border-oro sm:grid sm:grid-cols-[1.1fr_1fr]">
      <Image src="/portadas/suerte.webp" alt="" width={1280} height={720} priority className="h-44 w-full object-cover object-[45%_60%] sm:h-full" />
      <div className="space-y-3 p-5 [font-variant-numeric:lining-nums] sm:p-7">
        <h2 className="font-display text-3xl font-semibold leading-tight text-oro-suave">{antes ? "El 31 a las doce, un huevo cuenta tu 2027" : "¿Qué formó tu huevo de Año Nuevo?"}</h2>
        <p className="text-sm">
          {antes
            ? "Mira cómo prepararlo. El 1 de enero subes la foto de tu vaso y Sibila te lee el año."
            : "Sube la foto de tu vaso. La primera parte es gratis."}
          {precio && ` La lectura completa cuesta ${precio.texto}${momento === "oferta" && precio.antes ? ", solo hoy" : antes && precio.antes ? ", solo ese día" : ""}.`}
        </p>
        <span className="boton boton-primario w-full sm:w-auto">{antes ? "Ver cómo se hace" : "Leer mi vaso"}</span>
      </div>
    </Link>
  );
}
