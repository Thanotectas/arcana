import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Check } from "lucide-react";
import { CampoHora } from "@/components/CampoHoraDesconocida";
import { CampoLugar } from "@/components/CampoLugar";
import { FormularioLectura } from "@/components/FormularioLectura";
import { PortadaProducto } from "@/components/PortadaProducto";
import { ContarVisita, EnlacePaso } from "@/components/boda/Toque";
import { VistaVivahYog } from "@/components/vistas/VistaVivahYog";
import { accionVivahYog } from "@/lib/boda/acciones";
import { calcularBoda } from "@/lib/boda/calculo";
import { paginaEncendida } from "@/lib/boda/estado";
import { textosBoda } from "@/lib/boda/textos";
import { COSTOS } from "@/lib/creditos";
import { getPerfil, getUsuarioOpcional, horaDePerfil, lugarDePerfil } from "@/lib/dal";
import { plantilla } from "@/lib/i18n/formato";
import { rutaIdioma } from "@/lib/i18n/rutas";
import { getIdioma, getT } from "@/lib/i18n/servidor";
import { COOKIE_YA_ENTRO, rutaSinSesion } from "@/lib/seguridad";

export async function generateMetadata(): Promise<Metadata> {
  const idioma = await getIdioma();
  const t = textosBoda(idioma).boda.meta;
  return {
    title: t.titulo,
    description: t.descripcion,
    alternates: { canonical: rutaIdioma("/vivah-yog", idioma), languages: { hi: "/hi/vivah-yog", en: "/en/vivah-yog", es: "/vivah-yog" } },
    openGraph: { title: t.titulo, description: t.descripcion, images: [{ url: "/og/kundli.jpg", width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image", images: ["/og/kundli.jpg"] },
  };
}

/** Persona inventada del ejemplo que ve quien todavía no tiene cuenta. */
const EJEMPLO = { nombre: "", fecha: "1999-09-20", hora: "19:00", horaDesconocida: false, lugar: "", latitud: 28.6139, longitud: 77.209, zonaHoraria: "Asia/Kolkata" };

/**
 * «¿Cuándo me caso?»: los meses favorables para una boda. Sin cuenta se ve qué trae y un ejemplo; el formulario pide
 * la cuenta porque la lectura se paga con créditos y queda guardada. Apagada, lleva al kundli.
 */
export default async function PaginaVivahYog() {
  const actual = await getIdioma();
  const idioma = await paginaEncendida("boda", actual);
  if (!idioma) redirect(rutaIdioma("/kundli", actual));
  const textos = textosBoda(idioma);
  const t = textos.boda;
  const n = COSTOS.vivah_yog;
  const [usuario, comun, jar] = await Promise.all([getUsuarioOpcional(), getT(), cookies()]);
  const perfil = usuario ? await getPerfil() : null;
  const ejemplo = usuario ? null : calcularBoda(EJEMPLO);
  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <ContarVisita pagina="boda" idioma={idioma} />
      <PortadaProducto clave="kundli" />
      <header>
        <p className="text-sm uppercase tracking-[0.3em] text-violeta-suave">{t.seccion}</p>
        <h1 className="font-display text-4xl font-semibold">{t.titulo}</h1>
        <p className="mt-2 text-texto-suave">
          {t.intro} {usuario && (perfil?.ilimitado ? comun.comun.tuCuentaIlimitada : plantilla(comun.comun.tienesCreditos, { n: perfil?.creditos ?? 0 }))}
        </p>
      </header>
      <section className="tarjeta space-y-4 border-oro/50 p-6 shadow-[0_0_40px_rgba(217,180,90,0.12)]">
        <h2 className="font-display text-2xl text-oro-suave">{usuario ? t.formTitulo : t.incluyeTitulo}</h2>
        {usuario ? (
          <FormularioLectura accion={accionVivahYog} textoBoton={plantilla(t.boton, { n })} textoCargando={t.calculando}>
            <div>
              <label className="etiqueta" htmlFor="nombre">{t.nombre}</label>
              <input id="nombre" name="nombre" className="campo" defaultValue={perfil?.nombre ?? ""} required maxLength={80} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="etiqueta" htmlFor="fecha">{t.fecha}</label>
                <input id="fecha" name="fecha" type="date" className="campo" min="1900-01-01" required defaultValue={perfil?.fecha_nacimiento ?? ""} />
              </div>
              <CampoHora valorInicial={perfil?.fecha_nacimiento ? horaDePerfil(perfil) : ""} />
            </div>
            <CampoLugar valorInicial={lugarDePerfil(perfil)} />
            <p className="text-xs text-texto-suave">{t.nota}</p>
          </FormularioLectura>
        ) : (
          <>
            <ul className="space-y-2">
              {t.incluye.map((x) => (
                <li key={x} className="flex gap-2">
                  <Check className="mt-1 h-4 w-4 shrink-0 text-oro" aria-hidden /> {x}
                </li>
              ))}
            </ul>
            <EnlacePaso href={`${rutaSinSesion(Boolean(jar.get(COOKIE_YA_ENTRO)))}?volver=${encodeURIComponent(rutaIdioma("/vivah-yog", idioma))}`} pagina="boda" idioma={idioma} className="boton boton-primario w-full">
              {plantilla(t.entrar, { n })}
            </EnlacePaso>
            <p className="text-sm text-texto-suave">{plantilla(t.entrarNota, { n })}</p>
            <p className="text-xs text-texto-suave">{t.nota}</p>
          </>
        )}
      </section>
      {ejemplo && (
        <section className="space-y-3">
          <p className="text-sm uppercase tracking-widest text-violeta-suave">{t.ejemplo}</p>
          <VistaVivahYog entrada={{}} resultado={ejemplo as unknown as Record<string, unknown>} idioma={idioma} />
        </section>
      )}
    </div>
  );
}
