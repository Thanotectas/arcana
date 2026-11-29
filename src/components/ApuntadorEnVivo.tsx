"use client";

import { useEffect, useState } from "react";

type Evento =
  | {
      t: "lectura";
      lectura: {
        autor: string;
        tipo: string;
        pregunta: string;
        cartas: { id?: string; nombre: string; posicion?: string; imagen?: string }[] | null;
        texto: string;
        imagen?: string | null;
        color?: string | null;
        numero?: number | null;
        etiquetaNumero?: string | null;
        respuesta?: string | null;
      };
    }
  | { t: "frase"; texto: string }
  | { t: "pausa"; on: boolean }
  | { t: "cierre"; estado: string };

/** Lo que se ve en pantalla, para presentarlo en voz alta («Vamos con la carta astral de Marta…»). */
const NOMBRE_TIPO: Record<string, string> = {
  tarot: "🃏 Tarot",
  carta: "🪐 Carta astral (en pantalla se dibuja su carta)",
  sinastria: "💞 Sinastría (en pantalla, las dos cartas)",
  horoscopo: "✨ Horóscopo (en pantalla, el cielo de hoy)",
  numerologia: "🔢 Numerología",
  aura: "🌈 Aura",
  pendulo: "🔮 Péndulo",
  iching: "☯️ I Ching",
  runas: "ᚱ Runas",
  lenormand: "🃏 Lenormand",
  baraja: "🃏 Baraja española",
  chino: "🐉 Horóscopo chino",
  huevo: "🥚 Limpia con huevo",
  chocolate: "☕ Taza de chocolate",
  mano: "✋ Lectura de mano",
};

/**
 * Apuntador: sigue lo que publica el escenario principal (el mismo canal del espejo) y lo muestra grande para que
 * el presentador lo lea en voz alta. En TikTok así todo el audio del directo es su voz, en vivo.
 */
export function Apuntador({ clave }: { clave: string }) {
  const [evento, setEvento] = useState<Extract<Evento, { t: "lectura" | "frase" }> | null>(null);
  const [pausa, setPausa] = useState(false);
  const [error, setError] = useState("");
  const [tamano, setTamano] = useState(34);

  useEffect(() => {
    let activo = true;
    let visto = -1;
    (async () => {
      while (activo) {
        try {
          const r = await fetch(`/api/en-vivo/espejo?desde=${visto}&clave=${encodeURIComponent(clave)}`, { cache: "no-store" });
          const d = (await r.json()) as { seq: number; evento?: Evento | null; error?: string };
          if (d.error === "migracion") setError("Falta la migración 0051 (escenario espejo): sin ella el apuntador no recibe nada.");
          else setError("");
          if (d.seq > visto && d.evento) {
            visto = d.seq;
            if (d.evento.t === "pausa") setPausa(d.evento.on);
            else if (d.evento.t === "lectura" || d.evento.t === "frase") {
              setPausa(false);
              setEvento(d.evento);
            }
          } else if (d.seq > visto) visto = d.seq;
        } catch {
          setError("Sin conexión: reintentando…");
        }
        await new Promise((r) => setTimeout(r, 800));
      }
    })();
    return () => {
      activo = false;
    };
  }, [clave]);

  return (
    <div className="fixed inset-0 z-[100] overflow-y-auto bg-[#07040f] p-6 text-texto sm:p-10">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm uppercase tracking-[0.3em] text-violeta-suave">Apuntador · lee en voz alta lo que escribe Sibila</p>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setTamano((t) => Math.max(22, t - 4))} className="rounded-full border border-borde px-3 py-1">
              A−
            </button>
            <button type="button" onClick={() => setTamano((t) => Math.min(64, t + 4))} className="rounded-full border border-borde px-3 py-1">
              A+
            </button>
          </div>
        </div>
        {error && <p className="rounded-xl bg-red-900/70 p-3 text-red-50">{error}</p>}
        {pausa && <p className="rounded-xl border border-oro/50 bg-oro/10 p-3 text-center text-xl text-oro-suave">⏸ Pausa: habla tú con calma; Sibila espera.</p>}
        {!evento ? (
          <p className="text-2xl text-texto-suave">Esperando al escenario… (abre el escenario con &amp;voz=presentador en LIVE Studio)</p>
        ) : evento.t === "lectura" ? (
          <div key={evento.lectura.texto} className="aparecer space-y-4">
            <p className="text-2xl text-violeta-suave">
              {NOMBRE_TIPO[evento.lectura.tipo] ?? evento.lectura.tipo} para <strong className="text-oro-suave">{evento.lectura.autor}</strong>
            </p>
            {evento.lectura.pregunta && <p className="font-display text-3xl text-oro-suave">«{evento.lectura.pregunta}»</p>}
            {/* Las cartas que salieron (las mismas del escenario), para nombrarlas y señalarlas mientras lees. */}
            {Boolean(evento.lectura.cartas?.length) && (
              <div className="flex flex-wrap justify-center gap-3 rounded-2xl border border-oro/30 bg-oro/5 p-3 sm:gap-4 sm:p-4">
                {evento.lectura.cartas?.map((c, i) => (
                  <figure key={`${c.id ?? c.nombre}-${i}`} className="flex w-[96px] flex-col items-center gap-1.5 text-center sm:w-[150px]">
                    {c.posicion && <figcaption className="text-xs uppercase tracking-[0.15em] text-violeta-suave">{c.posicion}</figcaption>}
                    {c.id || c.imagen ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={c.imagen ?? `/cartas/rider/${c.id}.webp`}
                        alt={c.nombre}
                        className={`aspect-[23/40] w-full rounded-xl border-2 border-oro/70 shadow-[0_10px_30px_rgba(0,0,0,0.5)] ${c.imagen?.startsWith("/runas/") ? "bg-[#120b26] object-contain p-3" : "object-cover"}`}
                      />
                    ) : null}
                    <p className="font-display text-base leading-tight text-oro-suave sm:text-lg">{c.nombre}</p>
                  </figure>
                ))}
              </div>
            )}
            {/* Lo que no son cartas: la foto (mano, taza, huevo), el número, el color del aura o la respuesta del péndulo. */}
            {(evento.lectura.imagen || evento.lectura.numero != null || evento.lectura.color || evento.lectura.respuesta) && (
              <div className="flex flex-wrap items-center justify-center gap-6 rounded-2xl border border-oro/30 bg-oro/5 p-4">
                {evento.lectura.imagen && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={evento.lectura.imagen} alt="" className="max-h-56 rounded-xl border-2 border-oro/70 object-cover" />
                )}
                {evento.lectura.numero != null && (
                  <p className="text-center">
                    <span className="block font-display text-6xl text-oro-suave">{evento.lectura.numero}</span>
                    {evento.lectura.etiquetaNumero && <span className="text-sm text-texto-suave">{evento.lectura.etiquetaNumero}</span>}
                  </p>
                )}
                {evento.lectura.color && <span className="h-20 w-20 rounded-full border-2 border-white/30" style={{ background: evento.lectura.color }} aria-label="color" />}
                {evento.lectura.respuesta && <p className="font-display text-5xl text-oro-suave">{evento.lectura.respuesta}</p>}
              </div>
            )}
            <p className="leading-relaxed" style={{ fontSize: tamano }}>
              {evento.lectura.texto}
            </p>
          </div>
        ) : (
          <div key={evento.texto} className="aparecer space-y-3">
            <p className="text-lg uppercase tracking-[0.2em] text-violeta-suave">Mientras llega la siguiente pregunta (dilo con tus palabras)</p>
            <p className="leading-relaxed" style={{ fontSize: tamano }}>
              {evento.texto}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
