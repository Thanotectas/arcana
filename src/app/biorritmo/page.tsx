import type { Metadata } from "next";
import { PortadaProducto } from "@/components/PortadaProducto";
import { alternativas } from "@/lib/i18n/rutas";
import { getIdioma } from "@/lib/i18n/servidor";
import { TEXTOS_BIORRITMO } from "@/lib/biorritmo/textos";
import { Biorritmo } from "@/components/herramientas/Biorritmo";
import { ComoFunciona, CtaHerramienta } from "@/components/herramientas/CtaHerramienta";

export async function generateMetadata(): Promise<Metadata> {
  const idioma = await getIdioma();
  const t = TEXTOS_BIORRITMO[idioma];
  return {
    title: t.meta.titulo,
    description: t.meta.descripcion,
    alternates: alternativas("/biorritmo", idioma),
    openGraph: { title: t.meta.titulo, description: t.meta.descripcion, type: "website", siteName: "Arcana" },
  };
}

/** Calculadora de biorritmo gratis: energía, emociones y mente a partir de la fecha de nacimiento. */
export default async function PaginaBiorritmo() {
  const idioma = await getIdioma();
  const t = TEXTOS_BIORRITMO[idioma];
  return (
    <div className="mx-auto max-w-4xl space-y-10">
      <PortadaProducto clave="biorritmo" />
      <header className="text-center">
        <p className="text-sm uppercase tracking-[0.3em] text-violeta-suave">{t.seccion}</p>
        <h1 className="font-display text-4xl font-semibold sm:text-5xl">{t.titulo}</h1>
        <p className="mx-auto mt-3 max-w-2xl text-texto-suave">{t.intro}</p>
      </header>
      <div className="tarjeta p-5 sm:p-6">
        <Biorritmo idioma={idioma} />
      </div>
      <ComoFunciona titulo={t.comoFunciona.titulo} parrafos={t.comoFunciona.parrafos} />
      <CtaHerramienta titulo={t.cta.titulo} texto={t.cta.texto} enlaces={[{ href: "/numerologia", texto: t.cta.boton }, { href: "/numeros-angelicales", texto: t.cta.botonNumeros }]} />
    </div>
  );
}
