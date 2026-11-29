import type { Metadata } from "next";
import { PortadaProducto } from "@/components/PortadaProducto";
import { requerirUsuario, getPerfil } from "@/lib/dal";
import { COSTOS } from "@/lib/creditos";
import { accionFirasa } from "@/lib/firasa/acciones";
import { TEXTOS_FIRASA } from "@/lib/firasa/textos";
import { FormularioLectura } from "@/components/FormularioLectura";
import { CapturaPalma } from "@/components/CapturaPalma";
import { getIdioma, getT } from "@/lib/i18n/servidor";
import { alternativas } from "@/lib/i18n/rutas";
import { plantilla } from "@/lib/i18n/formato";

export async function generateMetadata(): Promise<Metadata> {
  const idioma = await getIdioma();
  const t = TEXTOS_FIRASA[idioma];
  return { title: t.titulo, description: t.descripcionMeta, alternates: alternativas("/firasa", idioma) };
}

/** Firasa (علم الفراسة): la lectura árabe del carácter en el rostro, con una foto de frente. */
export default async function PaginaFirasa() {
  await requerirUsuario();
  const [perfil, comun, idioma] = await Promise.all([getPerfil(), getT(), getIdioma()]);
  const t = TEXTOS_FIRASA[idioma];
  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <PortadaProducto clave="firasa" />
      <div>
        <p className="text-sm uppercase tracking-[0.3em] text-violeta-suave">{t.seccion}</p>
        <h1 className="font-display text-4xl font-semibold">{t.titulo}</h1>
        <p className="mt-2 text-texto-suave">
          {t.intro} {plantilla(comun.comun.cuesta, { n: COSTOS.firasa, unidad: comun.comun.creditos })}{" "}
          {perfil?.ilimitado ? comun.comun.tuCuentaIlimitada : plantilla(comun.comun.tienesCreditos, { n: perfil?.creditos ?? 0 })}
        </p>
      </div>

      <details className="tarjeta p-5">
        <summary className="cursor-pointer font-display text-xl">{t.rasgosTitulo}</summary>
        <dl className="mt-4 grid gap-3 sm:grid-cols-2">
          {t.rasgos.map((r) => (
            <div key={r.nombre} className="rounded-xl border border-borde p-3 text-sm">
              <dt className="font-semibold text-oro-suave">{r.nombre}</dt>
              <dd className="mt-1 text-texto-suave">{r.texto}</dd>
            </div>
          ))}
        </dl>
      </details>

      <div className="tarjeta p-6">
        <FormularioLectura accion={accionFirasa} textoBoton={t.leer} textoCargando={t.subiendo}>
          <ol className="grid gap-3 text-sm text-texto-suave sm:grid-cols-3">
            {t.pasos.map((p, i) => (
              <li key={i} className="rounded-xl border border-borde bg-white/[0.02] p-3">
                <span className="font-display text-lg text-oro">{i + 1}</span>
                <p className="mt-1">{p}</p>
              </li>
            ))}
          </ol>
          <CapturaPalma variante="rostro" textosCaptura={t.camara} />
          <p className="text-xs text-texto-suave">🔒 {t.privacidad}</p>
          <div>
            <label className="etiqueta" htmlFor="pregunta">{t.pregunta}</label>
            <textarea id="pregunta" name="pregunta" rows={2} maxLength={300} className="campo" />
          </div>
          <p className="text-xs text-texto-suave">{t.marco}</p>
        </FormularioLectura>
      </div>

      <details className="tarjeta p-6">
        <summary className="cursor-pointer font-display text-xl text-oro-suave">{t.comoTitulo}</summary>
        <p className="mt-4 text-sm text-texto-suave">{t.comoTexto}</p>
      </details>
    </div>
  );
}
