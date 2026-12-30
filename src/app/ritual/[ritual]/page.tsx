import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PortadaProducto } from "@/components/PortadaProducto";
import { FormularioRitualFoto } from "@/components/FormularioRitualFoto";
import { getPerfil, getUsuarioOpcional } from "@/lib/dal";
import { COSTOS } from "@/lib/creditos";
import { RITUALES_FOTO, TEXTOS_COMUN_RITUAL, TEXTOS_RITUAL, esRitualFoto } from "@/lib/rituales-foto/textos";
import { getIdioma, getT } from "@/lib/i18n/servidor";
import { alternativas } from "@/lib/i18n/rutas";
import { plantilla } from "@/lib/i18n/formato";

type Props = { params: Promise<{ ritual: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { ritual } = await params;
  if (!esRitualFoto(ritual)) return {};
  const idioma = await getIdioma();
  const t = TEXTOS_RITUAL[ritual][idioma];
  return { title: t.titulo, description: t.descripcionMeta, alternates: alternativas(`/ritual/${ritual}`, idioma) };
}

/** Ritual con tu foto (prosperidad, trabajo, abundancia, amor o mensaje): se ve sin cuenta y se prepara con sesión. */
export default async function PaginaRitualFoto({ params }: Props) {
  const { ritual } = await params;
  if (!esRitualFoto(ritual)) notFound();
  const [usuario, perfil, comun, idioma] = await Promise.all([getUsuarioOpcional(), getPerfil(), getT(), getIdioma()]);
  const t = TEXTOS_RITUAL[ritual][idioma];
  const c = TEXTOS_COMUN_RITUAL[idioma];
  const otros = [...RITUALES_FOTO.filter((r) => r !== ritual).map((r) => ({ href: `/ritual/${r}`, nombre: c.nombres[r] })), { href: "/endulzamiento", nombre: c.nombres.endulzamiento }];
  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <PortadaProducto clave={`ritual-${ritual}`} />
      <div>
        <p className="text-sm uppercase tracking-[0.3em] text-violeta-suave">{t.seccion}</p>
        <h1 className="font-display text-4xl font-semibold">{t.titulo}</h1>
        <p className="mt-2 text-texto-suave">
          {t.intro} {plantilla(comun.comun.cuesta, { n: COSTOS.ritual_foto, unidad: comun.comun.creditos })}{" "}
          {usuario ? (perfil?.ilimitado ? comun.comun.tuCuentaIlimitada : plantilla(comun.comun.tienesCreditos, { n: perfil?.creditos ?? 0 })) : null}
        </p>
      </div>

      <div className="tarjeta p-6">
        {usuario ? (
          <FormularioRitualFoto ritual={ritual} t={t} c={c} />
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
        <p className="mt-3 text-xs text-texto-suave">{c.marco}</p>
      </details>

      <nav className="tarjeta p-6">
        <h2 className="font-display text-xl text-oro-suave">{c.otros}</h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          {otros.map((o) => (
            <li key={o.href}>
              <Link href={o.href} className="boton boton-secundario">{o.nombre}</Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
