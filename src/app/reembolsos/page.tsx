import type { Metadata } from "next";
import { alternativas } from "@/lib/i18n/rutas";
import { getIdioma } from "@/lib/i18n/servidor";
import { fechaLarga, plantilla } from "@/lib/i18n/formato";
import { ACTUALIZADO_LEGAL, CORREO_CONTACTO, TEXTOS_LEGALES_EXTRA } from "@/lib/legal/textos";

export async function generateMetadata(): Promise<Metadata> {
  const idioma = await getIdioma();
  const t = TEXTOS_LEGALES_EXTRA[idioma].reembolsos;
  return { title: t.meta.titulo, description: t.meta.descripcion, alternates: alternativas("/reembolsos", idioma) };
}

/** Política de reembolsos: créditos no usados y Círculo dentro de 14 días, lecturas fallidas, cómo pedirlo. */
export default async function Reembolsos() {
  const idioma = await getIdioma();
  const x = TEXTOS_LEGALES_EXTRA[idioma];
  const t = x.reembolsos;
  return (
    <article className="prosa mx-auto max-w-3xl">
      <h1 className="font-display text-4xl font-semibold text-oro-suave">{t.titulo}</h1>
      <p>{x.actualizado}: {fechaLarga(ACTUALIZADO_LEGAL, idioma)}.</p>
      <p>{t.intro}</p>
      {t.secciones.map((s) => (
        <section key={s.titulo}>
          <h2>{s.titulo}</h2>
          <p>{plantilla(s.texto, { correo: CORREO_CONTACTO })}</p>
        </section>
      ))}
    </article>
  );
}
