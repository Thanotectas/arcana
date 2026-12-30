"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { Heart, Loader2, MessageCircle, Share2 } from "lucide-react";
import { CampoHora } from "@/components/CampoHoraDesconocida";
import { CampoLugar } from "@/components/CampoLugar";
import { calcularGunas } from "@/lib/boda/gunas-accion";
import type { EntradaGunas, EntradaPersona, ResultadoGunas } from "@/lib/boda/gunas";
import type { IdiomaBoda, TextosBoda } from "@/lib/boda/textos";
import type { TextosVedica } from "@/lib/vedica/textos";
import { plantilla } from "@/lib/i18n/formato";
import { AnilloGunas } from "./AnilloGunas";
import { EnlacePaso } from "./Toque";
import { anotarPaso } from "./paso";

type Props = {
  idioma: IdiomaBoda;
  t: TextosBoda["gunas"];
  m: Pick<TextosVedica["milanVista"], "de36" | "niveles" | "kootas" | "doshas" | "excepciones" | "manglik" | "notaCalma" | "doshasTitulo">;
  rashis: string[];
  nakshatras: string[];
  /** «¿Cuándo me caso?» solo se ofrece si también está encendida. */
  conBoda: boolean;
  costoMilan: number;
};

function leer(datos: FormData, sufijo: "" | "_b", conCiudad: boolean): EntradaPersona {
  const v = (campo: string) => String(datos.get(`${campo}${sufijo}`) ?? "");
  return {
    nombre: v("nombre"),
    fecha: v("fecha"),
    hora: v("hora"),
    horaDesconocida: v("hora_desconocida") === "on",
    // Sin elegir una ciudad de la lista, la latitud llega vacía y el servidor pide el lugar.
    lugar: conCiudad ? { latitud: v("latitud") === "" ? null : Number(v("latitud")), longitud: v("longitud") === "" ? null : Number(v("longitud")), zonaHoraria: v("zona_horaria") } : null,
  };
}

