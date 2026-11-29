import { LOCALE_INTL, type Idioma } from "@/lib/i18n/idiomas";
import { SENOR_VARA, type Panchang as DatosPanchang } from "@/lib/rashifal/cielo";
import { nombreTithi, type TextosRashifal } from "@/lib/rashifal/textos";
import type { TextosVedica } from "@/lib/vedica/textos";

/** Tarjeta del panchang del día: tithi y paksha, nakshatra y rashi de la Luna, y el regente del día. */
export function Panchang({ p, fecha, idioma, t, nombres }: { p: DatosPanchang; fecha: string; idioma: Idioma; t: TextosRashifal["panchang"]; nombres: TextosVedica["nombres"] }) {
  const dia = new Date(`${fecha}T12:00:00Z`).toLocaleDateString(LOCALE_INTL[idioma], { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
  const filas = [
    [t.tithi, `${nombreTithi(p.tithi, idioma)} · ${t.paksha[p.paksha]}`],
    [t.nakshatra, nombres.nakshatras[p.nakshatra]],
    [t.luna, nombres.rashis[p.rashiLuna]],
    [t.dia, nombres.grahas[SENOR_VARA[p.vara]]],
  ];
  return (
    <section className="tarjeta p-5 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-display text-2xl">{t.titulo}</h2>
        <p className="text-sm capitalize text-texto-suave">{dia}</p>
      </div>
      <dl className="mt-4 grid gap-3 sm:grid-cols-2">
        {filas.map(([k, v]) => (
          <div key={k} className="rounded-xl border border-borde px-4 py-3">
            <dt className="text-xs uppercase tracking-widest text-violeta-suave">{k}</dt>
            <dd className="mt-1 text-texto">{v}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
