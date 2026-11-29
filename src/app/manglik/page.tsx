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
  const t = TEXTOS_HERRAMIENTAS_VEDICAS[idioma].manglik;
  return {
    title: t.meta.titulo,
    description: t.meta.descripcion,
    alternates: alternativas("/manglik", idioma),
    openGraph: { title: t.meta.titulo, description: t.meta.descripcion, type: "website", siteName: "Arcana" },
  };
}

/** ¿Soy Manglik? Calculadora gratis de Manglik dosha (Mangal desde el Lagna y desde la Luna). */
export default async function PaginaManglik() {
  const idioma = await getIdioma();
  const textos = TEXTOS_HERRAMIENTAS_VEDICAS[idioma];
  const t = textos.manglik;
  const v = textosVedica(idioma);
  return (
    <div className="mx-auto max-w-3xl space-y-10">
      <PortadaProducto clave="manglik" />
      <header className="text-center">
        <p className="text-sm uppercase tracking-[0.3em] text-violeta-suave">{t.seccion}</p>
        <h1 className="font-display text-4xl font-semibold sm:text-5xl">{t.titulo}</h1>
        <p className="mx-auto mt-3 max-w-2xl text-texto-suave">{t.intro}</p>
      </header>
      <div className="tarjeta p-5 sm:p-6">
        <CalculadoraVedicaGratis idioma={idioma} tipo="manglik" formulario={TEXTOS_ASCENDENTE[idioma].formulario} textos={textos} vista={v.vista} rashis={v.nombres.rashis} nakshatras={v.nombres.nakshatras} />
      </div>
      <ComoFunciona titulo={t.comoFunciona.titulo} parrafos={t.comoFunciona.parrafos} />
      <CtaHerramienta titulo={t.cta.titulo} texto={t.cta.texto} enlaces={[{ href: "/kundli-milan", texto: t.cta.boton }, { href: "/kundli", texto: t.cta.boton2 }]} />
    </div>
  );
}
