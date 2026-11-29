import type { Metadata } from "next";
import { getIdioma, getT } from "@/lib/i18n/servidor";
import { fechaLarga, plantilla } from "@/lib/i18n/formato";
import { ACTUALIZADO_LEGAL, CORREO_CONTACTO, TEXTOS_LEGALES_EXTRA } from "@/lib/legal/textos";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t.legal.terminos.titulo };
}

export default async function Terminos() {
  const [t, idioma] = await Promise.all([getT(), getIdioma()]);
  const extra = TEXTOS_LEGALES_EXTRA[idioma].terminos;
  // La sección 3 (créditos y pagos) va con los procesadores actuales y el enlace a precios; luego quién presta el
  // servicio, reembolsos y ley aplicable.
  const secciones = [...t.legal.terminos.secciones.map((s, i) => (i === 2 ? { ...s, texto: extra.pagos } : s)), ...extra.extra];
  return (
    <article className="prosa mx-auto max-w-3xl">
      <h1 className="font-display text-4xl font-semibold text-oro-suave">{t.legal.terminos.titulo}</h1>
      <p>{t.legal.terminos.actualizado}: {fechaLarga(ACTUALIZADO_LEGAL, idioma)}.</p>
      {secciones.map((s) => (
        <section key={s.titulo}>
          <h2>{s.titulo}</h2>
          <p>{plantilla(s.texto, { correo: CORREO_CONTACTO })}</p>
        </section>
      ))}
    </article>
  );
}
