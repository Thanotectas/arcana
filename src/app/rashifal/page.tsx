import Link from "next/link";
import type { Metadata } from "next";
import { PortadaProducto } from "@/components/PortadaProducto";
import { alternativas } from "@/lib/i18n/rutas";
import { getIdioma } from "@/lib/i18n/servidor";
import { textosVedica } from "@/lib/vedica/textos";
import { TEXTOS_RASHIFAL } from "@/lib/rashifal/textos";
import { SIMBOLO_RASHI, SLUGS_RASHI, fechaIndia, instanteIndia, panchangDe } from "@/lib/rashifal/cielo";
import { Panchang } from "@/components/Panchang";
import { CtaHerramienta } from "@/components/herramientas/CtaHerramienta";

export const revalidate = 1800;

export async function generateMetadata(): Promise<Metadata> {
  const idioma = await getIdioma();
  const t = TEXTOS_RASHIFAL[idioma];
  return { title: t.meta.titulo, description: t.meta.descripcion, alternates: alternativas("/rashifal", idioma), openGraph: { title: t.meta.titulo, description: t.meta.descripcion, type: "website", siteName: "Arcana" } };
}

/** Rashifal de hoy: el panchang del día y los 12 rashis (signos lunares) para elegir. */
export default async function PaginaRashifal() {
  const idioma = await getIdioma();
  const t = TEXTOS_RASHIFAL[idioma];
  const v = textosVedica(idioma);
  const fecha = fechaIndia();
  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <PortadaProducto clave="rashifal" />
      <header className="text-center">
        <p className="text-sm uppercase tracking-[0.3em] text-violeta-suave">{t.seccion}</p>
        <h1 className="font-display text-4xl font-semibold sm:text-5xl">{t.titulo}</h1>
        <p className="mx-auto mt-3 max-w-2xl text-texto-suave">{t.intro}</p>
      </header>
      <section className="space-y-3">
        <h2 className="text-center font-display text-2xl">{t.elige}</h2>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
          {SLUGS_RASHI.map((slug, i) => (
            <Link key={slug} href={`/rashifal/${slug}`} className="tarjeta flex flex-col items-center gap-1 p-4 text-center transition hover:border-oro/50">
              <span className="text-3xl text-oro-suave" aria-hidden>{SIMBOLO_RASHI[i]}</span>
              <span className="text-sm font-medium leading-tight">{v.nombres.rashis[i]}</span>
            </Link>
          ))}
        </div>
        <p className="text-center text-sm text-texto-suave">
          {t.sinRashi}{" "}
          <Link href="/calculadora-ascendente" className="text-oro-suave underline">{t.sinRashiBoton}</Link>
        </p>
      </section>
      <Panchang p={panchangDe(instanteIndia(fecha))} fecha={fecha} idioma={idioma} t={t.panchang} nombres={v.nombres} />
      <CtaHerramienta titulo={t.cta.titulo} texto={t.cta.texto} enlaces={[{ href: "/kundli", texto: t.cta.boton }, { href: "/sade-sati", texto: t.cta.boton2 }]} />
    </div>
  );
}
