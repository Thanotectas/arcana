"use client";

import { useState, useTransition } from "react";
import { accionResponderSegunda } from "@/lib/suerte/segunda-acciones";
import { EN_TEMA, NOMBRE_TEMA, PREGUNTA_RESPUESTAS, RESPUESTAS, SI_FUE_DIFICIL, TEXTOS, TEXTO_TEMA, type Familia, type Respuesta, type Tema } from "@/lib/suerte/segunda-textos";
import { EscenaSegunda } from "./EscenaSegunda";

/** La segunda parte abierta: la figura que acompaña, la pregunta de Sibila y su respuesta. Gratis y completa. */
export function SegundaSuerte({ id, familia, nombre, tema, respuestaInicial, luna, mediaLuna, urlFoto, children }: { id: string; familia: Familia; nombre: string | null; tema: Tema | null; respuestaInicial: Respuesta | null; luna: number; mediaLuna: boolean; urlFoto: string | null; children?: React.ReactNode }) {
  const [visible, setVisible] = useState(Boolean(respuestaInicial));
  const [respuesta, setRespuesta] = useState<Respuesta | null>(respuestaInicial);
  const [, guardar] = useTransition();
  const t = TEXTOS[familia];
  const elegir = (r: Respuesta) => {
    setRespuesta(r);
    guardar(() => accionResponderSegunda(id, r));
  };
  return (
    <div className="sg-mesa space-y-6 md:space-y-0">
      <EscenaSegunda familia={familia} fase={visible ? "abierta" : "lista"} luna={luna} dibujar={visible && !respuestaInicial}>
        <div className="sg-rotulo">
          {visible ? (
            <div className="sg-entra" style={{ animationDelay: respuestaInicial ? "0s" : "2s" }}>
              <p className="sg-nombre">{t.companera}</p>
              <p className="sg-bajo">acompaña a {t.figura}</p>
            </div>
          ) : (
            <button type="button" className="boton boton-primario w-full" onClick={() => setVisible(true)}>Ver qué acompaña a {t.figura}</button>
          )}
        </div>
      </EscenaSegunda>
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element -- foto privada firmada */}
          {urlFoto && <img src={urlFoto} alt="Tu vaso" className="sg-foto" />}
          <p className="text-sm text-texto-suave">
            {nombre ? <>En tu vaso vimos esto: <span className="text-texto">{nombre}</span>. </> : null}
            {mediaLuna ? "Hoy la luna va por la mitad, y a esa luz se lee lo que quedó a su lado." : "Ya pasaron unos días, y ahora se lee lo que quedó a su lado."}
          </p>
        </div>
        {!visible && <p className="sg-texto sg-espera">{t.espera}</p>}
        {visible && (
          <>
            <section className="tarjeta sg-entra space-y-3 p-6" style={{ animationDelay: respuestaInicial ? "0s" : "2.2s" }}>
              <h2 className="sg-titulo">{t.companera} y {t.figura}</h2>
              <p className="sg-texto">{t.sigue}</p>
            </section>
            <section className="sg-entra space-y-3" style={{ animationDelay: respuestaInicial ? "0s" : "2.6s" }}>
              <h2 className="sg-titulo">Desde que leímos tu vaso, ¿algo se movió{tema ? ` ${EN_TEMA[tema]}` : ""}?</h2>
              <div className="sg-opciones">
                {RESPUESTAS.map((r) => <button key={r} type="button" className="sg-opcion" aria-pressed={respuesta === r} onClick={() => elegir(r)}>{PREGUNTA_RESPUESTAS[r]}</button>)}
              </div>
            </section>
          </>
        )}
        {visible && respuesta && (
          <section key={respuesta} className="tarjeta sg-entra space-y-4 p-6" aria-live="polite">
            <p className="sg-texto">{t.respuestas[respuesta]}</p>
            {tema && <p className="sg-texto"><strong className="text-oro-suave">{NOMBRE_TEMA[tema]}.</strong> {TEXTO_TEMA[tema][respuesta]}</p>}
            {respuesta === "otra" && <p className="sg-texto text-texto-suave">{SI_FUE_DIFICIL}</p>}
            <div className="sg-gesto">
              <h3 className="font-semibold text-oro-suave">Un gesto para hoy</h3>
              <p className="mt-1">{t.gesto}</p>
            </div>
          </section>
        )}
        {visible && respuesta && children}
      </div>
    </div>
  );
}
