"use client";

import { useEffect, useMemo, useState } from "react";
import { LOCALE_INTL, type Idioma } from "@/lib/i18n/idiomas";
import { CICLOS, calcularBiorritmo, fechaNacimientoValida, serie, type Ciclo, type Estado } from "@/lib/biorritmo/calculo";
import { TEXTOS_BIORRITMO } from "@/lib/biorritmo/textos";

const COLOR: Record<Ciclo, string> = { energia: "#fb7185", emociones: "#a78bfa", mente: "#f1d99a" };
const GUARDADA = "arcana-biorritmo";
const ANCHO = 640;
const ALTO = 280;
const DESDE = -10;
const HASTA = 20;

/** Fecha de hoy en el calendario de quien mira (AAAA-MM-DD). */
function hoyLocal() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

const grupo = (e: Estado) => (e === "cambio" ? "cambio" : e === "alto" || e === "subiendo" ? "arriba" : "abajo");

/** Calculadora de biorritmo: la fecha de nacimiento, las tres ondas de ±2 semanas y el consejo de cada ciclo hoy. */
export function Biorritmo({ idioma }: { idioma: Idioma }) {
  const t = TEXTOS_BIORRITMO[idioma];
  const [fecha, setFecha] = useState("");
  const [vista, setVista] = useState<string | null>(null);
  const [hoy, setHoy] = useState("");

  // La fecha se recuerda en este navegador (y llega por ?f= cuando alguien comparte el enlace).
  useEffect(() => {
    const h = hoyLocal();
    // La fecha de hoy y la guardada solo existen en el navegador (no en el servidor).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setHoy(h);
    let inicial = new URLSearchParams(window.location.search).get("f") ?? "";
    if (!inicial) {
      try {
        inicial = localStorage.getItem(GUARDADA) ?? "";
      } catch {
        /* sin almacenamiento */
      }
    }
    if (fechaNacimientoValida(inicial, h)) {
      setFecha(inicial);
      setVista(inicial);
    }
  }, []);

  function ver(e: React.FormEvent) {
    e.preventDefault();
    if (!fechaNacimientoValida(fecha, hoy || hoyLocal())) return;
    setVista(fecha);
    try {
      localStorage.setItem(GUARDADA, fecha);
    } catch {
      /* sin almacenamiento */
    }
  }

  const r = useMemo(() => (vista && hoy ? calcularBiorritmo(vista, hoy) : null), [vista, hoy]);
  const puntos = useMemo(() => (vista && hoy ? serie(vista, hoy, DESDE, HASTA) : []), [vista, hoy]);
  const fmt = (f: string) => new Date(`${f}T12:00:00Z`).toLocaleDateString(LOCALE_INTL[idioma], { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
  const x = (i: number) => (i / (HASTA - DESDE)) * ANCHO;
  const y = (v: number) => ALTO / 2 - (v / 100) * (ALTO / 2 - 14);

  return (
    <div className="space-y-6">
      <form onSubmit={ver} className="mx-auto flex max-w-md flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label htmlFor="nacimiento" className="etiqueta">{t.etiquetaFecha}</label>
          <input id="nacimiento" type="date" className="campo" value={fecha} max={hoy || undefined} min="1900-01-01" onChange={(e) => setFecha(e.target.value)} required dir="ltr" />
        </div>
        <button type="submit" className="boton boton-primario">{t.boton}</button>
      </form>

      {r && vista && (
        <div key={vista} className="space-y-6 aparecer">
          <p className="text-center text-sm text-texto-suave [font-variant-numeric:lining-nums]">{t.diasVividos(r.dias.toLocaleString(LOCALE_INTL[idioma]))}</p>

          {/* Las tres ondas: dos semanas antes y tres después; la línea dorada es hoy. */}
          <div className="overflow-hidden rounded-2xl border border-borde bg-black/25 p-3">
            <svg viewBox={`0 0 ${ANCHO} ${ALTO}`} className="h-auto w-full" role="img" aria-label={t.titulo}>
              <line x1={0} x2={ANCHO} y1={ALTO / 2} y2={ALTO / 2} stroke="rgba(255,255,255,.15)" strokeDasharray="4 6" />
              {CICLOS.map((c) => (
                <path
                  key={c.id}
                  d={puntos.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(p.valores[c.id]).toFixed(1)}`).join(" ")}
                  fill="none"
                  stroke={COLOR[c.id]}
                  strokeWidth={3}
                  strokeLinecap="round"
                  className="biorritmo-onda"
                  pathLength={1}
                />
              ))}
              <line x1={x(-DESDE)} x2={x(-DESDE)} y1={8} y2={ALTO - 8} stroke="#f1d99a" strokeWidth={2} />
              <text x={x(-DESDE) + 6} y={20} fill="#f1d99a" fontSize={14}>{t.hoy}</text>
              {CICLOS.map((c) => (
                <circle key={c.id} cx={x(-DESDE)} cy={y(r.hoy[c.id].valor)} r={7} fill={COLOR[c.id]} stroke="#120b26" strokeWidth={2} />
              ))}
            </svg>
            <div className="mt-2 flex flex-wrap justify-center gap-4 text-sm">
              {CICLOS.map((c) => (
                <span key={c.id} className="flex items-center gap-2 text-texto-suave">
                  <span className="inline-block h-1 w-6 rounded-full" style={{ background: COLOR[c.id] }} />
                  {t.ciclos[c.id].nombre} <span className="text-xs opacity-70" dir="ltr">({c.dias})</span>
                </span>
              ))}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {CICLOS.map((c) => {
              const h = r.hoy[c.id];
              return (
                <div key={c.id} className="tarjeta space-y-1 p-4" style={{ borderColor: `${COLOR[c.id]}66` }}>
                  <p className="flex items-center justify-between gap-2">
                    <span className="font-display text-xl" style={{ color: COLOR[c.id] }}>{t.ciclos[c.id].nombre}</span>
                    <span className="text-2xl font-semibold [font-variant-numeric:lining-nums]" dir="ltr">{h.valor > 0 ? "+" : ""}{h.valor}%</span>
                  </p>
                  <p className="text-xs text-texto-suave">{t.ciclos[c.id].desc}</p>
                  <p className="pt-1 text-sm font-semibold text-oro-suave">{t.estados[h.estado]}</p>
                  <p className="text-sm text-texto-suave">{t.consejos[c.id][grupo(h.estado)]}</p>
                </div>
              );
            })}
          </div>

          <div className="tarjeta grid gap-4 p-5 text-center sm:grid-cols-2">
            <div>
              <p className="text-xs uppercase tracking-widest text-violeta-suave">{t.general}</p>
              <p className="mt-1 font-display text-4xl text-oro-suave [font-variant-numeric:lining-nums]" dir="ltr">{r.total > 0 ? "+" : ""}{r.total}%</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-widest text-violeta-suave">{t.mejorDia}</p>
              <p className="mt-1 font-display text-2xl text-texto first-letter:uppercase">{fmt(r.mejorDia.fecha)}</p>
            </div>
          </div>
          <p className="text-center text-xs text-texto-suave">{t.aviso}</p>
        </div>
      )}
    </div>
  );
}
