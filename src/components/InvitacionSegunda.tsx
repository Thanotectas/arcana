"use client";

import { useState, useTransition } from "react";
import { CalendarPlus } from "lucide-react";
import { accionGuardarTema } from "@/lib/suerte/segunda-acciones";
import { NOMBRE_TEMA, TEMAS, TEXTOS, type Familia, type Tema } from "@/lib/suerte/segunda-textos";
import { EscenaSegunda } from "./EscenaSegunda";

/** Debajo de la primera lectura: la cita para volver. La persona deja un tema guardado bajo su figura. */
export function InvitacionSegunda({ id, familia, dia, mediaLuna, luna, temaInicial, correo, calendario, otroCalendario }: { id: string; familia: Familia; dia: string; mediaLuna: boolean; luna: number; temaInicial: Tema | null; correo: boolean; calendario: string; otroCalendario: string }) {
  const [tema, setTema] = useState<Tema | null>(temaInicial);
  const [, guardar] = useTransition();
  const t = TEXTOS[familia];
  const elegir = (x: Tema) => {
    setTema(x);
    guardar(() => accionGuardarTema(id, x));
  };
  return (
    <section id="segunda" className="tarjeta mx-auto max-w-2xl overflow-hidden border-violeta/40">
      <EscenaSegunda familia={familia} fase="espera" luna={luna} corta />
      <div className="space-y-5 p-6 sm:p-8">
        <div className="space-y-2">
          <h2 className="sg-titulo">El {dia} vemos qué acompaña a {t.figura}</h2>
          <p className="sg-texto">{t.espera} {mediaLuna ? "Esa noche, con la luna a la mitad, se deja ver." : "Ese día se deja ver."} Es gratis.</p>
        </div>
        <div className="space-y-3">
          <h3 className="font-semibold text-oro-suave">¿Qué quieres mirar ese día?</h3>
          <div className="sg-temas">
            {TEMAS.map((x) => <button key={x} type="button" className="sg-tema" aria-pressed={tema === x} onClick={() => elegir(x)}>{NOMBRE_TEMA[x]}</button>)}
          </div>
          {tema && <p key={tema} className="sg-entra text-sm" role="status">Queda guardado junto a {t.figura} hasta el {dia}.</p>}
        </div>
        <div className="space-y-3 border-t border-borde pt-4 text-sm">
          {correo && <p>Ese día te escribo a tu correo.</p>}
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            <a href={calendario} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center gap-2 text-oro-suave underline"><CalendarPlus className="h-4 w-4" aria-hidden /> Ponerlo en Google Calendar</a>
            <a href={otroCalendario} className="inline-flex min-h-11 items-center text-oro-suave underline">Otro calendario</a>
          </div>
        </div>
      </div>
    </section>
  );
}
