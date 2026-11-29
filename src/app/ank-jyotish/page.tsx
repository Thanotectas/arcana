import type { Metadata } from "next";
import { PortadaProducto } from "@/components/PortadaProducto";
import { alternativas } from "@/lib/i18n/rutas";
import { getIdioma } from "@/lib/i18n/servidor";
import { TEXTOS_ANK } from "@/lib/ank-jyotish/textos";
import { AnkJyotish } from "@/components/herramientas/AnkJyotish";
import { ComoFunciona, CtaHerramienta } from "@/components/herramientas/CtaHerramienta";

export async function generateMetadata(): Promise<Metadata> {
  const idioma = await getIdioma();
  const t = TEXTOS_ANK[idioma];
  return {
    title: t.meta.titulo,
    description: t.meta.descripcion,
    alternates: alternativas("/ank-jyotish", idioma),
    openGraph: { title: t.meta.titulo, description: t.meta.descripcion, type: "website", siteName: "Arcana" },
  };
}

/** Ank Jyotish gratis: Mulank, Bhagyank y Namank (numerología india) con su graha, días y colores. */
export default async function PaginaAnkJyotish() {
  const idioma = await getIdioma();
  const t = TEXTOS_ANK[idioma];
  return (
    <div className="mx-auto max-w-4xl space-y-10">
      <PortadaProducto clave="ank-jyotish" />
      <header className="text-center">
        <p className="text-sm uppercase tracking-[0.3em] text-violeta-suave">{t.seccion}</p>
        <h1 className="font-display text-4xl font-semibold sm:text-5xl">{t.titulo}</h1>
        <p className="mx-auto mt-3 max-w-2xl text-texto-suave">{t.intro}</p>
      </header>
      <div className="tarjeta p-5 sm:p-6">
        <AnkJyotish idioma={idioma} />
      </div>
      <ComoFunciona titulo={t.comoFunciona.titulo} parrafos={t.comoFunciona.parrafos} />
      <CtaHerramienta titulo={t.cta.titulo} texto={t.cta.texto} enlaces={[{ href: "/numerologia", texto: t.cta.boton }, { href: "/kundli", texto: t.cta.botonKundli }]} />
    </div>
  );
}
