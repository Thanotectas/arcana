import type { Metadata } from "next";
import { PortadaProducto } from "@/components/PortadaProducto";
import { alternativas } from "@/lib/i18n/rutas";
import { getIdioma } from "@/lib/i18n/servidor";
import { TEXTOS_HERRAMIENTAS_VEDICAS } from "@/lib/vedica/herramientas-textos";
import { TEXTOS_ASCENDENTE } from "@/lib/herramientas/ascendente-textos";
import { textosVedica } from "@/lib/vedica/textos";
import { CalculadoraVedicaGratis } from "@/components/herramientas/CalculadoraVedicaGratis";
import { ComoFunciona, CtaHerramienta } from "@/components/herramientas/CtaHerramienta";

export async function generateMetadata(): Promise<Metadata> {
  const idioma = await getIdioma();
  const t = TEXTOS_HERRAMIENTAS_VEDICAS[idioma].sadesati;
  return {
    title: t.meta.titulo,
    description: t.meta.descripcion,
    alternates: alternativas("/sade-sati", idioma),
    openGraph: { title: t.meta.titulo, description: t.meta.descripcion, type: "website", siteName: "Arcana" },
  };
}

/** Sade Sati gratis: si Shani transita las casas 12, 1 y 2 desde la Luna (o la 4 y la 8), sus fases y las de toda la vida. */
export default async function PaginaSadeSati() {
  const idioma = await getIdioma();
  const textos = TEXTOS_HERRAMIENTAS_VEDICAS[idioma];
  const t = textos.sadesati;
  const v = textosVedica(idioma);
  return (
    <div className="mx-auto max-w-3xl space-y-10">
      <PortadaProducto clave="sade-sati" />
      <header className="text-center">
        <p className="text-sm uppercase tracking-[0.3em] text-violeta-suave">{t.seccion}</p>
        <h1 className="font-display text-4xl font-semibold sm:text-5xl">{t.titulo}</h1>
        <p className="mx-auto mt-3 max-w-2xl text-texto-suave">{t.intro}</p>
      </header>
      <div className="tarjeta p-5 sm:p-6">
        <CalculadoraVedicaGratis idioma={idioma} tipo="sadesati" formulario={TEXTOS_ASCENDENTE[idioma].formulario} textos={textos} vista={v.vista} rashis={v.nombres.rashis} nakshatras={v.nombres.nakshatras} />
      </div>
      <ComoFunciona titulo={t.comoFunciona.titulo} parrafos={t.comoFunciona.parrafos} />
      <CtaHerramienta titulo={t.cta.titulo} texto={t.cta.texto} enlaces={[{ href: "/kundli", texto: t.cta.boton }, { href: "/manglik", texto: t.cta.boton2 }]} />
    </div>
  );
}
