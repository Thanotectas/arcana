"use client";

import { useEffect, useMemo, useState } from "react";
import { LOCALE_INTL, type Idioma } from "@/lib/i18n/idiomas";
import { COLORES_NUMERO, DIAS_NUMERO, GRAHA_NUMERO, calcularAnk, fechaValida, type Numero } from "@/lib/ank-jyotish/calculo";
import { TEXTOS_ANK } from "@/lib/ank-jyotish/textos";

const GUARDADA = "arcana-ank";

function hoyLocal() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** Nombre del día de la semana en el idioma (0 = domingo; el 7 de enero de 2024 fue domingo). */
function nombreDia(d: number, idioma: Idioma) {
  return new Date(Date.UTC(2024, 0, 7 + d, 12)).toLocaleDateString(LOCALE_INTL[idioma], { weekday: "long", timeZone: "UTC" });
}

/** Calculadora de Ank Jyotish: Mulank, Bhagyank y Namank con su graha, días, colores y números de la suerte. */
export function AnkJyotish({ idioma }: { idioma: Idioma }) {
  const t = TEXTOS_ANK[idioma];
  const [fecha, setFecha] = useState("");
  const [nombre, setNombre] = useState("");
  const [vista, setVista] = useState<{ fecha: string; nombre: string } | null>(null);
  const [hoy, setHoy] = useState("");

  useEffect(() => {
    const h = hoyLocal();
    // La fecha de hoy y lo guardado solo existen en el navegador.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setHoy(h);
    const q = new URLSearchParams(window.location.search);
    let f = q.get("f") ?? "";
    let n = q.get("n") ?? "";
    if (!f) {
      try {
        const g = JSON.parse(localStorage.getItem(GUARDADA) ?? "{}") as { f?: string; n?: string };
        f = g.f ?? "";
        n = g.n ?? "";
      } catch {
        /* sin almacenamiento */
      }
    }
    if (fechaValida(f, h)) {
      setFecha(f);
      setNombre(n);
      setVista({ fecha: f, nombre: n });
    }
  }, []);

  function ver(e: React.FormEvent) {
    e.preventDefault();
    if (!fechaValida(fecha, hoy || hoyLocal())) return;
    setVista({ fecha, nombre });
    try {
      localStorage.setItem(GUARDADA, JSON.stringify({ f: fecha, n: nombre }));
    } catch {
      /* sin almacenamiento */
    }
  }

  const r = useMemo(() => (vista ? calcularAnk(vista.fecha, vista.nombre) : null), [vista]);

  const bloque = (n: Numero, titulo: string, sub: string, extra?: string) => (
    <div key={titulo} className="tarjeta flex flex-col items-center p-5 text-center">
      <p className="font-display text-2xl text-oro-suave">{titulo}</p>
      <p className="text-xs text-texto-suave">{sub}</p>
      <p className="my-3 font-display text-7xl leading-none text-texto [font-variant-numeric:lining-nums]">{n}</p>
      <p className="text-sm font-medium text-violeta-suave">
        {t.etiquetas.graha}: {t.grahas[GRAHA_NUMERO[n]]}
      </p>
      <p className="mt-2 text-sm text-texto-suave">{t.numeros[n]}</p>
      {extra && <p className="mt-2 text-xs text-texto-suave/80 [font-variant-numeric:lining-nums]">{extra}</p>}
    </div>
  );

  return (
    <div className="space-y-6">
      <form onSubmit={ver} className="mx-auto grid max-w-xl gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <div>
          <label htmlFor="ank-fecha" className="etiqueta">{t.etiquetaFecha}</label>
          <input id="ank-fecha" type="date" className="campo" value={fecha} max={hoy || undefined} min="1900-01-01" onChange={(e) => setFecha(e.target.value)} required dir="ltr" />
        </div>
        <div>
          <label htmlFor="ank-nombre" className="etiqueta">{t.etiquetaNombre}</label>
          <input id="ank-nombre" type="text" className="campo" value={nombre} maxLength={60} onChange={(e) => setNombre(e.target.value)} placeholder={t.ayudaNombre} dir="ltr" autoComplete="given-name" />
        </div>
        <button type="submit" className="boton boton-primario">{t.boton}</button>
      </form>

      {r && vista && (
        <div key={`${vista.fecha}-${vista.nombre}`} className="space-y-6 aparecer">
          <div className={`grid gap-4 ${r.namank ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
            {bloque(r.mulank, t.bloques.mulank[0], t.bloques.mulank[1])}
            {bloque(r.bhagyank, t.bloques.bhagyank[0], t.bloques.bhagyank[1])}
            {r.namank && bloque(r.namank.numero, t.bloques.namank[0], t.bloques.namank[1], `${t.etiquetas.total}: ${r.namank.total}`)}
          </div>

          <div className="tarjeta p-5">
            <p className="font-display text-xl">{t.armonia.titulo}</p>
            <p className="mt-1 text-texto-suave">{t.armonia[r.armonia]}</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="tarjeta p-5">
              <p className="etiqueta">{t.etiquetas.suerte}</p>
              <p className="mt-2 flex gap-2">
                {r.suerte.map((n) => (
                  <span key={n} className="flex h-10 w-10 items-center justify-center rounded-full border border-oro/50 font-display text-xl text-oro-suave [font-variant-numeric:lining-nums]">{n}</span>
                ))}
              </p>
            </div>
            <div className="tarjeta p-5">
              <p className="etiqueta">{t.etiquetas.dias}</p>
              <p className="mt-2 capitalize text-texto">{DIAS_NUMERO[r.mulank].map((d) => nombreDia(d, idioma)).join(" · ")}</p>
            </div>
            <div className="tarjeta p-5">
              <p className="etiqueta">{t.etiquetas.colores}</p>
              <p className="mt-2 flex flex-wrap gap-3">
                {COLORES_NUMERO[r.mulank].map((c) => (
                  <span key={c.clave} className="flex items-center gap-2 text-texto">
                    <span className="h-5 w-5 rounded-full border border-white/20" style={{ background: c.hex }} aria-hidden />
                    {t.colores[c.clave]}
                  </span>
                ))}
              </p>
            </div>
          </div>
          <p className="text-center text-xs text-texto-suave">{t.aviso}</p>
        </div>
      )}
    </div>
  );
}
