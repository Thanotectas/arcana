"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { plantilla } from "@/lib/i18n/formato";
import { LOCALE_INTL, type Idioma } from "@/lib/i18n/idiomas";
import { calcularVedicaGratis, type ResultadoVedicoGratis } from "@/lib/vedica/herramientas-accion";
import type { TextosHerramientasVedicas } from "@/lib/vedica/herramientas-textos";
import type { TextosAscendente } from "@/lib/herramientas/ascendente-textos";
import type { TextosVedica } from "@/lib/vedica/textos";
import type { FaseShani, PeriodoSadeSati } from "@/lib/vedica/sade-sati";

interface Lugar {
  nombre: string;
  region?: string;
  pais?: string;
  latitud: number;
  longitud: number;
  zonaHoraria: string;
}

const etiquetaLugar = (l: Lugar) => [l.nombre, l.region, l.pais].filter(Boolean).join(", ");

type Props = {
  idioma: Idioma;
  tipo: "manglik" | "sadesati";
  formulario: TextosAscendente["formulario"];
  textos: TextosHerramientasVedicas;
  vista: Pick<TextosVedica["vista"], "manglikEstados" | "manglikDetalle" | "manglikDetalleLuna" | "manglikAtenuado" | "manglikNota">;
  rashis: string[];
  nakshatras: string[];
};

/**
 * Calculadoras gratis de Manglik dosha y Sade Sati: fecha, hora (o «no sé») y lugar (buscado en Open-Meteo desde el
 * navegador, sin clave); el servidor calcula con el motor del Kundli.
 */
