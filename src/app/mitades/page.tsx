import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BotonEnviar } from "@/components/BotonEnviar";
import { FormularioCrear } from "@/components/mitades/Formularios";
import { Moneda } from "@/components/mitades/Moneda";
import { getPerfil } from "@/lib/dal";
import { NOMBRES_IDIOMA } from "@/lib/i18n/idiomas";
import { getIdioma } from "@/lib/i18n/servidor";
import { alternativas } from "@/lib/i18n/rutas";
import { accionIdioma } from "@/lib/mitades/acciones";
import { mercadosEncendidos, mitadesEncendidas } from "@/lib/mitades/interruptor";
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
  if (!idioma) return <ElegirIdioma />;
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

/** El teléfono está en inglés, portugués…: en vez de un 404, los idiomas en los que sí se puede abrir. */
async function ElegirIdioma() {
  const mercados = await mercadosEncendidos();
  if (!mercados.length) notFound();
  return (
    <div className="dos-mitades mx-auto max-w-md space-y-6 text-center">
      <Moneda a={MUESTRA[mercados[0]]} b={null} idioma={mercados[0]} etiqueta={TEXTOS_MITADES[mercados[0]].titulo} className="w-44" />
      <div className="space-y-3">
        {mercados.map((m) => (
          <form key={m} action={accionIdioma.bind(null, m)} lang={m} dir={m === "ar" ? "rtl" : "ltr"}>
            <BotonEnviar cargando="…" className="tarjeta block w-full p-5 text-center transition hover:border-oro/60">
              <span className="font-display block text-3xl font-semibold text-oro-suave">{TEXTOS_MITADES[m].titulo}</span>
              <span className="mt-1 block text-sm text-texto-suave">{NOMBRES_IDIOMA[m]}</span>
            </BotonEnviar>
          </form>
        ))}
      </div>
    </div>
  );
}
