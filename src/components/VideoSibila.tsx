"use client";

import { RetratoSibila } from "./RetratoSibila";

/**
 * Sibila «en vivo», pero solo para la persona: la toma del almanaque (quieta y hablando, de la misma foto),
 * con su insignia EN VIVO. Mientras habla (nivel de su voz en la llamada, o mientras escribe en el chat) aparece la
 * toma en la que habla; cuando escucha, respira, parpadea y las velas se mueven.
 */
export function VideoSibila({
  nivel,
  etiqueta,
  alt,
  className = "",
  children,
}: {
  nivel: number;
  etiqueta: string;
  alt: string;
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <div role="img" aria-label={alt} className={`relative overflow-hidden rounded-2xl border border-oro/30 bg-black shadow-lg ${className}`}>
      <RetratoSibila nivel={nivel} video="2" toma="almanaque" encuadre="50% 28%" />
      <span className="absolute left-3 top-3 flex items-center gap-1.5 rounded-md bg-peligro px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white shadow">
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" aria-hidden />
        {etiqueta}
      </span>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/60 to-transparent" aria-hidden />
      {children}
    </div>
  );
}
