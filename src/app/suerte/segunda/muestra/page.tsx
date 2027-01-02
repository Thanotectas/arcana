import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { InvitacionSegunda } from "@/components/InvitacionSegunda";
import { SegundaSuerte } from "@/components/SegundaSuerte";
import { esTema } from "@/lib/suerte/segunda";
import { FAMILIAS, TEXTOS, type Familia } from "@/lib/suerte/segunda-textos";

export const metadata: Metadata = { title: "Muestra de la segunda parte", robots: { index: false, follow: false } };

/** Solo en vistas previas (en producción da 404): las dos pantallas con datos inventados, sin cuenta. ?f=barco&fase=cita|abierta&tema=amor */
export default async function PaginaMuestra({ searchParams }: { searchParams: Promise<{ f?: string; fase?: string; tema?: string }> }) {
  if (process.env.VERCEL_ENV === "production") notFound();
  const { f, fase, tema } = await searchParams;
  const familia: Familia = (FAMILIAS as readonly string[]).includes(f ?? "") ? (f as Familia) : "barco";
  return (
    <article lang="es" dir="ltr" className="mx-auto max-w-4xl space-y-6 [font-variant-numeric:lining-nums]">
      {fase === "cita" ? (
        <InvitacionSegunda id="muestra" familia={familia} dia="15 de enero" mediaLuna luna={0.8} temaInicial={esTema(tema) ? tema : null} correo calendario="#" otroCalendario="#" />
      ) : (
        <>
          <header>
            <p className="text-sm uppercase tracking-[0.3em] text-violeta-suave">Segunda parte</p>
            <h1 className="font-display text-4xl font-semibold">Lo que acompaña a {TEXTOS[familia].figura}</h1>
          </header>
          <SegundaSuerte id="muestra" familia={familia} nombre={null} tema={esTema(tema) ? tema : null} respuestaInicial={null} luna={0.25} mediaLuna urlFoto={null} />
        </>
      )}
    </article>
  );
}
