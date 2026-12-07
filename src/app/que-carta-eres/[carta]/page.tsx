import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { cartaPorId } from "@/lib/tarot/deck";
import { RESULTADOS } from "@/lib/seo/test-carta";
import { idiomaTest, textosTest } from "@/lib/seo/test-carta-textos";
import { nombreCarta } from "@/lib/juego/cartas-idiomas";
import { getIdioma, getT } from "@/lib/i18n/servidor";
import { alternativas } from "@/lib/i18n/rutas";
import { plantilla } from "@/lib/i18n/formato";
import { getPerfil } from "@/lib/dal";
import { sitio } from "@/lib/correo";
import { CompartirTest } from "@/components/seo/CompartirTest";
import { CtaLectura, Migas } from "@/components/seo/BloquesSeo";

export function generateStaticParams() {
  return Object.keys(RESULTADOS).map((carta) => ({ carta }));
}

type Busqueda = Promise<Record<string, string | string[] | undefined>>;

function limpiarCodigo(v: string | string[] | undefined) {
  const s = Array.isArray(v) ? v[0] : v;
  const limpio = (s ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 12);
  return limpio.length >= 4 ? limpio : null;
}

export async function generateMetadata({ params }: { params: Promise<{ carta: string }> }): Promise<Metadata> {
  const { carta } = await params;
  const c = cartaPorId(carta);
  const idioma = await getIdioma();
  const { ui, resultados } = textosTest(idioma);
  const r = resultados[carta];
  if (!c || !r) return {};
  const nombre = nombreCarta(c, idioma);
  return {
    title: plantilla(ui.resultadoMetaTitulo, { carta: nombre }),
    description: `${r.esencia} ${r.descripcion}`,
    alternates: alternativas(`/que-carta-eres/${c.id}`, idioma),
    openGraph: {
      title: plantilla(ui.resultadoOgTitulo, { carta: nombre }),
      description: plantilla(ui.resultadoOgDescripcion, { esencia: r.esencia }),
      images: [{ url: `/api/test-carta/${c.id}?idioma=${idiomaTest(idioma)}`, width: 1080, height: 1350 }],
    },
  };
}

export default async function ResultadoTest({ params, searchParams }: { params: Promise<{ carta: string }>; searchParams: Busqueda }) {
  const { carta } = await params;
  const c = cartaPorId(carta);
  const [busqueda, idioma, t] = await Promise.all([searchParams, getIdioma(), getT()]);
  const { ui, resultados } = textosTest(idioma);
  const r = resultados[carta];
  if (!c || !r) notFound();
  const nombre = nombreCarta(c, idioma);
  const it = idiomaTest(idioma);
  const mia = busqueda.mia === "1";
  const invRecibido = limpiarCodigo(busqueda.inv);
  const perfil = await getPerfil().catch(() => null);
  // El enlace compartido lleva el código de quien comparte (si tiene cuenta) o el que trajo.
  const codigo = perfil?.codigo_invitacion ?? invRecibido;
  const urlCompartir = `${sitio()}/que-carta-eres/${c.id}${codigo ? `?inv=${codigo}` : ""}`;
  const urlTest = `/que-carta-eres${invRecibido ? `?inv=${invRecibido}` : ""}`;

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <Migas items={[{ nombre: ui.inicio, href: "/" }, { nombre: ui.titulo, href: "/que-carta-eres" }, { nombre, href: `/que-carta-eres/${c.id}` }]} />
      <header className="text-center">
        <p className="text-sm uppercase tracking-[0.3em] text-violeta-suave">{mia ? ui.tuCartaEs : ui.aAlguien}</p>
        <h1 className="font-display text-5xl font-semibold">{nombre}</h1>
        {/* eslint-disable-next-line @next/next/no-img-element -- carta estática */}
        <img src={`/cartas/rider/${c.id}.webp`} alt={nombre} className="mx-auto mt-5 w-48 rounded-xl border-2 border-oro/60 shadow-2xl" />
        <p className="font-display mx-auto mt-5 max-w-lg text-2xl italic text-oro-suave">“{r.esencia}”</p>
      </header>

      {mia ? (
        <>
          <section className="tarjeta space-y-4 p-6">
            <p>{r.descripcion}</p>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl bg-oro/10 p-4">
                <p className="text-xs uppercase tracking-widest text-texto-suave">{ui.tuDon}</p>
                <p className="mt-1">{r.don}</p>
              </div>
              <div className="rounded-2xl bg-violeta/10 p-4">
                <p className="text-xs uppercase tracking-widest text-texto-suave">{ui.tuReto}</p>
                <p className="mt-1">{r.reto}</p>
              </div>
            </div>
          </section>
          <section className="space-y-3 text-center">
            <h2 className="font-display text-2xl">{ui.compartirTitulo}</h2>
            <CompartirTest
              url={urlCompartir}
              texto={plantilla(ui.compartirTexto, { carta: nombre, esencia: r.esencia })}
              imagen={`/api/test-carta/${c.id}?formato=historia&idioma=${it}`}
              textos={{ titulo: ui.titulo, whatsapp: ui.whatsapp, imagenHistorias: ui.imagenHistorias, copiar: ui.copiar, copiado: ui.copiado }}
            />
            {perfil?.codigo_invitacion && <p className="text-xs text-texto-suave">{ui.codigoAviso}</p>}
          </section>
          <p className="text-center text-sm">
            <Link href={`/significado-tarot/${c.id}`} className="text-oro-suave hover:text-texto">{plantilla(ui.leerSignificado, { carta: nombre })}</Link>
            {"  ·  "}
            <Link href={urlTest} className="text-texto-suave hover:text-texto">{ui.repetir}</Link>
          </p>
          <CtaLectura
            titulo={ui.ctaTitulo}
            texto={ui.ctaTexto}
            href={perfil ? "/tarot" : invRecibido ? `/r/${invRecibido}` : "/registro"}
            boton={ui.ctaBoton}
            nota={idioma === "es" ? undefined : t.crecimiento.sinTarjeta}
          />
        </>
      ) : (
        <section className="tarjeta space-y-4 p-6 text-center">
          <h2 className="font-display text-3xl">{ui.yTu}</h2>
          <p className="text-texto-suave">{ui.yTuTexto}</p>
          <Link href={urlTest} className="boton boton-primario">{ui.hacerTest}</Link>
        </section>
      )}
    </div>
  );
}
