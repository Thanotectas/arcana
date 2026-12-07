"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { cartaDelTest } from "@/lib/seo/test-carta";

/**
 * Las 6 preguntas del test, una por pantalla, en el idioma de la página (los textos llegan del servidor, en el
 * mismo orden que PREGUNTAS: la carta se calcula con el índice de cada opción). Al terminar lleva al resultado.
 */
export function TestCarta({
  invitacion,
  preguntas,
  textos,
}: {
  invitacion?: string | null;
  preguntas: { texto: string; opciones: string[] }[];
  textos: { pregunta: string; atras: string; eligiendo: string };
}) {
  const router = useRouter();
  const [respuestas, setRespuestas] = useState<number[]>([]);
  const [revelando, setRevelando] = useState(false);
  const i = respuestas.length;
  const pregunta = preguntas[i];

  function elegir(op: number) {
    const nuevas = [...respuestas, op];
    setRespuestas(nuevas);
    if (nuevas.length === preguntas.length) {
      setRevelando(true);
      const carta = cartaDelTest(nuevas);
      const q = new URLSearchParams({ mia: "1" });
      if (invitacion) q.set("inv", invitacion);
      setTimeout(() => router.push(`/que-carta-eres/${carta}?${q}`), 1600);
    }
  }

  if (revelando || !pregunta) {
    return (
      <div className="tarjeta flex flex-col items-center gap-4 p-10 text-center">
        {/* eslint-disable-next-line @next/next/no-img-element -- dorso estático */}
        <img src="/cartas/arcana/dorso.webp" alt="" className="w-32 animate-pulse rounded-xl border border-oro/50" />
        <p className="font-display text-2xl">{textos.eligiendo}</p>
      </div>
    );
  }

  return (
    <div className="tarjeta space-y-5 p-6 sm:p-8">
      <div className="flex items-center justify-between text-xs text-texto-suave">
        <span>{textos.pregunta.replace("{n}", String(i + 1)).replace("{total}", String(preguntas.length))}</span>
        {i > 0 && (
          <button type="button" onClick={() => setRespuestas(respuestas.slice(0, -1))} className="hover:text-texto">{textos.atras}</button>
        )}
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-borde">
        <div className="h-full rounded-full bg-oro transition-all" style={{ width: `${(i / preguntas.length) * 100}%` }} />
      </div>
      <h2 className="font-display text-3xl">{pregunta.texto}</h2>
      <div className="grid gap-3">
        {pregunta.opciones.map((o, j) => (
          <button
            key={o}
            type="button"
            onClick={() => elegir(j)}
            className="rounded-2xl border border-borde px-5 py-4 text-start transition hover:-translate-y-0.5 hover:border-oro/60 hover:bg-oro/5"
          >
            {o}
          </button>
        ))}
      </div>
    </div>
  );
}
