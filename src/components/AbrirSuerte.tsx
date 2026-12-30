import Link from "next/link";
import { LockKeyhole } from "lucide-react";
import { accionPagarSuerte } from "@/lib/suerte/acciones";
import { separarSuerte } from "@/lib/suerte/anexo";
import type { PrecioSuerte } from "@/lib/suerte/servidor";
import type { MomentoSuerte } from "@/lib/suerte/oferta";
import { Aviso } from "./Aviso";
import { BotonEnviar } from "./BotonEnviar";

export const TRAE_COMPLETA = ["Todas las figuras de tu vaso, una por una", "Amor, trabajo y dinero", "Viajes, casa y familia", "Tu 2027 por meses, con un consejo para cada etapa"];

const AVISO_PAGO: Record<string, string> = {
  cancelado: "No se hizo ningún cobro. Tu vaso sigue aquí para cuando quieras.",
  error: "El pago no se pudo abrir y no se cobró nada. Inténtalo otra vez en un momento.",
  cerrado: "En este momento no se puede pagar esta lectura. No se cobró nada.",
};

/** Debajo de la primera parte: qué trae la lectura completa, cuánto cuesta hoy y el botón para abrirla. */
export function AbrirSuerte({ id, texto, precio, momento, app, ilimitado, pago }: { id: string; texto: string; precio: PrecioSuerte | null; momento: MomentoSuerte; app: boolean; ilimitado: boolean; pago?: string }) {
  const { marcas, legible } = separarSuerte(texto);
  if (!legible) {
    return (
      <section className="tarjeta space-y-3 p-6">
        <p>Con esta foto no se alcanza a leer tu vaso, así que no hay nada que pagar.</p>
        <Link href="/suerte#foto" className="boton boton-primario">Subir otra foto</Link>
      </section>
    );
  }
  const otras = marcas.length - 1;
  return (
    <section id="completa" className="tarjeta space-y-5 border-oro/50 bg-oro/5 p-6 sm:p-8">
      {pago && AVISO_PAGO[pago] && <Aviso tipo="info">{AVISO_PAGO[pago]}</Aviso>}
      <div className="space-y-2">
        <h2 className="flex items-center gap-2 font-display text-3xl font-semibold text-oro-suave">
          <LockKeyhole className="h-6 w-6 shrink-0" aria-hidden /> Tu 2027 completo
        </h2>
        {otras > 0 && <p>{otras === 1 ? "En tu vaso hay una figura más por leer." : `En tu vaso hay ${otras} figuras más por leer.`}</p>}
      </div>
      <ul className="space-y-2 text-sm">
        {TRAE_COMPLETA.map((x) => (
          <li key={x} className="flex gap-3"><span className="text-oro" aria-hidden>✦</span>{x}</li>
        ))}
      </ul>
      {ilimitado || precio ? (
        <form action={accionPagarSuerte} className="space-y-3">
          <input type="hidden" name="id" value={id} />
          {precio && (
            <p className="flex flex-wrap items-baseline gap-x-3">
              <span className="font-display text-4xl font-semibold text-oro [font-variant-numeric:lining-nums]">{precio.texto}</span>
              {precio.antes && <span className="text-texto-suave"><s>{precio.antes}</s></span>}
              {precio.antes && momento === "oferta" && <span className="text-sm text-texto-suave">solo hoy, 1 de enero</span>}
            </p>
          )}
          <BotonEnviar className="boton boton-primario w-full" cargando="Abriendo…">{ilimitado ? "Abrir la lectura completa (tu cuenta no paga)" : "Leer mi 2027 completo"}</BotonEnviar>
          <p className="text-xs text-texto-suave">
            Un solo pago, sin suscripción. Los créditos de regalo no cubren esta lectura. {precio?.moneda === "USD" ? "Se paga con PayPal." : "Se paga con Bold: tarjeta, PSE o Nequi."}
          </p>
        </form>
      ) : (
        <p className="text-sm text-texto-suave">{app ? "La lectura completa todavía no está disponible en la app." : "La lectura completa no está disponible en este momento desde tu país."}</p>
      )}
      <p className="text-xs text-texto-suave">Es una tradición para mirar el año con ilusión, no una certeza.</p>
    </section>
  );
}
