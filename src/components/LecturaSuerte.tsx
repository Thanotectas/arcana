"use client";

import { useState, type ReactNode } from "react";
import { FotoAnotada } from "./FotoAnotada";
import { LecturaEnVivo } from "./LecturaEnVivo";
import { separarSuerte, sinAnexo } from "@/lib/suerte/anexo";
import type { MarcaHuevo, SenalHuevo } from "@/lib/oraculos/huevo";

const COLOR: Record<SenalHuevo, string> = { yema: "#f2b134", burbujas: "#8fc7ff", hilos: "#c9d6f2", clara: "#b9a8e8", manchas: "#c9d6f2", figura: "#f1d99a" };

/** El huevo de Año Nuevo: la foto con sus figuras numeradas, la lectura y, si falta, el bloque para abrirla completa. */
export function LecturaSuerte({ id, estadoInicial, textoInicial, urlFoto, children }: { id: string; estadoInicial: "pendiente" | "generando" | "lista" | "error"; textoInicial: string | null; urlFoto: string | null; children?: ReactNode }) {
  const [marcas, setMarcas] = useState<MarcaHuevo[]>(() => (textoInicial ? separarSuerte(textoInicial).marcas : []));
  const [activa, setActiva] = useState<number | null>(null);
  return (
    <div className="grid gap-6 [font-variant-numeric:lining-nums] md:grid-cols-[minmax(0,320px)_1fr]">
      <aside className="space-y-2 md:sticky md:top-24 md:self-start">
        <h2 className="text-xs uppercase tracking-[0.25em] text-violeta-suave">{marcas.length ? "Lo que hay en tu vaso" : "Tu vaso"}</h2>
        {marcas.length > 0 && <p className="text-xs text-texto-suave">Toca un número para encontrar cada figura en tu foto.</p>}
        {urlFoto && <FotoAnotada<MarcaHuevo> urlFoto={urlFoto} alt="Tu vaso de Año Nuevo" marcas={marcas} activa={activa} elegir={setActiva} color={(m) => COLOR[m.tipo]} />}
      </aside>
      <div className="space-y-6">
        <section className="tarjeta p-6 sm:p-8">
          <LecturaEnVivo
            id={id}
            estadoInicial={estadoInicial}
            textoInicial={textoInicial}
            transformar={sinAnexo}
            alTexto={(texto, terminado) => {
              if (terminado) setMarcas(separarSuerte(texto).marcas);
            }}
          />
        </section>
        {children}
      </div>
    </div>
  );
}
