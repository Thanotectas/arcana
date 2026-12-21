"use client";

import { useState } from "react";
import { FormularioLectura } from "./FormularioLectura";
import { accionRitualFoto } from "@/lib/rituales-foto/acciones";
import type { RitualFoto, TextosComunRitual, TextosRitual } from "@/lib/rituales-foto/textos";

/** Foto, nombre (opcional), foco y frase del lazo de un ritual con foto. */
export function FormularioRitualFoto({ ritual, t, c }: { ritual: RitualFoto; t: TextosRitual; c: TextosComunRitual }) {
  const [vista, setVista] = useState<string | null>(null);
  return (
    <FormularioLectura accion={accionRitualFoto} textoBoton={c.hacer} textoCargando={c.haciendo}>
      <input type="hidden" name="ritual" value={ritual} />
      <ol className="grid gap-3 text-sm text-texto-suave sm:grid-cols-3">
        {c.pasos.map((p, i) => (
          <li key={i} className="rounded-xl border border-borde bg-white/[0.02] p-3">
            <span className="font-display text-lg text-oro">{i + 1}</span>
            <p className="mt-1">{p}</p>
          </li>
        ))}
      </ol>
      <div>
        <label className="etiqueta" htmlFor="foto">{c.foto}</label>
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
        <p className="mt-1 text-xs text-texto-suave">{c.fotoAyuda}</p>
        {vista && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={vista} alt="" className="mx-auto mt-3 h-48 w-36 rounded-[50%] border-2 border-oro/60 object-cover" />
        )}
      </div>
      <div>
        <label className="etiqueta" htmlFor="nombre">{c.nombre}</label>
        <input id="nombre" name="nombre" maxLength={28} className="campo" autoComplete="off" />
      </div>
      <div>
        <label className="etiqueta" htmlFor="foco">{c.foco}</label>
        <select id="foco" name="foco" className="campo" defaultValue="0">
          {t.focos.map((f, i) => (
            <option key={i} value={i}>{f}</option>
          ))}
        </select>
      </div>
      <fieldset>
        <legend className="etiqueta">{c.frase}</legend>
        <div className="mt-2 space-y-2">
          {t.imagen.frases.map((f, i) => (
            <label key={i} className="flex cursor-pointer items-center gap-3 rounded-xl border border-borde p-3 text-sm hover:border-oro/40 has-[:checked]:border-oro/70 has-[:checked]:bg-oro/10">
              <input type="radio" name="frase" value={i} defaultChecked={i === 0} className="accent-[#DEB660]" />
              <span className="font-display text-lg italic">{f.join(" ")}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <p className="text-xs text-texto-suave">🔒 {c.privacidad}</p>
      <p className="text-xs text-texto-suave">{c.marco}</p>
    </FormularioLectura>
  );
}
