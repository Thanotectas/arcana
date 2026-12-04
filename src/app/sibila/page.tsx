import Image from "next/image";
import type { Metadata } from "next";
import { alternativas } from "@/lib/i18n/rutas";
import { getIdioma } from "@/lib/i18n/servidor";
import { TEXTOS_SIBILA } from "@/lib/sibila/historia-textos";
import { CtaHerramienta } from "@/components/herramientas/CtaHerramienta";

export async function generateMetadata(): Promise<Metadata> {
  const idioma = await getIdioma();
  const tx = TEXTOS_SIBILA[idioma];
  return {
    title: tx.meta.titulo,
    description: tx.meta.descripcion,
    alternates: alternativas("/sibila", idioma),
    openGraph: { title: tx.meta.titulo, description: tx.meta.descripcion, type: "profile", images: [{ url: "/marca/sibila/almanaque.jpg", width: 1000, height: 1000 }], siteName: "Arcana" },
  };
}

export default async function PaginaSibila() {
  const idioma = await getIdioma();
  const tx = TEXTOS_SIBILA[idioma];

  return (
    <article className="mx-auto max-w-4xl space-y-12">
      <header className="grid items-center gap-8 sm:grid-cols-2">
        <div className="text-center sm:text-start">
          <p className="text-sm uppercase tracking-[0.3em] text-violeta-suave">{tx.seccion}</p>
          <h1 className="font-display text-5xl font-semibold sm:text-6xl">{tx.titulo}</h1>
          <p className="mt-4 text-lg text-texto-suave">{tx.intro}</p>
        </div>
        <Image
          src="/marca/sibila/almanaque.jpg"
          alt={tx.alt}
          width={1000}
          height={1000}
          priority
          className="mx-auto w-full max-w-sm rounded-3xl border border-oro/30 shadow-[0_0_60px_rgba(241,217,154,0.25)]"
        />
      </header>

      <section className="tarjeta space-y-4 p-6 sm:p-8">
        <h2 className="font-display text-3xl text-oro-suave">{tx.historia.titulo}</h2>
        {tx.historia.parrafos.map((p) => (
          <p key={p} className="leading-relaxed">{p}</p>
        ))}
      </section>

      <section className="space-y-6">
        <h2 className="text-center font-display text-3xl">{tx.viaje.titulo}</h2>
        <ol className="relative space-y-6 border-s border-oro/30 ps-6">
          {tx.viaje.etapas.map((e) => (
            <li key={e.lugar} className="relative">
              <span className="absolute -start-[31px] top-1.5 h-3 w-3 rounded-full bg-oro shadow-[0_0_12px_rgba(241,217,154,0.8)]" aria-hidden />
              <p className="font-display text-2xl text-oro-suave">{e.lugar}</p>
              <p className="text-xs uppercase tracking-widest text-violeta-suave">{e.cuando}</p>
              <p className="mt-1 text-sm leading-relaxed">{e.texto}</p>
            </li>
          ))}
        </ol>
        <p className="rounded-2xl border border-borde px-4 py-3 text-xs text-texto-suave">{tx.aviso}</p>
      </section>

      <section className="space-y-4">
        <h2 className="text-center font-display text-3xl">{tx.comoLee.titulo}</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {tx.comoLee.items.map(([t, d]) => (
            <div key={t} className="tarjeta p-5">
              <h3 className="font-display text-xl text-oro-suave">{t}</h3>
              <p className="mt-2 text-sm">{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="tarjeta space-y-3 p-6">
        <h2 className="font-display text-2xl">{tx.queNo.titulo}</h2>
        <ul className="list-disc space-y-1 ps-5 text-sm">
          {tx.queNo.items.map((i) => (
            <li key={i}>{i}</li>
          ))}
        </ul>
      </section>

      <CtaHerramienta titulo={tx.cta.titulo} texto={tx.cta.texto} enlaces={tx.cta.enlaces} />
    </article>
  );
}
