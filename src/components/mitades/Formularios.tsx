"use client";

import { useActionState, useState } from "react";
import { BotonEnviar } from "@/components/BotonEnviar";
import { accionCompletar, accionCrear, accionRepetir, type EstadoMitades } from "@/lib/mitades/acciones";
import { LOCALE_INTL } from "@/lib/i18n/idiomas";
import { TEXTOS_MITADES, type TextosMitades } from "@/lib/mitades/textos";
import { ORDEN_RELACIONES, pideFecha, type MercadoMitades, type Relacion } from "@/lib/mitades/tipos";

export interface Inicial {
  nombre: string;
  /** AAAA-MM-DD, del perfil de quien tiene la sesión abierta. */
  fecha: string;
}

function Error({ estado, t }: { estado: EstadoMitades; t: TextosMitades }) {
  return estado.error ? <p role="alert" className="text-center text-sm text-peligro">{t.errores[estado.error]}</p> : null;
}

/** Nombre y fecha en tres listas: en el celular se llega al año de nacimiento sin recorrer un calendario. */
function Datos({ idioma, t, inicial, ejemplo }: { idioma: MercadoMitades; t: TextosMitades; inicial?: Inicial; ejemplo?: string }) {
  const [nombre, setNombre] = useState(inicial?.nombre ?? "");
  const [a, m, d] = (inicial?.fecha ?? "").split("-");
  const [fecha, setFecha] = useState({ dia: d ? String(Number(d)) : "", mes: m ? String(Number(m)) : "", anio: a ?? "" });
  const esteAnio = new Date().getFullYear();
  const meses = Array.from({ length: 12 }, (_, i) => new Intl.DateTimeFormat(LOCALE_INTL[idioma], { month: "long", timeZone: "UTC" }).format(new Date(Date.UTC(2024, i, 15))));
  const lista = (clave: "dia" | "mes" | "anio", valores: [string, string][]) => (
    <select name={clave} aria-label={t[clave]} required value={fecha[clave]} onChange={(e) => setFecha({ ...fecha, [clave]: e.target.value })} className="campo min-w-0 px-2 text-base">
      <option value="" disabled>{t[clave]}</option>
      {valores.map(([v, n]) => <option key={v} value={v}>{n}</option>)}
    </select>
  );
  const n = (desde: number, cuantos: number, paso = 1): [string, string][] => Array.from({ length: cuantos }, (_, i) => [String(desde + i * paso), String(desde + i * paso)]);
  return (
    <>
      <div>
        <label className="etiqueta" htmlFor="mitad-nombre">{t.tuNombre}</label>
        <input id="mitad-nombre" name="nombre" required maxLength={24} autoComplete="given-name" placeholder={ejemplo} value={nombre} onChange={(e) => setNombre(e.target.value)} className="campo text-base" />
      </div>
      {pideFecha(idioma) && (
        <fieldset>
          <legend className="etiqueta">{t.tuFecha}</legend>
          <div className="grid grid-cols-[1fr_1.6fr_1.2fr] gap-2">
            {lista("dia", n(1, 31))}
            {lista("mes", meses.map((nombreMes, i) => [String(i + 1), nombreMes]))}
            {lista("anio", n(esteAnio - 18, 90, -1))}
          </div>
        </fieldset>
      )}
    </>
  );
}

export function ElegirRelacion({ idioma, t, valor, alElegir }: { idioma: MercadoMitades; t: TextosMitades; valor: Relacion | null; alElegir: (r: Relacion) => void }) {
  return (
    <fieldset>
      <legend className="etiqueta">{t.conQuien}</legend>
      <div className="grid grid-cols-2 gap-2">
        {ORDEN_RELACIONES[idioma].map((r) => (
          <label key={r} className={`flex min-h-14 cursor-pointer items-center justify-center rounded-2xl border px-3 py-2 text-center text-sm leading-snug transition focus-within:ring-2 focus-within:ring-violeta ${valor === r ? "border-oro bg-oro/15 font-semibold text-oro-suave" : "border-borde bg-white/[0.03]"}`}>
            <input type="radio" name="relacion" value={r} required checked={valor === r} onChange={() => alElegir(r)} className="sr-only" />
            {t.relaciones[r]}
          </label>
        ))}
      </div>
      {valor === "especial" && <p className="mt-2 text-xs text-violeta-suave">{t.notaEspecial}</p>}
    </fieldset>
  );
}

/** La primera persona: con quién, su nombre y su fecha. */
export function FormularioCrear({ idioma, inicial }: { idioma: MercadoMitades; inicial?: Inicial }) {
  const t = TEXTOS_MITADES[idioma];
  const [estado, enviar] = useActionState<EstadoMitades, FormData>(accionCrear, {});
  const [relacion, setRelacion] = useState<Relacion | null>(null);
  return (
    <form action={enviar} className="tarjeta space-y-5 p-5 sm:p-6">
      <input type="hidden" name="idioma" value={idioma} />
      <ElegirRelacion idioma={idioma} t={t} valor={relacion} alElegir={setRelacion} />
      <Datos idioma={idioma} t={t} inicial={inicial} ejemplo={t.ejemploNombre} />
      <Error estado={estado} t={t} />
      <BotonEnviar cargando={t.unMomento} className="boton boton-primario w-full py-3.5 text-base">{t.verMiMitad}</BotonEnviar>
      <p className="text-center text-xs leading-relaxed text-texto-suave">{t.privacidad}</p>
    </form>
  );
}

/** La segunda persona, desde el enlace que le mandaron. */
export function FormularioCompletar({ codigo, idioma, inicial, nota }: { codigo: string; idioma: MercadoMitades; inicial?: Inicial; nota: string }) {
  const t = TEXTOS_MITADES[idioma];
  const [estado, enviar] = useActionState<EstadoMitades, FormData>(accionCompletar.bind(null, codigo), {});
  return (
    <form action={enviar} className="tarjeta space-y-5 p-5 sm:p-6">
      <Datos idioma={idioma} t={t} inicial={inicial} />
      <Error estado={estado} t={t} />
      <BotonEnviar cargando={t.unMomento} className="boton boton-primario w-full py-3.5 text-base">{t.invitado.boton}</BotonEnviar>
      <p className="text-center text-xs leading-relaxed text-texto-suave">{nota} {t.privacidad}</p>
    </form>
  );
}

/** «¿Y con quién más?»: un toque y sale otro enlace con la misma mitad. */
export function OtraPersona({ codigo, idioma }: { codigo: string; idioma: MercadoMitades }) {
  const t = TEXTOS_MITADES[idioma];
  const [estado, enviar, enviando] = useActionState<EstadoMitades, FormData>(accionRepetir.bind(null, codigo), {});
  return (
    <section className="tarjeta space-y-3 p-5 text-center">
      <h2 className="font-display text-2xl font-semibold text-oro-suave">{t.otra.titulo}</h2>
      <p className="text-sm text-texto-suave">{t.otra.texto}</p>
      <form action={enviar} className="grid grid-cols-2 gap-2">
        {ORDEN_RELACIONES[idioma].map((r) => (
          <button key={r} type="submit" name="relacion" value={r} disabled={enviando} className="min-h-12 rounded-2xl border border-borde bg-white/[0.03] px-3 py-2 text-sm leading-snug transition hover:border-oro disabled:opacity-60">{t.relaciones[r]}</button>
        ))}
      </form>
      <Error estado={estado} t={t} />
    </section>
  );
}
