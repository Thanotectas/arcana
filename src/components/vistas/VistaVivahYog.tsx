import type { ResultadoBoda } from "@/lib/boda/calculo";
import { textosBoda } from "@/lib/boda/textos";
import type { FuerzaVentana, VentanaBoda } from "@/lib/boda/ventanas";
import { plantilla } from "@/lib/i18n/formato";
import { LOCALE_INTL, type Idioma } from "@/lib/i18n/idiomas";
import { textosVedica } from "@/lib/vedica/textos";

const PUNTOS: Record<FuerzaVentana, number> = { suave: 1, buena: 2, fuerte: 3 };

/** «ene – mar 2029», «नव॰ 2029 – जन॰ 2030», en el idioma de la persona. */
export function mesesDe(v: Pick<VentanaBoda, "desde" | "hasta">, idioma: Idioma) {
  const f = new Intl.DateTimeFormat(LOCALE_INTL[idioma], { month: "short", year: "numeric", timeZone: "UTC" });
  const a = new Date(`${v.desde}-15T12:00:00Z`);
  const b = new Date(`${v.hasta}-15T12:00:00Z`);
  return v.desde === v.hasta ? f.format(a) : f.formatRange(a, b);
}

/** «¿Cuándo me caso?»: los tramos favorables con su razón, y la casa siete. La lectura de Sibila va debajo. */
export function VistaVivahYog({ entrada, resultado, idioma }: { entrada: Record<string, unknown>; resultado: Record<string, unknown>; idioma: Idioma }) {
  void entrada;
  const r = resultado as unknown as ResultadoBoda;
  if (!r || r.version !== 1 || !Array.isArray(r.ventanas)) return null;
  const t = textosBoda(idioma).vista;
  const n = textosVedica(idioma).nombres;
  return (
    <section className="space-y-6">
      <div className="tarjeta space-y-5 border-oro/50 p-5 shadow-[0_0_40px_rgba(217,180,90,0.12)] sm:p-6">
        <div>
          <h2 className="font-display text-3xl font-semibold text-oro-suave">{t.titulo}</h2>
          <p className="text-sm text-texto-suave">{t.subtitulo}</p>
        </div>
        <ol className="space-y-4">
          {r.ventanas.map((v) => {
            const nombres = { antar: n.grahas[v.antar], maha: n.grahas[v.maha] };
            return (
              <li key={v.desde} className={`rounded-2xl border p-4 ${v.fuerza === "fuerte" ? "border-oro/60 bg-oro/10" : "border-borde bg-white/[0.03]"}`}>
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <h3 className="font-display text-2xl [font-variant-numeric:lining-nums]">{mesesDe(v, idioma)}</h3>
                  <span className="text-sm text-oro-suave">
                    <span aria-hidden>{"●".repeat(PUNTOS[v.fuerza])}<span className="opacity-30">{"●".repeat(3 - PUNTOS[v.fuerza])}</span></span> {t.fuerza[v.fuerza]}
                  </span>
                </div>
                <p className="text-sm text-violeta-suave">{plantilla(t.periodo, nombres)}</p>
                <p className="mt-3 text-xs uppercase tracking-widest text-texto-suave">{t.porque}</p>
                <ul className="mt-1 space-y-1 text-sm">
                  {v.razones.map((x) => <li key={x}>{plantilla(t.razones[x], nombres)}</li>)}
                </ul>
              </li>
            );
          })}
        </ol>
        {r.horaDesconocida && <p className="rounded-lg bg-white/5 px-3 py-2 text-sm">{t.sinHora}</p>}
        <p className="text-sm text-texto-suave">{t.calma}</p>
      </div>
      <div className="tarjeta space-y-2 p-5 sm:p-6">
        <h2 className="font-display text-2xl">{t.casa7}</h2>
        <p>{plantilla(t.casa7Texto, { rashi: n.rashis[r.rashi7], senor: n.grahas[r.senor7], casa: r.casaSenor7 })}</p>
        <p className="text-texto-suave">{r.en7.length ? plantilla(t.en7, { lista: r.en7.map((g) => n.grahas[g]).join(", ") }) : t.vacia7}</p>
      </div>
    </section>
  );
}
