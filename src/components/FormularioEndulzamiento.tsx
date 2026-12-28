"use client";

import { useState } from "react";
import { FormularioLectura } from "./FormularioLectura";
import { accionEndulzamiento } from "@/lib/endulzamiento/acciones";
import { INTENCIONES_ENDULZAMIENTO, type TextosEndulzamiento } from "@/lib/endulzamiento/textos";

/** Foto, nombres (opcionales), intención y frase del lazo. */
export function FormularioEndulzamiento({ t }: { t: TextosEndulzamiento }) {
  const [vista, setVista] = useState<string | null>(null);
  return (
    <FormularioLectura accion={accionEndulzamiento} textoBoton={t.hacer} textoCargando={t.haciendo}>
      <ol className="grid gap-3 text-sm text-texto-suave sm:grid-cols-3">
        {t.pasos.map((p, i) => (
          <li key={i} className="rounded-xl border border-borde bg-white/[0.02] p-3">
            <span className="font-display text-lg text-oro">{i + 1}</span>
            <p className="mt-1">{p}</p>
          </li>
        ))}
      </ol>
      <div>
        <label className="etiqueta" htmlFor="foto">{t.foto}</label>
        <input
          id="foto"
          name="foto"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          required
          className="campo"
          onChange={(e) => {
            const f = e.target.files?.[0];
            setVista((previa) => {
              if (previa) URL.revokeObjectURL(previa);
              return f ? URL.createObjectURL(f) : null;
            });
          }}
        />
        <p className="mt-1 text-xs text-texto-suave">{t.fotoAyuda}</p>
        {vista && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={vista} alt="" className="mx-auto mt-3 h-48 w-36 rounded-[50%] border-2 border-oro/60 object-cover" />
        )}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="etiqueta" htmlFor="nombre1">{t.nombre1}</label>
          <input id="nombre1" name="nombre1" maxLength={28} className="campo" autoComplete="off" />
        </div>
        <div>
          <label className="etiqueta" htmlFor="nombre2">{t.nombre2}</label>
          <input id="nombre2" name="nombre2" maxLength={28} className="campo" autoComplete="off" />
        </div>
      </div>
      <p className="-mt-3 text-xs text-texto-suave">{t.nombresAyuda}</p>
      <div>
        <label className="etiqueta" htmlFor="intencion">{t.intencion}</label>
        <select id="intencion" name="intencion" className="campo" defaultValue="dulzura">
          {INTENCIONES_ENDULZAMIENTO.map((i) => (
            <option key={i} value={i}>{t.intenciones[i]}</option>
          ))}
        </select>
      </div>
      <fieldset>
        <legend className="etiqueta">{t.frase}</legend>
        <div className="mt-2 space-y-2">
          {t.imagen.frases.map((f, i) => (
            <label key={i} className="flex cursor-pointer items-center gap-3 rounded-xl border border-borde p-3 text-sm hover:border-oro/40 has-[:checked]:border-oro/70 has-[:checked]:bg-oro/10">
              <input type="radio" name="frase" value={i} defaultChecked={i === 0} className="accent-[#DEB660]" />
              <span className="font-display text-lg italic">{f.join(" ")}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <p className="text-xs text-texto-suave">🔒 {t.privacidad}</p>
      <p className="text-xs text-texto-suave">{t.marco}</p>
    </FormularioLectura>
  );
}
