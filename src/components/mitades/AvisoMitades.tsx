import Link from "next/link";
import { getIdioma } from "@/lib/i18n/servidor";
import { mercadosEncendidos } from "@/lib/mitades/interruptor";
import { MUESTRA } from "@/lib/mitades/muestra";
import { TEXTOS_MITADES } from "@/lib/mitades/textos";
import { Moneda } from "./Moneda";

/** Invitación a «Dos mitades» en otras páginas. Si está apagada en el idioma de la persona, no aparece. */
export async function AvisoMitades() {
  const actual = await getIdioma();
  const idioma = (await mercadosEncendidos()).find((m) => m === actual);
  if (!idioma) return null;
  const t = TEXTOS_MITADES[idioma].banner;
  return (
    <Link href="/mitades" className="tarjeta tarjeta-modulo flex flex-col items-center gap-4 border-oro/50 bg-gradient-to-br from-violeta/20 to-oro/10 p-5 text-center sm:flex-row sm:text-start">
      <span className="w-28 shrink-0"><Moneda a={MUESTRA[idioma]} b={null} idioma={idioma} etiqueta="" className="w-28" /></span>
      <span className="flex-1">
        <span className="font-display block text-2xl font-semibold text-oro-suave">{t.titulo}</span>
        <span className="mt-1 block text-sm text-texto-suave">{t.texto}</span>
      </span>
      <span className="boton boton-primario whitespace-nowrap">{t.boton}</span>
    </Link>
  );
}
