import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PortadaProducto } from "@/components/PortadaProducto";
import { ComoFunciona } from "@/components/herramientas/CtaHerramienta";
import { AnilloGunas } from "@/components/boda/AnilloGunas";
import { GunasLibre } from "@/components/boda/GunasLibre";
import { ContarVisita } from "@/components/boda/Toque";
import { COSTOS } from "@/lib/creditos";
import { encendidoBoda, paginaEncendida } from "@/lib/boda/estado";
import { EJEMPLO_GUNAS, gunasDe } from "@/lib/boda/gunas";
import { textosBoda } from "@/lib/boda/textos";
import { getIdioma } from "@/lib/i18n/servidor";
import { rutaIdioma } from "@/lib/i18n/rutas";
import { textosVedica } from "@/lib/vedica/textos";

export async function generateMetadata(): Promise<Metadata> {
  const idioma = await getIdioma();
  const t = textosBoda(idioma).gunas.meta;
  return {
    title: t.titulo,
    description: t.descripcion,
    alternates: { canonical: rutaIdioma("/gunas", idioma), languages: { hi: "/hi/gunas", en: "/en/gunas", es: "/gunas" } },
    openGraph: { title: t.titulo, description: t.descripcion, images: [{ url: "/og/kundli-milan.jpg", width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image", images: ["/og/kundli-milan.jpg"] },
  };
}

/** Los 36 gunas sin crear cuenta. Apagada en este idioma, lleva a la compatibilidad de siempre. */
export default async function PaginaGunas() {
  const actual = await getIdioma();
  const idioma = await paginaEncendida("gunas", actual);
  if (!idioma) redirect(rutaIdioma("/kundli-milan", actual));
  const t = textosBoda(idioma).gunas;
  const v = textosVedica(idioma);
  const { de36, niveles, kootas, doshas, excepciones, manglik, notaCalma, doshasTitulo } = v.milanVista;
  const ejemplo = gunasDe({ a: { nombre: t.chico, ...EJEMPLO_GUNAS.a }, b: { nombre: t.chica, ...EJEMPLO_GUNAS.b } });
  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <ContarVisita pagina="gunas" idioma={idioma} />
      <PortadaProducto clave="kundli-milan" />
      <header className="text-center">
        <p className="text-sm uppercase tracking-[0.3em] text-violeta-suave">{t.seccion}</p>
        <h1 className="font-display text-4xl font-semibold">{t.titulo}</h1>
        <p className="mt-2 text-texto-suave">{t.intro}</p>
      </header>
      <GunasLibre
        idioma={idioma}
        t={t}
        m={{ de36, niveles, kootas, doshas, excepciones, manglik, notaCalma, doshasTitulo }}
        rashis={v.nombres.rashis}
        nakshatras={v.nombres.nakshatras}
        conBoda={(await encendidoBoda()).includes(`boda_${idioma}`)}
        costoMilan={COSTOS.kundli_milan}
      />
      {ejemplo.ok && (
        <section className="tarjeta flex items-center gap-5 p-5">
          <AnilloGunas total={ejemplo.total} de36={de36} className="h-28 w-28 shrink-0" />
          <div>
            <p className="text-xs uppercase tracking-widest text-violeta-suave">{t.ejemplo}</p>
            <p className="font-display text-2xl text-oro-suave">{niveles[ejemplo.nivel].titulo}</p>
            <p className="text-sm text-texto-suave">{t.ejemploNota}: {ejemplo.kootas.map((k) => `${kootas[k.id].nombre} ${k.puntos}`).join(", ")}</p>
          </div>
        </section>
      )}
      <ComoFunciona titulo={t.como.titulo} parrafos={t.como.parrafos} />
    </div>
  );
}
