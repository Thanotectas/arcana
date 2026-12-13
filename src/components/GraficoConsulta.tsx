"use client";

import { useEffect, useState } from "react";
import { GraficoEnVivo } from "./GraficoEnVivo";
import type { GraficoVivo } from "@/lib/en-vivo-graficos";

/** Lo ya calculado, para no volver a pedirlo cada vez que el chat se redibuja. */
const calculados = new Map<string, Promise<GraficoVivo | null>>();

export function pedirGrafico(tipo: string, texto: string) {
  const clave = `${tipo}|${texto}`;
  let p = calculados.get(clave);
  if (!p) {
    p = fetch("/api/consulta/grafico", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ tipo, texto }) })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { grafico?: GraficoVivo } | null) => d?.grafico ?? null)
      .catch(() => null);
    calculados.set(clave, p);
  }
  return p;
}

/**
 * La carta astral, la revolución solar, el cielo de hoy o la sinastría que Sibila dibuja en la consulta: la rueda
 * animada del directo (signos, luego planeta por planeta, luego los aspectos), calculada en el servidor.
 */
export function GraficoConsulta({ tipo, texto, grafico: dado = null }: { tipo: string; texto: string; grafico?: GraficoVivo | null }) {
  const [grafico, setGrafico] = useState<GraficoVivo | null>(dado);
  useEffect(() => {
    if (dado) return;
    let vivo = true;
    void pedirGrafico(tipo, texto).then((g) => {
      if (vivo) setGrafico(g);
    });
    return () => {
      vivo = false;
    };
  }, [tipo, texto, dado]);
  if (!grafico) return <div className="mx-auto my-2 aspect-square w-full max-w-[300px] animate-pulse rounded-full border border-oro/20 bg-oro/5" aria-hidden />;
  return (
    <div className="my-2 animate-[aparecer_0.6s_ease-out]">
      <GraficoEnVivo grafico={grafico} tamano="min(300px, 70vw)" leyenda={false} />
    </div>
  );
}
