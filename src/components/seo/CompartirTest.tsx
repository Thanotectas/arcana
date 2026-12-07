"use client";

import { useState } from "react";

/** Botones para compartir el resultado del test (WhatsApp, Facebook, copiar e imagen para historias). */
const TEXTOS_ES = { titulo: "¿Qué carta del tarot eres?", whatsapp: "Compartir por WhatsApp", imagenHistorias: "Imagen para historias", copiar: "Copiar enlace", copiado: "¡Enlace copiado!" };

export function CompartirTest({
  url,
  texto,
  imagen,
  textos = TEXTOS_ES,
}: {
  url: string;
  texto: string;
  imagen: string;
  textos?: { titulo: string; whatsapp: string; imagenHistorias: string; copiar: string; copiado: string };
}) {
  const [copiado, setCopiado] = useState(false);
  const mensaje = `${texto} ${url}`;

  async function compartirNativo() {
    if (navigator.share) {
      try {
        await navigator.share({ title: textos.titulo, text: texto, url });
        return;
      } catch {
        /* cancelado: seguimos con copiar */
      }
    }
    await copiar();
  }

  async function copiar() {
    try {
      await navigator.clipboard.writeText(mensaje);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2500);
    } catch {
      /* sin portapapeles */
    }
  }

  return (
    <div className="flex flex-wrap justify-center gap-2">
      <a href={`https://wa.me/?text=${encodeURIComponent(mensaje)}`} target="_blank" rel="noopener noreferrer" className="boton boton-primario">
        {textos.whatsapp}
      </a>
      <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`} target="_blank" rel="noopener noreferrer" className="boton boton-secundario">
        Facebook
      </a>
      <a href={imagen} download className="boton boton-secundario">
        {textos.imagenHistorias}
      </a>
      <button type="button" onClick={compartirNativo} className="boton boton-secundario">
        {copiado ? textos.copiado : textos.copiar}
      </button>
    </div>
  );
}
