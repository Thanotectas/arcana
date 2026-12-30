"use client";

import Link from "next/link";
import { useState } from "react";
import { Loader2, LockKeyhole } from "lucide-react";
import { Markdown } from "@/components/Markdown";
import { TEXTOS_MITADES } from "@/lib/mitades/textos";
import type { MercadoMitades } from "@/lib/mitades/tipos";

/** El mensaje para los dos: se escribe en vivo la primera vez y queda guardado para ambos. */
export function MensajeSibila({ codigo, idioma, guardado, conCuenta, rutaCuenta, rutaCompleta }: { codigo: string; idioma: MercadoMitades; guardado: string | null; conCuenta: boolean; rutaCuenta: string; rutaCompleta: string }) {
  const t = TEXTOS_MITADES[idioma].sibila;
  const [texto, setTexto] = useState(conCuenta ? (guardado ?? "") : "");
  const [estado, setEstado] = useState<"quieto" | "escribiendo" | "error" | "tope">("quieto");

  async function abrir() {
    setEstado("escribiendo");
    setTexto("");
    try {
      const r = await fetch(`/api/mitades/${codigo}/mensaje`, { method: "POST" });
      if (r.status === 403) return setEstado("tope");
      if (!r.ok || !r.body) throw new Error(String(r.status));
      const lector = r.body.pipeThrough(new TextDecoderStream()).getReader();
      for (let acumulado = ""; ; ) {
        const { done, value } = await lector.read();
        if (done) break;
        acumulado += value;
        setTexto(acumulado);
      }
      setEstado("quieto");
    } catch {
      setTexto("");
      setEstado("error");
    }
  }

  return (
    <section className="tarjeta space-y-4 border-oro/40 bg-gradient-to-b from-violeta/15 to-transparent p-5 sm:p-6">
      <div className="flex items-center gap-4">
        {/* eslint-disable-next-line @next/next/no-img-element -- foto fija y pequeña */}
        <img src="/marca/sibila/base.jpg" alt="Sibila" width={64} height={64} className="h-16 w-16 shrink-0 rounded-full border-2 border-oro object-cover" />
        <h2 className="font-display text-2xl font-semibold leading-tight text-oro-suave">{t.titulo}</h2>
      </div>
      {texto ? (
        <div aria-live="polite">
          <Markdown texto={texto} />
          {estado === "escribiendo" && <span className="cursor-escritura" aria-hidden />}
        </div>
      ) : (
        <>
          <p className="text-sm text-texto-suave">{t.texto}</p>
          {estado === "tope" ? (
            <p className="text-sm">{t.tope} <Link href={rutaCompleta} className="text-oro-suave underline">{t.topeEnlace}</Link></p>
          ) : conCuenta ? (
            <button type="button" onClick={abrir} disabled={estado === "escribiendo"} aria-busy={estado === "escribiendo"} className="boton boton-primario w-full">
              {estado === "escribiendo" ? <><Loader2 className="h-4 w-4 animate-spin" aria-hidden />{t.escribiendo}</> : t.abrir}
            </button>
          ) : (
            <a href={rutaCuenta} className="boton boton-primario w-full"><LockKeyhole className="h-4 w-4" aria-hidden />{t.conCuenta}</a>
          )}
          {estado === "error" && <p role="alert" className="text-sm text-peligro">{t.error}</p>}
        </>
      )}
    </section>
  );
}
