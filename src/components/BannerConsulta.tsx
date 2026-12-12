import Link from "next/link";
import { MessageCircle, Phone } from "lucide-react";
import type { Diccionario } from "@/lib/i18n/diccionarios";

/** Banner de la consulta con Sibila: lo primero que se ve en la portada y en el inicio. */
export function BannerConsulta({ t }: { t: Diccionario }) {
  const tx = t.consulta;
  return (
    <section className="tarjeta aparecer relative overflow-hidden border-oro/50 bg-gradient-to-br from-violeta/25 via-superficie to-oro/10 p-5 sm:p-7">
      <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:text-start">
        <span className="relative shrink-0">
          <span className="absolute inset-0 animate-ping rounded-full bg-oro/20" aria-hidden />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/marca/sibila/base.jpg" alt={tx.sibila} className="relative h-24 w-24 rounded-full border-2 border-oro object-cover sm:h-28 sm:w-28" />
          <span className="absolute bottom-1 right-1 h-4 w-4 rounded-full border-2 border-superficie bg-exito" aria-hidden />
        </span>
        <div className="flex-1">
          <p className="text-xs uppercase tracking-[0.3em] text-exito">● {tx.bannerEtiqueta}</p>
          <h2 className="font-display mt-1 text-3xl font-semibold text-oro-suave sm:text-4xl">{tx.bannerTitulo}</h2>
          <p className="mt-2 text-texto-suave">{tx.bannerTexto}</p>
        </div>
        <div className="flex w-full flex-col gap-2 sm:w-auto">
          <Link href="/consulta" className="boton boton-primario whitespace-nowrap">
            <MessageCircle className="h-4 w-4" aria-hidden />
            {tx.bannerChat}
          </Link>
          <Link href="/consulta?modo=voz" className="boton boton-secundario whitespace-nowrap">
            <Phone className="h-4 w-4" aria-hidden />
            {tx.bannerLlamar}
          </Link>
        </div>
      </div>
    </section>
  );
}