export function CalculadoraVedicaGratis({ idioma, tipo, formulario: f, textos, vista, rashis, nakshatras }: Props) {
  const t = tipo === "manglik" ? textos.manglik : textos.sadesati;
  const [fecha, setFecha] = useState("");
  const [hora, setHora] = useState("");
  const [horaDesconocida, setHoraDesconocida] = useState(false);
  const [texto, setTexto] = useState("");
  const [opciones, setOpciones] = useState<Lugar[]>([]);
  const [seleccion, setSeleccion] = useState<Lugar | null>(null);
  const [abierto, setAbierto] = useState(false);
  const [buscando, setBuscando] = useState(false);
  const [avisoLugar, setAvisoLugar] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [resultado, setResultado] = useState<ResultadoVedicoGratis | null>(null);
  const [calculando, iniciar] = useTransition();
  const temporizador = useRef<ReturnType<typeof setTimeout> | null>(null);
  const ultima = useRef(0);
  const bloque = useRef<HTMLDivElement>(null);

  useEffect(() => () => {
    if (temporizador.current) clearTimeout(temporizador.current);
  }, []);

  function buscar(valor: string) {
    if (temporizador.current) clearTimeout(temporizador.current);
    setAvisoLugar(null);
    if (valor.trim().length < 2) {
      setOpciones([]);
      return;
    }
    temporizador.current = setTimeout(async () => {
      const marca = ++ultima.current;
      setBuscando(true);
      try {
        const url = new URL("https://geocoding-api.open-meteo.com/v1/search");
        url.searchParams.set("name", valor.trim().slice(0, 64));
        url.searchParams.set("count", "6");
        url.searchParams.set("language", idioma);
        url.searchParams.set("format", "json");
        const res = await fetch(url);
        if (!res.ok) throw new Error(String(res.status));
        const json = (await res.json()) as { results?: { name: string; admin1?: string; country?: string; latitude: number; longitude: number; timezone?: string }[] };
        if (marca !== ultima.current) return;
        const lugares = (json.results ?? []).filter((r) => r.timezone).map((r) => ({ nombre: r.name, region: r.admin1, pais: r.country, latitud: r.latitude, longitud: r.longitude, zonaHoraria: r.timezone! }));
        setOpciones(lugares);
        setAbierto(true);
        setAvisoLugar(lugares.length ? null : f.sinResultados);
      } catch {
        if (marca === ultima.current) {
          setOpciones([]);
          setAvisoLugar(f.errorBusqueda);
        }
      } finally {
        if (marca === ultima.current) setBuscando(false);
      }
    }, 350);
  }

  function enviar(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!fecha || (!horaDesconocida && !hora)) return setError(f.errorDatos);
    if (!seleccion) return setError(f.errorLugar);
    iniciar(async () => {
      const r = await calcularVedicaGratis(
        { fecha, hora: horaDesconocida ? "12:00" : hora, horaDesconocida, latitud: seleccion.latitud, longitud: seleccion.longitud, zonaHoraria: seleccion.zonaHoraria },
        tipo,
      );
      if (!r.ok) return setError(r.error === "lugar" ? f.errorLugar : f.errorDatos);
      setResultado(r);
      requestAnimationFrame(() => bloque.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
    });
  }

  if (resultado) {
    return (
      <div ref={bloque} className="space-y-6 aparecer" aria-live="polite">
        {tipo === "manglik" ? (
          <ResultadoManglik r={resultado} t={textos.manglik} vista={vista} rashis={rashis} nakshatras={nakshatras} />
        ) : (
          <ResultadoSadeSati r={resultado} t={textos.sadesati} rashis={rashis} idioma={idioma} />
        )}
        <p className="text-center text-xs text-texto-suave">{textos.aviso}</p>
        <div className="text-center">
          <button type="button" className="boton boton-secundario" onClick={() => setResultado(null)}>
            {t.otraVez}
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={enviar} className="space-y-5" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="etiqueta" htmlFor="ved-fecha">{f.fecha}</label>
          <input id="ved-fecha" type="date" className="campo" min="1900-01-01" max="2100-12-31" value={fecha} onChange={(e) => setFecha(e.target.value)} required dir="ltr" />
        </div>
        <div>
          <label className="etiqueta" htmlFor="ved-hora">{f.hora}</label>
          <input id="ved-hora" type="time" className="campo" value={hora} disabled={horaDesconocida} onChange={(e) => setHora(e.target.value)} required={!horaDesconocida} dir="ltr" />
        </div>
      </div>
      <label className="flex items-start gap-2 text-sm text-texto-suave">
        <input type="checkbox" className="mt-1" checked={horaDesconocida} onChange={(e) => setHoraDesconocida(e.target.checked)} />
        <span>{f.horaDesconocida}</span>
      </label>
      <div className="relative">
        <label className="etiqueta" htmlFor="ved-lugar">{f.lugar}</label>
        <input
          id="ved-lugar"
          className="campo"
          value={texto}
          autoComplete="off"
          placeholder={f.lugarPlaceholder}
          onChange={(e) => {
            setTexto(e.target.value);
            setSeleccion(null);
            buscar(e.target.value);
          }}
          onFocus={() => opciones.length > 0 && setAbierto(true)}
          onBlur={() => setTimeout(() => setAbierto(false), 150)}
          required
        />
        {abierto && opciones.length > 0 && (
          <ul className="absolute z-10 mt-1 w-full overflow-hidden rounded-xl border border-borde bg-superficie-2 shadow-xl">
            {opciones.map((o, i) => (
              <li key={`${o.latitud}-${o.longitud}-${i}`}>
                <button
                  type="button"
                  className="w-full px-4 py-2 text-start text-sm hover:bg-violeta/20"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    setSeleccion(o);
                    setTexto(etiquetaLugar(o));
                    setAbierto(false);
                  }}
                >
                  {etiquetaLugar(o)}
                  <span className="block text-xs text-texto-suave" dir="ltr">{o.zonaHoraria}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-1 min-h-4 text-xs text-texto-suave">{buscando ? f.buscando : avisoLugar ?? (!seleccion && texto.length >= 2 ? f.eligeLugar : "")}</p>
      </div>
      {error && <p className="text-sm text-peligro" role="alert">{error}</p>}
      <div className="text-center">
        <button type="submit" className="boton boton-primario" disabled={calculando}>
          {calculando ? f.calculando : t.calcular}
        </button>
      </div>
    </form>
  );
}

function ResultadoManglik({ r, t, vista, rashis, nakshatras }: { r: ResultadoVedicoGratis; t: TextosHerramientasVedicas["manglik"]; vista: Props["vista"]; rashis: string[]; nakshatras: string[] }) {
  const m = r.manglik;
  const color = m.estado === "si" ? "border-rose-400/60 bg-rose-400/10" : m.estado === "parcial" ? "border-oro/60 bg-oro/10" : "border-emerald-400/50 bg-emerald-400/10";
  return (
    <>
      <div className={`tarjeta border-2 p-6 text-center ${color}`}>
        <p className="font-display text-4xl">{vista.manglikEstados[m.estado]}</p>
        <p className="mt-3 text-texto-suave [font-variant-numeric:lining-nums]">
          {m.casaDesdeLagna !== null
            ? plantilla(vista.manglikDetalle, { lagna: String(m.casaDesdeLagna), luna: String(m.casaDesdeLuna) })
            : plantilla(vista.manglikDetalleLuna, { luna: String(m.casaDesdeLuna) })}
        </p>
        {m.atenuado && <p className="mt-2 text-sm text-oro-suave">{vista.manglikAtenuado}</p>}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="tarjeta p-5">
          <p className="etiqueta">{t.tuLuna}</p>
          <p className="mt-1 font-display text-2xl">{rashis[r.rashiLuna]}</p>
          <p className="text-sm text-texto-suave">{nakshatras[r.nakshatra]}</p>
        </div>
        <div className="tarjeta p-5">
          <p className="etiqueta">{t.mangalEn}</p>
          <p className="mt-1 font-display text-2xl">{rashis[r.rashiMangal]}</p>
        </div>
      </div>
      <p className="text-sm text-texto-suave">{t.casas}</p>
      {r.horaDesconocida && <p className="text-sm text-texto-suave">{t.sinHora}</p>}
      <p className="text-texto-suave">{vista.manglikNota}</p>
    </>
  );
}

/** Une las idas y vueltas de una misma fase (por la retrogradación): su primer inicio y su último fin. */
function fasesResumidas(p: PeriodoSadeSati) {
  const orden: FaseShani[] = [];
  const rango = new Map<FaseShani, { inicio: string; fin: string }>();
  for (const f of p.fases) {
    const r = rango.get(f.fase);
    if (r) r.fin = f.fin;
    else {
      orden.push(f.fase);
      rango.set(f.fase, { inicio: f.inicio, fin: f.fin });
    }
  }
  return orden.map((fase) => ({ fase, ...rango.get(fase)! }));
}

function ResultadoSadeSati({ r, t, rashis, idioma }: { r: ResultadoVedicoGratis; t: TextosHerramientasVedicas["sadesati"]; rashis: string[]; idioma: Idioma }) {
  const s = r.shani!;
  const fmt = (f: string) => new Date(`${f}T12:00:00Z`).toLocaleDateString(LOCALE_INTL[idioma], { month: "short", year: "numeric", timeZone: "UTC" });
  const hoy = new Date().toISOString().slice(0, 10);
  const enSadeSati = s.actual?.tipo === "sadesati";
  const estado = enSadeSati ? t.estado.sadesati : s.actual ? t.estado.dhaiya : t.estado.libre;
  const color = enSadeSati ? "border-violeta/60 bg-violeta/10" : s.actual ? "border-oro/60 bg-oro/10" : "border-emerald-400/50 bg-emerald-400/10";
  return (
    <>
      <div className={`tarjeta border-2 p-6 text-center ${color}`}>
        <p className="font-display text-4xl">{estado}</p>
        {s.faseHoy && <p className="mt-2 font-medium text-oro-suave">{t.fases[s.faseHoy].nombre}</p>}
        {s.faseHoy && <p className="mt-1 text-texto-suave">{t.fases[s.faseHoy].texto}</p>}
        {s.actual && (
          <p className="mt-2 text-sm text-texto-suave [font-variant-numeric:lining-nums]">
            {fmt(s.actual.inicio)} – {fmt(s.actual.fin)}
          </p>
        )}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="tarjeta p-5">
          <p className="etiqueta">{t.tuLuna}</p>
          <p className="mt-1 font-display text-2xl">{rashis[s.rashiLuna]}</p>
          {r.rashiLunaOtro !== null && <p className="mt-1 text-xs text-texto-suave">{plantilla(t.lunaAmbigua, { a: rashis[Math.min(r.rashiLuna, r.rashiLunaOtro)], b: rashis[Math.max(r.rashiLuna, r.rashiLunaOtro)] })}</p>}
        </div>
        <div className="tarjeta p-5">
          <p className="etiqueta">{t.proximo}</p>
          {s.proximo && (
            <>
              <p className="mt-1 font-display text-2xl">{s.proximo.tipo === "sadesati" ? t.titulo : t.fases[s.proximo.tipo].nombre}</p>
              <p className="text-sm text-texto-suave">{plantilla(t.desde, { fecha: fmt(s.proximo.inicio) })}</p>
            </>
          )}
          <p className="mt-2 text-xs text-texto-suave">{plantilla(t.saturnoHoy, { rashi: rashis[s.rashiSaturnoHoy] })}</p>
        </div>
      </div>
      <section className="space-y-3">
        <h2 className="font-display text-2xl">{t.vidaTitulo}</h2>
        <ol className="space-y-3">
          {s.sadeSatis.map((p) => {
            const ahora = p.inicio <= hoy && hoy < p.fin;
            return (
              <li key={p.inicio} className={`tarjeta p-4 ${ahora ? "border-violeta/60" : ""}`}>
                <p className="font-medium [font-variant-numeric:lining-nums]">
                  {fmt(p.inicio)} – {fmt(p.fin)} {ahora && <span className="ms-2 rounded-full bg-violeta/30 px-2 py-0.5 text-xs">{t.ahora}</span>}
                </p>
                <ul className="mt-2 grid gap-1 text-sm text-texto-suave sm:grid-cols-3">
                  {fasesResumidas(p).map((f) => (
                    <li key={f.fase} className="[font-variant-numeric:lining-nums]">
                      <span className="text-texto">{t.fases[f.fase].nombre}</span>
                      <span className="block text-xs">{fmt(f.inicio)} – {fmt(f.fin)}</span>
                    </li>
                  ))}
                </ul>
              </li>
            );
          })}
        </ol>
      </section>
      <p className="text-texto-suave">{t.consejo}</p>
    </>
  );
}
