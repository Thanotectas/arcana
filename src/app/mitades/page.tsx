import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FormularioCrear } from "@/components/mitades/Formularios";
import { Moneda } from "@/components/mitades/Moneda";
import { getPerfil } from "@/lib/dal";
import { getIdioma } from "@/lib/i18n/servidor";
import { alternativas } from "@/lib/i18n/rutas";
import { mitadesEncendidas } from "@/lib/mitades/interruptor";
import { MUESTRA } from "@/lib/mitades/muestra";
import { TEXTOS_MITADES } from "@/lib/mitades/textos";

export async function generateMetadata(): Promise<Metadata> {
  const idioma = await mitadesEncendidas(await getIdioma());
  if (!idioma) return {};
  const { titulo, descripcion } = TEXTOS_MITADES[idioma].meta;
  const { canonical } = alternativas("/mitades", idioma);
  const imagen = { url: "/portadas/compatibilidad.webp", width: 1200, height: 675 };
  return { title: titulo, description: descripcion, alternates: { canonical }, openGraph: { title: titulo, description: descripcion, type: "website", siteName: "Arcana", images: [imagen] } };
}

/** «Dos mitades»: aquí empieza la primera persona, sin cuenta. */
export default async function PaginaMitades() {
  const idioma = await mitadesEncendidas(await getIdioma());
  if (!idioma) notFound();
  const t = TEXTOS_MITADES[idioma];
  const perfil = await getPerfil();
  return (
    <div className="dos-mitades mx-auto max-w-md space-y-6">
      <header className="text-center">
        <Moneda a={MUESTRA[idioma]} b={null} idioma={idioma} etiqueta={t.titulo} className="w-44" />
        <p className="mt-3 text-xs uppercase tracking-[0.25em] text-violeta-suave">{t.seccion}</p>
        <h1 className="font-display mt-1 text-5xl font-semibold">{t.titulo}</h1>
        <p className="mx-auto mt-3 text-texto-suave">{t.intro}</p>
      </header>
      <FormularioCrear idioma={idioma} inicial={perfil ? { nombre: (perfil.nombre ?? "").split(" ")[0], fecha: perfil.fecha_nacimiento ?? "" } : undefined} />
      <p className="text-center text-xs text-texto-suave">{t.aviso}</p>
    </div>
  );
}