/** Los 36 gunas sin cuenta: se escriben los dos nacimientos, se ve el puntaje y se manda a la otra familia. */
export function GunasLibre({ idioma, t, m, rashis, nakshatras, conBoda, costoMilan }: Props) {
  const [conCiudad, setConCiudad] = useState(false);
  const [entrada, setEntrada] = useState<EntradaGunas | null>(null);
  const [r, setR] = useState<ResultadoGunas | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [calculando, iniciar] = useTransition();
  const [imagen, setImagen] = useState<{ archivo: File; url: string } | null>(null);
  const [preparando, setPreparando] = useState(false);
  const [copiado, setCopiado] = useState(false);
  const turno = useRef(0);
  const arriba = useRef<HTMLDivElement>(null);

  useEffect(() => () => { if (imagen) URL.revokeObjectURL(imagen.url); }, [imagen]);

  const pedirImagen = useCallback(async (e: EntradaGunas) => {
    const res = await fetch("/api/gunas/tarjeta", { method: "POST", body: JSON.stringify({ ...e, idioma }), headers: { "content-type": "application/json" } });
    if (!res.ok) throw new Error(String(res.status));
    const archivo = new File([await res.blob()], "gunas-arcana.png", { type: "image/png" });
    return { archivo, url: URL.createObjectURL(archivo) };
  }, [idioma]);

  function enviar(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const datos = new FormData(ev.currentTarget);
    const e: EntradaGunas = { a: leer(datos, "", conCiudad), b: leer(datos, "_b", conCiudad) };
    setError(null);
    iniciar(async () => {
      const x = await calcularGunas(e).catch(() => null);
      if (!x) return setError(t.errorGeneral);
      if (!x.ok) return setError(t.errores[x.error]);
      setEntrada(e);
      setImagen(null);
      setR(x);
      anotarPaso("resultado", "gunas", idioma);
      arriba.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      const mio = ++turno.current;
      // La imagen se prepara desde ya: el menú de compartir del celular solo abre si responde al instante.
      void pedirImagen(e).then((f) => mio === turno.current && setImagen(f)).catch(() => {});
    });
  }

  const mensaje = () => `${plantilla(t.mensaje, { n: r?.total ?? 0 })} ${location.origin}${idioma === "es" ? "" : `/${idioma}`}/gunas?utm_source=compartido&utm_medium=gunas`;

  async function compartir() {
    if (!entrada) return;
    let lista = imagen;
    if (!lista) {
      setPreparando(true);
      lista = await pedirImagen(entrada).catch(() => null);
      setImagen(lista);
      setPreparando(false);
    }
    const texto = mensaje();
    if (navigator.share) {
      try {
        await navigator.share(lista && navigator.canShare?.({ files: [lista.archivo] }) ? { files: [lista.archivo], text: texto } : { text: texto });
        anotarPaso("compartido", "gunas", idioma);
        return;
      } catch (e) {
        if (e instanceof DOMException && e.name === "AbortError") return; // cerró el menú sin compartir
      }
    }
    if (lista) {
      const ancla = document.createElement("a");
      ancla.href = lista.url;
      ancla.download = lista.archivo.name;
      ancla.click();
    }
    await navigator.clipboard?.writeText(texto).then(() => {
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2500);
    }, () => {});
    anotarPaso("compartido", "gunas", idioma);
  }

  function porWhatsApp() {
    anotarPaso("compartido", "gunas", idioma);
    window.open(`https://wa.me/?text=${encodeURIComponent(mensaje())}`, "_blank", "noopener,noreferrer");
  }

  if (r) {
    const nivel = m.niveles[r.nivel];
    return (
      <div ref={arriba} className="aparecer scroll-mt-20 space-y-6" aria-live="polite">
        <section className="tarjeta space-y-4 border-oro/50 p-6 text-center shadow-[0_0_40px_rgba(217,180,90,0.12)]">
          <p className="flex flex-wrap items-center justify-center gap-x-3 font-display text-3xl">
            <span>{r.a.nombre}</span>
            <Heart className="h-5 w-5 fill-current text-oro" aria-hidden />
            <span>{r.b.nombre}</span>
          </p>
          <AnilloGunas total={r.total} de36={m.de36} />
          <h2 className="font-display text-3xl font-semibold text-oro-suave">{nivel.titulo}</h2>
          <p className="text-texto-suave">{nivel.texto}</p>
          {r.rango && <p className="rounded-lg bg-white/5 px-3 py-2 text-sm">{plantilla(t.rango, r.rango)}</p>}
          {r.otros !== null && <p className="rounded-lg bg-white/5 px-3 py-2 text-sm">{plantilla(t.otros, { n: r.otros })}</p>}
        </section>

        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={porWhatsApp} className="boton boton-whatsapp flex-1">
            <MessageCircle className="h-4 w-4" aria-hidden /> {t.whatsapp}
          </button>
          <button type="button" onClick={compartir} disabled={preparando} className="boton boton-primario flex-1">
            {preparando ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Share2 className="h-4 w-4" aria-hidden />}
            {preparando ? t.preparando : copiado ? t.copiado : t.compartir}
          </button>
        </div>
        {imagen && (
          // eslint-disable-next-line @next/next/no-img-element -- es la imagen recién creada para esta pareja
          <img src={imagen.url} width={1080} height={1350} alt={t.imagenAlt} className="aparecer mx-auto h-auto w-full max-w-xs rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.55)]" />
        )}

        {conBoda && (
          <section className="tarjeta space-y-3 border-oro/50 bg-oro/5 p-6">
            <h2 className="font-display text-2xl text-oro-suave">{t.cuandoTitulo}</h2>
            <p className="text-sm text-texto-suave">{t.cuandoTexto}</p>
            <EnlacePaso href="/vivah-yog" pagina="gunas" idioma={idioma} className="boton boton-primario w-full sm:w-auto">{t.cuandoBoton}</EnlacePaso>
          </section>
        )}

        <section className="tarjeta space-y-4 p-5 sm:p-6">
          <h2 className="font-display text-2xl">{t.partes}</h2>
          <ul className="space-y-3">
            {r.kootas.map((k) => {
              const pct = (k.puntos / k.maximo) * 100;
              return (
                <li key={k.id}>
                  <div className="flex items-baseline justify-between gap-3">
                    <span>
                      <span className="font-medium">{m.kootas[k.id].nombre}</span> <span className="text-sm text-texto-suave">{m.kootas[k.id].sentido}</span>
                    </span>
                    <span className="shrink-0 font-semibold tabular-nums text-oro-suave" dir="ltr">{k.puntos} / {k.maximo}</span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white/10">
                    <div className="h-full rounded-full" style={{ width: `${pct}%`, background: pct >= 75 ? "#7fd6a4" : "#f1d99a" }} />
                  </div>
                </li>
              );
            })}
          </ul>
          <p className="border-t border-borde pt-3 text-sm text-texto-suave">
            {r.a.nombre}: {rashis[r.a.rashi]}, {nakshatras[r.a.nakshatra]}
            <br />
            {r.b.nombre}: {rashis[r.b.rashi]}, {nakshatras[r.b.nakshatra]}
          </p>
        </section>

        <section className="tarjeta space-y-3 p-5 sm:p-6">
          <h2 className="font-display text-2xl">{m.doshasTitulo}</h2>
          <ul className="space-y-2 text-sm">
            {r.doshas.map((d) => <li key={d} className="rounded-lg bg-oro/10 px-3 py-2">{m.doshas[d]}</li>)}
            {r.excepciones.map((e) => <li key={e} className="rounded-lg bg-exito/10 px-3 py-2 text-exito">{m.excepciones[e]}</li>)}
            {r.manglik && <li className="rounded-lg bg-white/5 px-3 py-2">{plantilla(m.manglik[r.manglik], { a: r.a.nombre, b: r.b.nombre })}</li>}
          </ul>
          {!r.manglik && (
            <p className="text-sm text-texto-suave">
              {t.manglikSin} <Link href="/manglik" className="text-oro-suave underline">{t.manglikBoton}</Link>
            </p>
          )}
          <p className="text-sm text-texto-suave">{m.notaCalma}</p>
        </section>

        <section className="tarjeta space-y-3 border-violeta/40 p-6">
          <h2 className="font-display text-2xl text-oro-suave">{t.milanTitulo}</h2>
          <p className="text-sm text-texto-suave">{plantilla(t.milanTexto, { n: costoMilan })}</p>
          <EnlacePaso href="/kundli-milan" pagina="gunas" idioma={idioma} className="boton boton-secundario w-full sm:w-auto">{t.milanBoton}</EnlacePaso>
        </section>

        <p className="text-center">
          <button type="button" onClick={() => { turno.current++; setR(null); }} className="boton boton-fantasma">{t.otra}</button>
        </p>
      </div>
    );
  }

  const persona = (sufijo: "" | "_b", titulo: string) => (
    <fieldset className="space-y-4">
      <legend className="font-display text-2xl text-oro-suave">{titulo}</legend>
      <div>
        <label className="etiqueta" htmlFor={`nombre${sufijo}`}>{t.nombre}</label>
        <input id={`nombre${sufijo}`} name={`nombre${sufijo}`} className="campo" required maxLength={30} autoComplete="off" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="etiqueta" htmlFor={`fecha${sufijo}`}>{t.fecha}</label>
          <input id={`fecha${sufijo}`} name={`fecha${sufijo}`} type="date" className="campo" min="1900-01-01" required />
        </div>
        <CampoHora sufijo={sufijo} valorInicial="" />
      </div>
      {conCiudad && <CampoLugar sufijo={sufijo} etiquetaTexto={t.ciudad} />}
    </fieldset>
  );
  return (
    <div ref={arriba} className="scroll-mt-20">
      <form onSubmit={enviar} className="tarjeta space-y-6 border-oro/50 p-5 shadow-[0_0_40px_rgba(217,180,90,0.12)] sm:p-6">
        {persona("", t.chico)}
        <div className="border-t border-borde pt-5">{persona("_b", t.chica)}</div>
        <div className="space-y-1">
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={conCiudad} onChange={(e) => setConCiudad(e.target.checked)} /> {t.conCiudad}
          </label>
          <p className="text-xs text-texto-suave">{t.ciudadNota}</p>
        </div>
        {error && <p className="text-sm text-peligro" role="alert">{error}</p>}
        <button type="submit" className="boton boton-primario w-full" disabled={calculando}>
          {calculando ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Heart className="h-4 w-4" aria-hidden />} {calculando ? t.calculando : t.boton}
        </button>
        <p className="text-center text-xs text-texto-suave">{t.privacidad}</p>
      </form>
    </div>
  );
}
