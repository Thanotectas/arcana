import type { Metadata } from "next";
import { TestCarta } from "@/components/seo/TestCarta";
import { Migas } from "@/components/seo/BloquesSeo";
import { getIdioma } from "@/lib/i18n/servidor";
import { alternativas } from "@/lib/i18n/rutas";
import { idiomaTest, textosTest } from "@/lib/seo/test-carta-textos";

export async function generateMetadata(): Promise<Metadata> {
  const idioma = await getIdioma();
  const { ui } = textosTest(idioma);
  return {
    title: ui.metaTitulo,
    description: ui.metaDescripcion,
    alternates: alternativas("/que-carta-eres", idioma),
    openGraph: {
      title: ui.titulo,
      description: ui.ogDescripcion,
      images: [{ url: `/api/test-carta/la-estrella?idioma=${idiomaTest(idioma)}`, width: 1080, height: 1350 }],
    },
  };
}

function limpiarCodigo(v: string | string[] | undefined) {
  const s = Array.isArray(v) ? v[0] : v;
  const limpio = (s ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 12);
  return limpio.length >= 4 ? limpio : null;
}

export default async function PaginaQueCartaEres({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [busqueda, idioma] = await Promise.all([searchParams, getIdioma()]);
  const inv = limpiarCodigo(busqueda.inv);
  const { ui, preguntas } = textosTest(idioma);
  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <Migas items={[{ nombre: ui.inicio, href: "/" }, { nombre: ui.titulo, href: "/que-carta-eres" }]} />
      <header className="text-center">
        <p className="text-sm uppercase tracking-[0.3em] text-violeta-suave">{ui.etiqueta}</p>
        <h1 className="font-display text-4xl font-semibold sm:text-5xl">{ui.titulo}</h1>
        <p className="mx-auto mt-3 max-w-xl text-texto-suave">{ui.intro}</p>
      </header>
      <TestCarta invitacion={inv} preguntas={preguntas} textos={{ pregunta: ui.pregunta, atras: ui.atras, eligiendo: ui.eligiendo }} />
    </div>
  );
}
