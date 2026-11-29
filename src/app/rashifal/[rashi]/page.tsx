import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { alternativas } from "@/lib/i18n/rutas";
import { getIdioma } from "@/lib/i18n/servidor";
import { plantilla } from "@/lib/i18n/formato";
import type { Idioma } from "@/lib/i18n/idiomas";
import { textosVedica } from "@/lib/vedica/textos";
import { TEXTOS_RASHIFAL } from "@/lib/rashifal/textos";
import { TEXTOS_ANK } from "@/lib/ank-jyotish/textos";
import { rashifalDelDia } from "@/lib/rashifal";
import { COLOR_VARA, SIMBOLO_RASHI, SLUGS_RASHI, favorable, fechaIndia, gocharDe, instanteIndia, numeroDelDia, panchangDe, rashiPorSlug } from "@/lib/rashifal/cielo";
import { Markdown } from "@/components/Markdown";
import { Panchang } from "@/components/Panchang";
import { CtaHerramienta } from "@/components/herramientas/CtaHerramienta";

export const revalidate = 1800;

export async function generateStaticParams() {
  return SLUGS_RASHI.map((rashi) => ({ rashi }));
}

export async function generateMetadata({ params }: { params: Promise<{ rashi: string }> }): Promise<Metadata> {
  const { rashi } = await params;
  const i = rashiPorSlug(rashi);
  const idioma = await getIdioma();
  const t = TEXTOS_RASHIFAL[idioma];
  if (i === null) return { title: t.titulo };
  const nombre = textosVedica(idioma).nombres.rashis[i];
  return {
    title: plantilla(t.metaRashi.titulo, { rashi: nombre }),
    description: plantilla(t.metaRashi.descripcion, { rashi: nombre }),
    alternates: alternativas(`/rashifal/${rashi}`, idioma),
  };
}

async function Texto({ rashi, idioma, noDisponible }: { rashi: number; idioma: Idioma; noDisponible: string }) {
  const texto = await rashifalDelDia(rashi, idioma).catch((e: unknown) => {
    console.error("[rashifal]", e);
    return null;
  });
  if (!texto) return <p className="text-texto-suave">{noDisponible}</p>;
  return <Markdown texto={texto} />;
}

/** Rashifal de un rashi: color y número del día, el gochar de los nueve grahas desde la Luna y el texto de Sibila. */
export default async function PaginaRashi({ params }: { params: Promise<{ rashi: string }> }) {
  const { rashi: slug } = await params;
  const rashi = rashiPorSlug(slug);
  if (rashi === null) notFound();
  const idioma = await getIdioma();
  const t = TEXTOS_RASHIFAL[idioma];
  const v = textosVedica(idioma);
  const fecha = fechaIndia();
  const instante = instanteIndia(fecha);
  const p = panchangDe(instante);
  const gochar = gocharDe(rashi, instante);
  const color = COLOR_VARA[p.vara];
  const nombre = v.nombres.rashis[rashi];
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header className="text-center">
        <p className="text-6xl text-oro-suave" aria-hidden>{SIMBOLO_RASHI[rashi]}</p>
        <h1 className="mt-2 font-display text-4xl font-semibold">{plantilla(t.tituloRashi, { rashi: nombre })}</h1>
      </header>
      <div className="grid grid-cols-2 gap-4">
        <div className="tarjeta flex items-center gap-3 p-4">
          <span className="h-9 w-9 shrink-0 rounded-full border border-white/20" style={{ background: color.hex }} aria-hidden />
          <div>
            <p className="text-xs uppercase tracking-widest text-violeta-suave">{t.colorDia}</p>
            <p className="font-medium">{TEXTOS_ANK[idioma].colores[color.clave]}</p>
          </div>
        </div>
        <div className="tarjeta flex items-center gap-3 p-4">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-oro/50 font-display text-xl text-oro-suave [font-variant-numeric:lining-nums]">{numeroDelDia(rashi, p.vara)}</span>
          <p className="text-xs uppercase tracking-widest text-violeta-suave">{t.numeroDia}</p>
        </div>
      </div>
      <section className="tarjeta p-6 sm:p-8">
        <Suspense fallback={<p className="animate-pulse text-texto-suave">{t.leyendo}</p>}>
          <Texto rashi={rashi} idioma={idioma} noDisponible={t.noDisponible} />
        </Suspense>
      </section>
      <section className="tarjeta p-5 sm:p-6">
        <h2 className="font-display text-2xl">{t.gochar.titulo}</h2>
        <ul className="mt-4 grid gap-2 sm:grid-cols-3">
          {gochar.map((g) => {
            const bien = favorable(g);
            return (
              <li key={g.id} className="rounded-xl border border-borde px-3 py-2">
                <p className="font-medium">
                  {v.nombres.grahas[g.id]} {g.retrogrado && g.id !== "rahu" && g.id !== "ketu" && <span className="text-xs text-texto-suave">({t.gochar.vakri})</span>}
                </p>
                <p className="text-sm text-texto-suave [font-variant-numeric:lining-nums]">{v.nombres.rashis[g.rashi]} · {plantilla(t.gochar.casa, { n: g.casa })}</p>
                <p className={`text-xs ${bien ? "text-emerald-300" : "text-oro-suave"}`}>{bien ? t.gochar.favorable : t.gochar.cuidado}</p>
              </li>
            );
          })}
        </ul>
      </section>
      <Panchang p={p} fecha={fecha} idioma={idioma} t={t.panchang} nombres={v.nombres} />
      <p className="text-center text-xs text-texto-suave">{t.aviso}</p>
      <CtaHerramienta titulo={t.cta.titulo} texto={t.cta.texto} enlaces={[{ href: "/kundli", texto: t.cta.boton }, { href: "/sade-sati", texto: t.cta.boton2 }]} />
      <nav aria-label={t.otros} className="flex flex-wrap justify-center gap-2 text-sm">
        {SLUGS_RASHI.map((s, i) => (
          <Link key={s} href={`/rashifal/${s}`} className={`rounded-full px-3 py-1 ${i === rashi ? "bg-oro/20 text-oro-suave" : "text-texto-suave hover:text-texto"}`}>
            {SIMBOLO_RASHI[i]} {v.nombres.rashis[i]}
          </Link>
        ))}
      </nav>
    </div>
  );
}
