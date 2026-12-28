import type { Metadata } from "next";
import Link from "next/link";
import { PortadaProducto } from "@/components/PortadaProducto";
import { FormularioEndulzamiento } from "@/components/FormularioEndulzamiento";
import { getPerfil, getUsuarioOpcional } from "@/lib/dal";
import { COSTOS } from "@/lib/creditos";
import { TEXTOS_ENDULZAMIENTO } from "@/lib/endulzamiento/textos";
import { RITUALES_FOTO, TEXTOS_COMUN_RITUAL } from "@/lib/rituales-foto/textos";
import { getIdioma, getT } from "@/lib/i18n/servidor";
import { alternativas } from "@/lib/i18n/rutas";
import { plantilla } from "@/lib/i18n/formato";

export async function generateMetadata(): Promise<Metadata> {
  const idioma = await getIdioma();
  const t = TEXTOS_ENDULZAMIENTO[idioma];
  return { title: t.titulo, description: t.descripcionMeta, alternates: alternativas("/endulzamiento", idioma) };
}

/** Endulzamiento: el ritual de la miel con una foto; se ve sin cuenta y se prepara con sesión. */
export default async function PaginaEndulzamiento() {
  const [usuario, perfil, comun, idioma] = await Promise.all([getUsuarioOpcional(), getPerfil(), getT(), getIdioma()]);
  const t = TEXTOS_ENDULZAMIENTO[idioma];
  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <PortadaProducto clave="endulzamiento" />
      <div>
        <p className="text-sm uppercase tracking-[0.3em] text-violeta-suave">{t.seccion}</p>
        <h1 className="font-display text-4xl font-semibold">{t.titulo}</h1>
        <p className="mt-2 text-texto-suave">
          {t.intro} {plantilla(comun.comun.cuesta, { n: COSTOS.endulzamiento, unidad: comun.comun.creditos })}{" "}
          {usuario ? (perfil?.ilimitado ? comun.comun.tuCuentaIlimitada : plantilla(comun.comun.tienesCreditos, { n: perfil?.creditos ?? 0 })) : null}
        </p>
      </div>

      <div className="tarjeta p-6">
        {usuario ? (
          <FormularioEndulzamiento t={t} />
        ) : (
          <div className="rounded-2xl border border-oro/40 bg-oro/5 p-5 text-center">
            <p className="text-sm text-texto-suave">{t.intro}</p>
            <Link href="/registro" className="boton boton-primario mt-3">{comun.comun.crearCuenta}</Link>
          </div>
        )}
      </div>

      <details className="tarjeta p-6" open={!usuario}>
        <summary className="cursor-pointer font-display text-xl text-oro-suave">{t.comoTitulo}</summary>
        <p className="mt-4 text-sm text-texto-suave">{t.comoTexto}</p>
        <p className="mt-3 text-xs text-texto-suave">{t.marco}</p>
      </details>

      <nav className="tarjeta p-6">
        <h2 className="font-display text-xl text-oro-suave">{TEXTOS_COMUN_RITUAL[idioma].otros}</h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          {RITUALES_FOTO.map((r) => (
            <li key={r}>
              <Link href={`/ritual/${r}`} className="boton boton-secundario">{TEXTOS_COMUN_RITUAL[idioma].nombres[r]}</Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
